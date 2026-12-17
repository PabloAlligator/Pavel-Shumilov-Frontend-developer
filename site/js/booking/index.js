import { api, requestId } from "./api.js";
import { state } from "./state.js";
import { render } from "./renderer.js";

const root = document.getElementById("booking");
if (root) {
  const get = (id) => root.querySelector("#booking-" + id);
  const paint = () => render(root, state);
  let availabilityController;
  let initPromise;
  let refreshPromise;

  function applySnapshot(data) {
    state.dates = data.dates;
    state.slots = data.slots;
    state.reservations = data.reservations;
    if (!state.dates.includes(state.date)) state.date = state.dates[0];
    if (!state.slots.includes(state.slot)) state.slot = "19:30";
    state.latest = state.reservations.find((r) => !r.seeded)?.id || null;
  }

  function showError(error) {
    state.notice = error.message || "server_error";
    state.error = true;
    if (state.notice === "session_expired") state.ready = false;
  }

  async function loadAvailability() {
    availabilityController?.abort();
    const controller = new AbortController();
    availabilityController = controller;
    const date = state.date;
    const slot = state.slot;
    state.checking = true;
    paint();
    try {
      const data = await api(
        "/booking/availability?" + new URLSearchParams({ date, slot }),
        { signal: controller.signal },
      );
      if (availabilityController !== controller) return;
      state.tables = data.tables;
      const count = Number(get("guests").value);
      if (
        !state.tables.some(
          (table) =>
            table.id === state.selected &&
            table.available &&
            table.capacity >= count,
        )
      )
        state.selected = null;
    } catch (error) {
      if (error.name === "AbortError" || availabilityController !== controller)
        return;
      state.tables = [];
      state.selected = null;
      showError(error);
    } finally {
      if (availabilityController === controller) {
        state.checking = false;
        paint();
      }
    }
  }

  async function initialize() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      state.busy = true;
      state.error = false;
      state.notice = "loading";
      paint();
      try {
        applySnapshot(await api("/demo/session", { method: "POST" }));
        state.ready = true;
        state.notice = "";
        await loadAvailability();
      } catch (error) {
        showError(error);
      } finally {
        state.busy = false;
        paint();
        initPromise = null;
      }
    })();
    return initPromise;
  }

  async function refresh() {
    if (!state.ready || state.busy || refreshPromise) return refreshPromise;
    refreshPromise = (async () => {
      try {
        applySnapshot(await api("/booking"));
        if (state.error) {
          state.error = false;
          state.notice = "";
        }
        paint();
        await loadAvailability();
      } catch (error) {
        showError(error);
        paint();
      } finally {
        refreshPromise = null;
      }
    })();
    return refreshPromise;
  }

  async function mutate(notice, action) {
    if (!state.ready || state.busy) return;
    state.busy = true;
    state.error = false;
    state.notice = notice;
    paint();
    try {
      if (refreshPromise) await refreshPromise;
      await action();
    } catch (error) {
      showError(error);
      if (error.message === "slot_taken" || error.message === "demo_limit") {
        try {
          applySnapshot(await api("/booking"));
          await loadAvailability();
        } catch {
          /* The original error stays visible. */
        }
      }
    } finally {
      state.busy = false;
      paint();
    }
  }

  root.querySelectorAll("[data-mode]").forEach((button) =>
    button.addEventListener("click", async () => {
      state.mode = button.dataset.mode;
      if (!state.error) state.notice = "";
      paint();
      if (!state.ready) await initialize();
      else await refresh();
    }),
  );

  for (const field of ["date", "time"])
    get(field).addEventListener("change", () => {
      state[field === "date" ? "date" : "slot"] = get(field).value;
      state.selected = null;
      state.notice = "";
      state.error = false;
      loadAvailability();
    });
  get("guests").addEventListener("change", () => {
    if (
      !state.tables.some(
        (x) =>
          x.id === state.selected && x.capacity >= Number(get("guests").value),
      )
    )
      state.selected = null;
    paint();
  });
  get("tables").addEventListener("click", (event) => {
    const button = event.target.closest("[data-table-id]");
    if (!button || button.disabled || state.mode !== "guest") return;
    state.selected = Number(button.dataset.tableId);
    paint();
  });

  get("form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (get("submit").disabled || state.mode !== "guest") return;
    const data = {
      guestName: get("name").value.trim(),
      guestCount: Number(get("guests").value),
      tableId: state.selected,
      date: state.date,
      slot: state.slot,
    };
    const fingerprint = JSON.stringify(data);
    if (state.lastPayload !== fingerprint || !state.pendingKey)
      state.pendingKey = requestId();
    state.lastPayload = fingerprint;
    mutate("sending", async () => {
      const created = await api("/booking", {
        method: "POST",
        body: { ...data, requestKey: state.pendingKey },
      });
      // Keep the successful record available even if a subsequent refresh fails.
      state.reservations = [
        created,
        ...state.reservations.filter((r) => r.id !== created.id),
      ];
      state.latest = created.id;
      state.selected = null;
      state.pendingKey = null;
      state.notice = "saved";
      paint();
      get("success").focus({ preventScroll: true });
      get("success").scrollIntoView({
        block: "nearest",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
      applySnapshot(await api("/booking"));
      await loadAvailability();
    });
  });

  get("list").addEventListener("click", (event) => {
    const button = event.target.closest("[data-reservation-id]");
    if (!button || button.disabled || state.mode !== "owner") return;
    mutate("updating", async () => {
      await api(
        "/booking/" +
          encodeURIComponent(button.dataset.reservationId) +
          "/status",
        { method: "PATCH", body: { status: button.dataset.status } },
      );
      applySnapshot(await api("/booking"));
      state.notice = "";
      await loadAvailability();
    });
  });

  get("reset").addEventListener("click", () =>
    mutate("resetting", async () => {
      applySnapshot(await api("/demo/reset", { method: "POST" }));
      state.selected = null;
      state.pendingKey = null;
      state.latest = null;
      state.notice = "resetDone";
      await loadAvailability();
    }),
  );
  get("retry").addEventListener("click", () => {
    state.error = false;
    state.notice = "";
    paint();
    if (state.ready) refresh();
    else initialize();
  });
  document.addEventListener("shumdev:languagechange", paint);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && state.ready) refresh();
  });

  // Create sessions lazily, only when visitors reach the booking section.
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          initialize();
        }
      },
      { rootMargin: "150px" },
    );
    observer.observe(root);
  } else initialize();
  paint();
}
