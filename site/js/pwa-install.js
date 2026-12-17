(() => {
  "use strict";

  if (!window.isSecureContext) return;

  const panel = document.getElementById("pwa-install");
  const button = panel.querySelector("[data-pwa-install]");
  const help = panel.querySelector(".pwa-install__help");
  const display = window.matchMedia("(display-mode: standalone)");
  const standalone = () => display.matches || navigator.standalone === true;
  const ios =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const INSTALL_DELAY = 10_000;
  let promptEvent = null;
  let ready = false;
  let dismissed = false;
  let installed = false;
  let message = "";

  const guidance = {
    en: {
      ios: "In Safari, tap Share, then Add to Home Screen and Add.",
      manual:
        "Open your browser menu and choose Install app or Add to Home Screen if available.",
    },
    ru: {
      ios: "В Safari нажмите «Поделиться», затем «На экран Домой» и «Добавить».",
      manual:
        "Откройте меню браузера и выберите «Установить приложение» или «На главный экран», если такой пункт доступен.",
    },
    th: {
      ios: "ใน Safari แตะแชร์ จากนั้นเลือกเพิ่มไปยังหน้าจอโฮมและเพิ่ม",
      manual: "เปิดเมนูเบราว์เซอร์แล้วเลือกติดตั้งแอปหรือเพิ่มไปยังหน้าจอโฮม หากมีตัวเลือกนี้",
    },
  };

  function renderHelp() {
    const dictionary = guidance[document.documentElement.lang] || guidance.en;
    help.textContent = dictionary[message] || "";
    help.hidden = !message;
  }

  function show() {
    if (ready && !dismissed && !standalone() && !document.hidden)
      panel.hidden = false;
  }

  function close() {
    dismissed = true;
    panel.hidden = true;
  }

  function markInstalled() {
    installed = true;
    promptEvent = null;
    button.disabled = true;
    close();
  }

  // The browser supplies the native prompt only for this site's own manifest.
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    if (installed) return;
    promptEvent = event;
    message = "";
    renderHelp();
  });

  window.addEventListener("appinstalled", markInstalled);
  display.addEventListener("change", () => {
    if (standalone()) close();
  });
  document.addEventListener("visibilitychange", show);
  document.addEventListener("shumdev:languagechange", renderHelp);

  panel
    .querySelectorAll("[data-pwa-close]")
    .forEach((control) => control.addEventListener("click", close));
  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });

  button.addEventListener("click", async () => {
    if (installed) return;
    if (!promptEvent) {
      message = ios ? "ios" : "manual";
      renderHelp();
      return;
    }
    const pending = promptEvent;
    promptEvent = null;
    button.disabled = true;
    try {
      await pending.prompt();
      const choice = await pending.userChoice;
      if (choice.outcome === "accepted") markInstalled();
      else close();
    } catch {
      message = ios ? "ios" : "manual";
      renderHelp();
    } finally {
      button.disabled = installed;
    }
  });

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/service-worker.js").catch(() => {
      // Manual installation guidance remains available if registration fails.
    });
  }

  // Dismissing an offer affects this page visit only, not subsequent visits.
  window.setTimeout(() => {
    ready = true;
    show();
  }, INSTALL_DELAY);
})();
