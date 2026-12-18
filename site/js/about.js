(() => {
  'use strict';

  // about reveal
  const about = document.querySelector('.about');
  if (!about || !('IntersectionObserver' in window)) return;
  const motion = matchMedia('(min-width:769px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion: no-preference)');
  const elements = [...about.querySelectorAll('[data-about-reveal]')];
  let observer;

  // reveal on scroll
  function configure() {
    observer?.disconnect();
    elements.forEach((element) =>
      element.classList.remove('about__reveal-pending'),
    );
    if (!motion.matches) return;
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          target.classList.remove('about__reveal-pending');
          observer.unobserve(target);
        });
      },
      { threshold: 0, rootMargin: '0px 0px -30px 0px' },
    );
    elements.forEach((element) => {
      if (element.getBoundingClientRect().top < innerHeight - 30) return;
      element.classList.add('about__reveal-pending');
      observer.observe(element);
    });
  }

  // motion preferences
  configure();
  motion.addEventListener('change', configure);
})();
