(() => {
  'use strict';

  const dialog = document.querySelector('#footer-qr-dialog');
  const open = document.querySelector('[data-qr-open]');
  if (!dialog || !open) return;
  const status = dialog.querySelector('[data-qr-status]');
  const messages = {
    en: ['Link copied.', 'Select and copy the website address manually.'],
    ru: ['Ссылка скопирована.', 'Скопируйте адрес сайта вручную.'],
    th: ['คัดลอกลิงก์แล้ว', 'โปรดคัดลอกที่อยู่เว็บไซต์ด้วยตนเอง'],
  };

  // Open the larger code so another phone can scan it comfortably.
  open.addEventListener('click', () => {
    status.textContent = '';
    dialog.showModal();
  });
  dialog.querySelector('[data-qr-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => open.focus());

  // Copy the public address, not the current local development URL.
  dialog.querySelector('[data-qr-copy]').addEventListener('click', async () => {
    const text = messages[document.documentElement.lang] || messages.en;
    try {
      await navigator.clipboard.writeText('https://ps.shumdev.ru');
      status.textContent = text[0];
    } catch {
      status.textContent = text[1];
    }
  });
})();
