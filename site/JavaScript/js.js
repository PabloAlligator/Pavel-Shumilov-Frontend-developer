(() => {
  'use strict';
  // hero setup
  const hero = document.querySelector('.hero');
  if (!hero) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  // hero clock
  const clock = hero.querySelector('#hero-clock');
  const clockFormat = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Krasnoyarsk',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  function updateClock() {
    if (clock) {
      const now = new Date();
      clock.textContent = clockFormat.format(now);
      clock.dateTime = now.toISOString();
    }
  }
  updateClock();
  setInterval(updateClock, 15000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateClock();
  });

  // hero wordmark
  const wordmarkBox = hero.querySelector('.hero__wordmark');
  const wordmarkText = wordmarkBox.querySelector('span');
  let fitFrame = 0;
  function fitWordmark() {
    const width = wordmarkBox.clientWidth;
    if (!width) return;
    const cap = hero.clientHeight * 0.42;
    const start = Math.min(width * 0.18, cap);
    wordmarkBox.style.setProperty('--wordmark-spacing', '-.055em');
    wordmarkBox.style.setProperty('--wordmark-size', `${start}px`);
    const natural = wordmarkText.offsetWidth;
    if (natural > 0) {
      const fitted = Math.min(cap, (start * width * 0.98) / natural);
      wordmarkBox.style.setProperty('--wordmark-size', `${fitted}px`);
      // adjust letter spacing on wide screens
      const extra = Math.max(0, width * 0.96 - wordmarkText.offsetWidth);
      if (extra > 0)
        wordmarkBox.style.setProperty(
          '--wordmark-spacing',
          `${Math.min(0.1, -0.055 + extra / (7 * fitted))}em`,
        );
    }
  }
  function requestFit() {
    cancelAnimationFrame(fitFrame);
    fitFrame = requestAnimationFrame(fitWordmark);
  }
  if ('ResizeObserver' in window)
    new ResizeObserver(requestFit).observe(wordmarkBox);
  window.addEventListener('resize', requestFit, { passive: true });
  document.fonts?.ready.then(requestFit);
  requestFit();

  // hero buttons and dialog
  const dialog = document.querySelector('#hero-dialog');
  let opener = null;
  hero.querySelectorAll('[data-action]').forEach((button) =>
    button.addEventListener('click', () => {
      const action = button.dataset.action;
      const section = document.getElementById(action);
      if (section) {
        section.scrollIntoView({
          behavior: reduced.matches ? 'auto' : 'smooth',
        });
        return;
      }
      opener = button;
      dialog.querySelector('#hero-dialog-title').textContent =
        action === 'contact' ? 'Let’s talk.' : 'Explore tech.';
      dialog
        .querySelector('.hero-dialog__content')
        .replaceChildren(
          document
            .querySelector(`#hero-${action}-content`)
            .content.cloneNode(true),
        );
      dialog.showModal();
    }),
  );
  dialog
    .querySelector('.hero-dialog__close')
    .addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      const rect = dialog.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        dialog.close();
    }
  });
  dialog.addEventListener('close', () => opener?.focus());
  // hero menu
  const menuToggle = hero.querySelector('.hero__menu-toggle');
  const menu = hero.querySelector('.hero__menu');
  const setMenu = (open, restore = false) => {
    menu.hidden = !open;
    menuToggle.setAttribute('aria-expanded', String(open));
    if (!open && restore) menuToggle.focus();
  };
  menuToggle.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setMenu(false, true);
  });
  document.addEventListener('click', (event) => {
    if (
      !menu.hidden &&
      !menu.contains(event.target) &&
      !menuToggle.contains(event.target)
    )
      setMenu(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) setMenu(false, true);
  });

  // hero feature slider
  const feature = hero.querySelector('.feature');
  const slides = [
    ['Systems to', 'scale.'],
    ['Design with', 'purpose.'],
    ['Built to', 'perform.'],
  ];
  const title = feature.querySelector('.feature__title');
  const art = feature.querySelector('.feature__art');
  const indicators = [
    ...feature.querySelectorAll('.feature__indicators button'),
  ];
  let index = 0;
  function select(next) {
    index = (next + slides.length) % slides.length;
    title.replaceChildren(
      document.createTextNode(slides[index][0]),
      document.createElement('br'),
      document.createTextNode(slides[index][1]),
    );
    art.dataset.art = String(index);
    indicators.forEach((button, i) =>
      button.setAttribute('aria-pressed', String(i === index)),
    );
    if (!reduced.matches && title.animate) {
      title.getAnimations().forEach((animation) => animation.cancel());
      title.animate(
        [
          { opacity: 0.35, transform: 'translateY(5px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' },
      );
    }
  }
  indicators.forEach((button, i) =>
    button.addEventListener('click', () => select(i)),
  );
  feature
    .querySelectorAll('[data-step]')
    .forEach((button) =>
      button.addEventListener('click', () =>
        select(index + Number(button.dataset.step)),
      ),
    );
  feature.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    select(index + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  // hero animations
  const gsap = window.gsap;
  if (!gsap) return;
  const mm = gsap.matchMedia();
  // hero intro animation
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const intro = gsap.timeline({
      defaults: { duration: 0.8, ease: 'power3.out' },
    });
    intro
      .from('.hero__header', { opacity: 0, y: -12 })
      .from(
        '.hero__title > span',
        { opacity: 0, y: 24, stagger: 0.09 },
        '-=.58',
      )
      .from(
        '.hero__eyebrow,.hero__tagline,.hero__actions',
        { opacity: 0, y: 14, stagger: 0.1 },
        '-=.58',
      )
      .from('.hero__portrait', { opacity: 0, y: 15 }, '-=.75')
      .from(
        '.feature,.hero__info',
        { opacity: 0, y: 12, stagger: 0.09 },
        '-=.6',
      );
  });
  // hero pointer parallax
  mm.add(
    '(min-width: 1101px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    () => {
      const portrait = hero.querySelector('.hero__portrait');
      const wordmark = hero.querySelector('.hero__wordmark span');
      const moveX = gsap.quickTo(portrait, 'x', {
        duration: 0.8,
        ease: 'power3.out',
      });
      const moveY = gsap.quickTo(portrait, 'y', {
        duration: 0.8,
        ease: 'power3.out',
      });
      const wordX = gsap.quickTo(wordmark, 'x', {
        duration: 1,
        ease: 'power3.out',
      });
      const move = (event) => {
        const rect = hero.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        moveX(x * 12);
        moveY(Math.min(0, y * 8));
        wordX(-x * 8);
      };
      const reset = () => {
        moveX(0);
        moveY(0);
        wordX(0);
      };
      hero.addEventListener('pointermove', move);
      hero.addEventListener('pointerleave', reset);
      return () => {
        hero.removeEventListener('pointermove', move);
        hero.removeEventListener('pointerleave', reset);
      };
    },
  );
})();
