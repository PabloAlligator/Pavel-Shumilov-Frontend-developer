(() => {
  'use strict';

  // header setup
  const header = document.querySelector('.site-header');
  const menu = document.querySelector('#site-menu');
  if (!header || !menu) return;
  const toggle = header.querySelector('.site-header__toggle');
  const main = document.querySelector('main');
  const hero = document.querySelector('.hero');
  const track = document.querySelector('.engineering-track');
  const tech = document.getElementById('technologies');
  const about = document.getElementById('about');
  const booking = document.getElementById('booking');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const touchLayout = matchMedia('(max-width:768px), (pointer:coarse), (hover:none)');
  const clocks = document.querySelectorAll('[data-header-clock]');

  // local date and time
  const timeZone = 'Asia/Bangkok';
  const timeFormat = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  function updateClock() {
    const now = new Date();
    const locale =
      { en: 'en-GB', ru: 'ru-RU', th: 'th-TH' }[
        document.documentElement.lang
      ] || 'en-GB';
    const dateFormat = new Intl.DateTimeFormat(locale, {
      timeZone,
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      calendar: 'gregory',
    });
    const label = `${timeFormat.format(now)} · ${dateFormat.format(now)}`;
    clocks.forEach((clock) => {
      clock.textContent = label;
      clock.dateTime = now.toISOString();
    });
  }
  updateClock();
  document.addEventListener('shumdev:languagechange', updateClock);
  setInterval(updateClock, 1000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateClock();
  });

  // active navigation
  let current = '';
  function updateActive() {
    const line = Math.max(header.offsetHeight + 20, innerHeight * 0.26);
    let next = '#home';
    if (booking && booking.getBoundingClientRect().top <= line) next = '#booking';
    else if (about && about.getBoundingClientRect().top <= line) next = '#about';
    else if (
      tech &&
      (track?.classList.contains('is-spatial')
        ? hero?.classList.contains('is-immersing')
        : tech.getBoundingClientRect().top <= line)
    )
      next = '#technologies';
    if (next === current) return;
    current = next;
    document
      .querySelectorAll('.site-header__nav a, .site-menu__nav a')
      .forEach((link) => {
        if (link.hash === current)
          link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
  }

  // header scroll direction
  let previous = Math.max(0, scrollY);
  let direction = 0;
  let distance = 0;
  let frame = 0;
  function showHeader(show) {
    header.classList.toggle('site-header--hidden', !show);
    document.body.classList.toggle('has-visible-header', show);
  }
  function render() {
    frame = 0;
    const y = Math.max(0, scrollY);
    const delta = y - previous;
    previous = y;
    if (Math.abs(delta) > 0.5) {
      const next = Math.sign(delta);
      if (direction !== next) distance = 0;
      direction = next;
      distance += Math.abs(delta);
    }
    if (touchLayout.matches || y <= 12 || menu.open || header.contains(document.activeElement))
      showHeader(true);
    else if (direction > 0 && distance > 16 && y > 55) showHeader(false);
    else if (direction < 0 && distance > 12) showHeader(true);
    updateActive();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  touchLayout.addEventListener('change', () => {
    previous = Math.max(0, scrollY);
    direction = distance = 0;
    schedule();
  });
  header.addEventListener('focusin', () => showHeader(true));
  header.addEventListener('focusout', schedule);
  showHeader(true);
  schedule();

  // expanded menu
  function openMenu() {
    if (menu.open) return;
    showHeader(true);
    updateClock();
    menu.showModal();
    toggle.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('site-menu-open');
  }
  function closeMenu() {
    if (menu.open) menu.close();
  }
  function releaseMenu() {
    toggle.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('site-menu-open');
    previous = Math.max(0, scrollY);
    distance = 0;
    schedule();
  }
  toggle.addEventListener('click', openMenu);
  menu.querySelector('.site-menu__close').addEventListener('click', closeMenu);
  menu.addEventListener('close', releaseMenu);
  menu.addEventListener('click', (event) => {
    if (event.target === menu) {
      const rect = menu.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        closeMenu();
    }
  });

  // section navigation
  document.addEventListener('click', (event) => {
    const link = event.target.closest(
      '.site-header a[href^="#"], .site-menu a[href^="#"]',
    );
    if (
      !link ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    if (menu.open) {
      closeMenu();
      releaseMenu();
    }
    if (header.contains(document.activeElement)) document.activeElement.blur();
    // home and technologies are handled by the spatial scroll controller
    if (link.hash === '#about' && about) {
      event.preventDefault();
      about.scrollIntoView({ behavior: reduced.matches || touchLayout.matches ? 'auto' : 'smooth' });
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    }
  });
})();
