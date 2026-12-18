import { t, formatDate, translate } from "./i18n.js?v=ps4";
import { syncBookingSelects } from "./select.js";

export function render(root, state) {
  const get = (id) => root.querySelector("#booking-" + id);
  const owner = state.mode === "owner";
  const blocked = state.busy || state.refreshing || state.stale;
  const hasOwnReservation = state.reservations.some((r) => !r.seeded);
  translate(root);
  root.querySelectorAll("[data-mode]").forEach((button) => {
    const active = button.dataset.mode === state.mode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
    button.disabled = state.busy;
  });
  get("workspace").hidden = !state.ready;
  get("bottom").hidden = !state.ready;
  get("guest").hidden = owner;
  get("owner").hidden = !owner;
  get("submit").hidden = owner;
  get("reset").disabled = blocked || state.checking;
  get("notice").textContent = state.notice ? t(state.notice) : "";
  get("notice").classList.toggle("is-error", state.error);
  root.classList.toggle("is-stale", state.stale);
  get("retry").hidden = !state.error;
  get("retry").disabled = state.busy || state.refreshing;
  ["name", "guests", "date", "time"].forEach((key) => {
    get(key).disabled =
      blocked || (hasOwnReservation && ["name", "guests"].includes(key));
  });

  if (!state.ready) return;
  const syncSelect = (select, values, selected, format) => {
    if (
      select.options.length !== values.length ||
      [...select.options].some(
        (option, i) =>
          option.value !== values[i] ||
          option.textContent !== format(values[i]),
      )
    ) {
      select.replaceChildren(
        ...values.map((value) => new Option(format(value), value)),
      );
    }
    select.value = selected;
  };
  syncSelect(get("date"), state.dates, state.date, formatDate);
  syncSelect(get("time"), state.slots, state.slot, (x) => x);
  syncBookingSelects(root);

  const count = Number(get("guests").value);
  const tables = get("tables");
  tables.setAttribute("aria-busy", String(state.checking));
  get("availability-status").textContent = t(state.checking ? "planLoading" : "duration");
  const focusedTable = document.activeElement?.dataset.tableId;
  // Build dynamic records as text nodes, not HTML, so a guest name cannot inject markup.
  tables.replaceChildren(
    ...state.tables.map((table) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "booking__table";
      button.dataset.tableId = String(table.id);
      button.dataset.capacity = String(table.capacity);
      const selected = !owner && table.id === state.selected;
      const ineligible = !owner && table.capacity < count;
      button.classList.toggle("is-selected", selected);
      button.classList.toggle("is-busy", !table.available);
      button.classList.toggle("is-ineligible", ineligible);
      button.classList.toggle("is-view-only", owner);
      button.disabled =
        owner ||
        hasOwnReservation ||
        !table.available ||
        ineligible ||
        blocked ||
        state.checking;
      button.setAttribute("aria-pressed", String(selected));
      const status = !table.available
        ? "busy"
        : ineligible
          ? "notEnough"
          : selected
            ? "selected"
            : "available";
      button.setAttribute(
        "aria-label",
        t("table") +
          " " +
          table.id +
          ", " +
          table.capacity +
          " " +
          t("seats") +
          ", " +
          t(status),
      );
      const number = document.createElement("strong");
      number.textContent = String(table.id).padStart(2, "0");
      const capacity = document.createElement("small");
      capacity.textContent = table.capacity + " " + t("seats");
      button.append(number, capacity);
      return button;
    }),
  );
  if (focusedTable)
    tables
      .querySelector('[data-table-id="' + focusedTable + '"]:not(:disabled)')
      ?.focus({ preventScroll: true });

  get("submit").disabled =
    hasOwnReservation ||
    blocked ||
    state.checking ||
    !state.selected ||
    !state.tables.some(
      (x) => x.id === state.selected && x.available && x.capacity >= count,
    );
  get("submit").textContent = t(
    state.busy && state.notice === "sending" ? "sending" : "submit",
  );
  get("summary").textContent = owner
    ? ""
    : hasOwnReservation
      ? t("demo_limit")
      : state.selected
        ? t("table") +
          " " +
          String(state.selected).padStart(2, "0") +
          " · " +
          formatDate(state.date) +
          " · " +
          state.slot +
          " · " +
          count +
          " " +
          t("guestCount")
        : t("choose");
  get("total").textContent = state.reservations.length;
  get("new").textContent = state.reservations.filter(
    (r) => r.status === "pending",
  ).length;
  get("confirmed").textContent = state.reservations.filter(
    (r) => r.status === "confirmed",
  ).length;

  if (owner) {
    const list = get("list");
    const focusedAction = document.activeElement?.dataset.reservationId;
    const focusedStatus = document.activeElement?.dataset.status;
    list.replaceChildren(
      ...state.reservations.map((r) => {
        const card = document.createElement("article");
        card.className =
          "booking__record" + (r.status === "pending" ? " is-new" : "");
        const head = document.createElement("div");
        head.className = "booking__record-head";
        const name = document.createElement("strong");
        name.textContent = r.guestName;
        const status = document.createElement("span");
        status.className = "booking__status booking__status--" + r.status;
        status.textContent = t(r.status);
        head.append(name, status);
        const detail = document.createElement("p");
        detail.textContent =
          t("table") +
          " " +
          String(r.tableId).padStart(2, "0") +
          " · " +
          formatDate(r.date) +
          " · " +
          r.slot +
          " · " +
          r.guestCount +
          " " +
          t("guestCount");
        card.append(head, detail);
        if (!r.seeded && r.status === "pending") {
          const actions = document.createElement("div");
          actions.className = "booking__record-actions";
          for (const [value, key] of [
            ["confirmed", "accept"],
            ["rejected", "reject"],
          ]) {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "booking__decision booking__decision--" + key;
            btn.dataset.reservationId = r.id;
            btn.dataset.status = value;
            btn.textContent = t(key);
            btn.disabled = blocked || state.checking;
            actions.append(btn);
          }
          card.append(actions);
        }
        return card;
      }),
    );
    if (focusedAction)
      list
        .querySelector(
          '[data-reservation-id="' +
            focusedAction +
            '"][data-status="' +
            focusedStatus +
            '"]:not(:disabled)',
        )
        ?.focus({ preventScroll: true });
  }
  const success = get("success");
  const last = state.reservations.find((r) => r.id === state.latest);
  success.hidden = !last;
  if (last) {
    const heading = document.createElement("strong");
    heading.textContent = t("thanks");
    const content = document.createElement("p");
    content.textContent = t(
      last.status === "confirmed"
        ? "accepted"
        : last.status === "rejected"
          ? "declined"
          : "sent",
    );
    success.replaceChildren(heading, content);
  }
}
