(() => {
  'use strict';
  // scene setup
  const track = document.querySelector('.engineering-track');
  const stage = track?.querySelector('.engineering-stage');
  const hero = track?.querySelector('.hero');
  const tech = track?.querySelector('.technologies');
  if (!stage || !hero || !tech) return;
  const portrait = hero.querySelector('.hero__portrait img');
  const shade = track.querySelector('.engineering-shade');
  const room = tech.querySelector('.tech-room');
  const heroUi = [
    ...hero.querySelectorAll(
      '.hero__intro,.hero__wordmark,.feature,.hero__info',
    ),
  ];
  const cards = [...tech.querySelectorAll('[data-tech-card]')];
  const caption = tech.querySelector('.tech-caption');
  const category = caption.querySelector('.tech-caption__category');
  const name = caption.querySelector('.tech-caption__name');
  const description = caption.querySelector('.tech-caption__description');
  const tags = caption.querySelector('.tech-caption__tags');
  const number = tech.querySelector('.tech-progress__number span');
  const bar = tech.querySelector('.tech-progress__track i');
  // viewport and motion preferences
  const mode = matchMedia('(prefers-reduced-motion:no-preference)');
  const compact = matchMedia('(max-width:768px), (pointer:coarse), (hover:none)');
  const viewportProbe = document.createElement('div');
  viewportProbe.className = 'engineering-viewport-measure';
  viewportProbe.setAttribute('aria-hidden', 'true');
  track.append(viewportProbe);
  const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));
  const smooth = (n) => {
    n = clamp(n);
    return n * n * (3 - 2 * n);
  };
  // scene state
  let frame = 0,
    active = -1,
    enabled = false,
    start = 0,
    h = 0,
    w = 0,
    enter = 0,
    travel = 0,
    total = 0,
    targetX = 0,
    targetY = 0;
  const shirtFocus = { x: 520 / 1057, y: 615 / 928 };
  const leading = 2.3,
    trailing = 2.3;
  const span = cards.length - 1 + leading + trailing;
  const list = tech.querySelector('.tech-cards');
  // active technology caption
  function updateCaption(i) {
    if (i === active) return;
    active = i;
    const card = cards[i];
    category.textContent = card.querySelector(
      '.tech-card__meta span',
    ).textContent;
    name.textContent = card.querySelector('h3').textContent;
    description.textContent = card.querySelector(
      '.tech-card__description',
    ).textContent;
    tags.textContent = card.querySelector('.tech-card__tags').textContent;
    number.textContent = String(i + 1).padStart(2, '0');
  }
  // scene measurements
  function measure() {
    if (!enabled) return;
    h = stage.clientHeight;
    w = stage.clientWidth;
    if (!h || !w) return;
    // stable mobile viewport
    const stableH = viewportProbe.offsetHeight || h;
    enter = stableH * (compact.matches ? 0.76 : 0.83);
    travel = stableH * (compact.matches ? 0.32 : 0.29) * span;
    total = enter + travel;
    track.style.setProperty('--scroll-distance', `${total}px`);
    start = track.getBoundingClientRect().top + window.scrollY;
    // shirt zoom target
    const bounds = stage.getBoundingClientRect();
    const parent = portrait.parentElement.getBoundingClientRect();
    targetX =
      w * 0.5 -
      (parent.left -
        bounds.left +
        portrait.offsetLeft +
        portrait.offsetWidth * shirtFocus.x);
    targetY =
      h * 0.5 -
      (parent.top -
        bounds.top +
        portrait.offsetTop +
        portrait.offsetHeight * shirtFocus.y);
    schedule();
  }
  // scroll animation
  function render() {
    frame = 0;
    if (!enabled || !total || !h) return;
    const y = clamp(window.scrollY - start, 0, total);
    const p = clamp(y / enter);
    const zoom = smooth(p / 0.88);
    const heroFade = 1 - smooth(p / 0.53);
    // camera movement into the white shirt
    portrait.style.transform =
      p === 0
        ? ''
        : `translate3d(${targetX * zoom}px, ${targetY * zoom}px, 0) scale(${1 + 4.8 * zoom})`;
    heroUi.forEach((el) => {
      el.style.setProperty('--scene-ui-opacity', heroFade);
    });
    hero.classList.toggle('is-immersing', p > 0.001);
    shade.style.opacity = String(smooth((p - 0.43) / 0.43));
    // gallery reveal and exit
    const gallery = clamp((y - enter) / travel);
    const cursor = -leading + gallery * span;
    const out = smooth(
      (cursor - (cards.length - 1) - 0.95) / (trailing - 0.95),
    );
    const reveal = smooth((p - 0.89) / 0.11) * (1 - out);
    tech.style.opacity = String(reveal);
    tech.style.visibility = reveal > 0.001 ? 'visible' : 'hidden';
    const galleryVisible = reveal > 0.35;
    tech.inert = !galleryVisible;
    hero.inert = p > 0.55;
    // return to the light background
    if (out > 0) {
      shade.style.opacity = String(1 - out);
      hero.style.visibility = 'hidden';
    } else hero.style.visibility = p >= 1 ? 'hidden' : 'visible';
    const selected = clamp(Math.round(cursor), 0, cards.length - 1);
    // spatial card trajectory
    const mobile = compact.matches;
    const distance = Math.min(w * (mobile ? 0.79 : 0.37), mobile ? 460 : 560);
    const rise = Math.min(h * (mobile ? 0.115 : 0.12), mobile ? 90 : 120);
    const depthRadius = Math.min(w * (mobile ? 0.92 : 0.46), 620);
    cards.forEach((card, i) => {
      const d = i - cursor,
        a = Math.abs(d);
      if (a >= 2.3) {
        card.style.opacity = '0';
        card.style.willChange = 'auto';
        return;
      }
      const angle = d * 0.53;
      const x = (Math.sin(angle) / Math.sin(0.53)) * distance;
      const yOffset = d * rise;
      const depth =
        -(1 - Math.cos(angle)) * depthRadius - a * (mobile ? 18 : 32);
      const rotation = clamp(-d * 34, -72, 72);
      const scale = 1 - 0.12 * smooth(a / 2.3);
      const fade = 1 - smooth((a - 0.72) / 1.58);
      card.style.willChange = 'transform, opacity';
      card.style.setProperty('--card-light', String(1 - smooth(a / 1.35)));
      card.style.opacity = String(fade);
      card.style.zIndex = String(100 - Math.round(a * 30));
      card.style.transform = `translate3d(calc(-50% + ${x}px),calc(-50% + ${yOffset}px),${depth}px) rotateY(${rotation}deg) rotateZ(${clamp(d * 3, -6, 6)}deg) scale(${scale})`;
    });
    updateCaption(selected);
    // caption and lighting
    const captionOpacity =
      smooth((cursor + 1) / 0.8) *
      (1 - smooth((cursor - (cards.length - 1)) / 0.9));
    caption.style.opacity = String(captionOpacity);
    bar.style.transform = `scaleX(${gallery})`;
    room.style.setProperty(
      '--light-x',
      `${56 + Math.sin(gallery * Math.PI * 2) * 9}%`,
    );
    room.style.setProperty(
      '--light-y',
      `${62 + Math.sin(gallery * Math.PI) * 8}%`,
    );
  }
  // animation frame
  function schedule() {
    if (enabled && !frame) frame = requestAnimationFrame(render);
  }
  // static fallback
  function reset() {
    enabled = false;
    cancelAnimationFrame(frame);
    frame = 0;
    track.classList.remove('is-spatial');
    track.style.removeProperty('--scroll-distance');
    hero.classList.remove('is-immersing');
    hero.inert = false;
    hero.style.removeProperty('visibility');
    portrait.style.removeProperty('transform');
    portrait.style.removeProperty('transform-origin');
    shade.style.removeProperty('opacity');
    heroUi.forEach((el) => el.style.removeProperty('--scene-ui-opacity'));
    tech.inert = false;
    tech.style.removeProperty('opacity');
    tech.style.removeProperty('visibility');
    cards.forEach((card) =>
      [
        'visibility',
        'opacity',
        'z-index',
        'transform',
        'will-change',
        '--card-light',
      ].forEach((prop) => card.style.removeProperty(prop)),
    );
    caption.style.removeProperty('opacity');
    bar.style.removeProperty('transform');
    room.style.removeProperty('--light-x');
    room.style.removeProperty('--light-y');
    list.tabIndex = 0;
    active = -1;
  }
  // scene initialization
  function configure() {
    if (compact.matches || !mode.matches || !CSS.supports('position', 'sticky')) {
      reset();
      return;
    }
    enabled = true;
    track.classList.add('is-spatial');
    portrait.style.transformOrigin = `${shirtFocus.x * 100}% ${shirtFocus.y * 100}%`;
    list.removeAttribute('tabindex');
    measure();
    render();
  }
  // scene navigation
  function navigate(hash, smoothScroll) {
    if (!enabled || !['#home', '#technologies'].includes(hash)) return false;
    const top =
      hash === '#home' ? start : start + enter + (travel * leading) / span;
    window.scrollTo({ top, behavior: smoothScroll ? 'smooth' : 'auto' });
    return true;
  }
  // anchor controls
  document.addEventListener('click', (event) => {
    const a = event.target.closest('a[href^="#"]');
    if (
      !a ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const hash = a.getAttribute('href');
    if (!navigate(hash, true)) return;
    event.preventDefault();
    if (location.hash !== hash) history.pushState(null, '', hash);
    if (hero.contains(document.activeElement)) document.activeElement.blur();
  });
  // localized technology caption
  document.addEventListener('shumdev:languagechange', () => {
    if (active >= 0) {
      const current = active;
      active = -1;
      updateCaption(current);
    }
    if (enabled) measure();
  });
  // scroll and resize events
  window.addEventListener('popstate', () => navigate(location.hash, false));
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener(
    'resize',
    () => {
      if (enabled) measure();
    },
    { passive: true },
  );
  // Mobile browser chrome must never trigger spatial layout recalculation.
  compact.addEventListener('change', configure);
  mode.addEventListener('change', configure);
  portrait.addEventListener('load', measure);
  document.fonts?.ready.then(() => {
    if (enabled) measure();
  });
  configure();
  if (location.hash === '#technologies')
    requestAnimationFrame(() => navigate(location.hash, false));
})();
