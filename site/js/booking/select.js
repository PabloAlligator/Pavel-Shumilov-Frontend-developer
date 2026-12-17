const controls = new WeakMap();

// Keep the native select as the form value, but use an accessible listbox for the UI.
function enhance(select) {
  const label = document.getElementById(select.id + "-label");
  const wrapper = document.createElement("div");
  wrapper.className = "booking-select";
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.id = select.id + "-trigger";
  trigger.className = "booking-select__trigger";
  trigger.setAttribute("role", "combobox");
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  const value = document.createElement("span");
  value.id = select.id + "-value";
  value.className = "booking-select__value";
  const chevron = document.createElement("span");
  chevron.className = "booking-select__chevron";
  chevron.setAttribute("aria-hidden", "true");
  trigger.append(value, chevron);
  const list = document.createElement("div");
  list.id = select.id + "-options";
  list.className = "booking-select__list";
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-labelledby", label.id);
  list.setAttribute("aria-hidden", "true");
  list.inert = true;
  trigger.setAttribute("aria-controls", list.id);
  trigger.setAttribute("aria-labelledby", label.id + " " + value.id);
  label.htmlFor = trigger.id;
  select.after(wrapper);
  select.hidden = true;
  select.tabIndex = -1;
  wrapper.append(trigger, list);

  let open = false;
  let active = -1;
  let signature = "";
  let typed = "";
  let lastTyped = 0;

  function setActive(index) {
    active = Math.max(0, Math.min(index, select.options.length - 1));
    [...list.children].forEach((option, i) => {
      option.classList.toggle("is-active", i === active);
      option.setAttribute("aria-selected", String(i === select.selectedIndex));
    });
    if (open && list.children[active]) {
      const option = list.children[active];
      trigger.setAttribute("aria-activedescendant", option.id);
      if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
      else if (
        option.offsetTop + option.offsetHeight >
        list.scrollTop + list.clientHeight
      )
        list.scrollTop =
          option.offsetTop + option.offsetHeight - list.clientHeight;
    }
  }

  function close() {
    if (!open) return;
    open = false;
    wrapper.classList.remove("is-open");
    trigger.setAttribute("aria-expanded", "false");
    trigger.removeAttribute("aria-activedescendant");
    list.setAttribute("aria-hidden", "true");
    list.inert = true;
    typed = "";
  }

  function show() {
    if (trigger.disabled || !select.options.length) return;
    wrapper.parentElement
      .closest(".booking")
      ?.querySelectorAll(".booking-select.is-open")
      .forEach((other) => {
        if (other !== wrapper)
          other.dispatchEvent(new Event("booking:close-select"));
      });
    open = true;
    wrapper.classList.add("is-open");
    trigger.setAttribute("aria-expanded", "true");
    list.setAttribute("aria-hidden", "false");
    list.inert = false;
    setActive(select.selectedIndex < 0 ? 0 : select.selectedIndex);
  }

  function sync() {
    const next = JSON.stringify(
      [...select.options].map((option) => [
        option.value,
        option.textContent,
        option.disabled,
      ]),
    );
    if (next !== signature) {
      signature = next;
      list.replaceChildren(
        ...[...select.options].map((option, i) => {
          const node = document.createElement("div");
          node.id = list.id + "-" + i;
          node.className = "booking-select__option";
          node.dataset.index = String(i);
          node.setAttribute("role", "option");
          node.textContent = option.textContent;
          if (option.disabled) node.setAttribute("aria-disabled", "true");
          return node;
        }),
      );
      active = select.selectedIndex;
    }
    value.textContent = select.selectedOptions[0]?.textContent || "";
    trigger.disabled = select.disabled || !select.options.length;
    if (trigger.disabled || !wrapper.getClientRects().length) close();
    if (select.options.length)
      setActive(open ? Math.max(0, active) : select.selectedIndex);
  }

  function choose(index) {
    if (select.options[index]?.disabled || !select.options[index]) return;
    const changed = select.selectedIndex !== index;
    select.selectedIndex = index;
    close();
    sync();
    trigger.focus({ preventScroll: true });
    if (changed) select.dispatchEvent(new Event("change", { bubbles: true }));
  }

  trigger.addEventListener("click", () => (open ? close() : show()));
  trigger.addEventListener("keydown", (event) => {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        if (!open) show();
        else setActive(active + (event.key === "ArrowDown" ? 1 : -1));
        break;
      case "Home":
      case "End":
        if (!open) return;
        event.preventDefault();
        setActive(event.key === "Home" ? 0 : select.options.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (open) choose(active);
        else show();
        break;
      case "Escape":
        if (!open) return;
        event.preventDefault();
        event.stopPropagation();
        close();
        break;
      case "Tab":
        close();
        break;
      default:
        if (
          event.key.length === 1 &&
          !event.ctrlKey &&
          !event.altKey &&
          !event.metaKey
        ) {
          if (!open) show();
          if (Date.now() - lastTyped > 700) typed = "";
          typed += event.key.toLocaleLowerCase();
          lastTyped = Date.now();
          const index = [...select.options].findIndex((option) =>
            option.textContent.toLocaleLowerCase().startsWith(typed),
          );
          if (index >= 0) setActive(index);
        }
    }
  });
  list.addEventListener("pointerdown", (event) => event.preventDefault());
  list.addEventListener("click", (event) => {
    const option = event.target.closest("[data-index]");
    if (option) choose(Number(option.dataset.index));
  });
  document.addEventListener("pointerdown", (event) => {
    if (!wrapper.contains(event.target)) close();
  });
  wrapper.addEventListener("focusout", (event) => {
    if (!wrapper.contains(event.relatedTarget)) close();
  });
  wrapper.addEventListener("booking:close-select", close);
  select.addEventListener("change", sync);
  return { sync };
}

export function syncBookingSelects(root) {
  for (const select of root.querySelectorAll(".booking__field > select")) {
    if (!controls.has(select)) controls.set(select, enhance(select));
    controls.get(select).sync();
  }
}
