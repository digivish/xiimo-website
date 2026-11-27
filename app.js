/**
 * Xiimo — studio client logic
 * Progressive enhancement only. No dependencies, no scroll handlers.
 */

document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.site-header');

  /* ------------------------------------------------------------------
     1. Header state — one observer instead of a scroll listener
     ------------------------------------------------------------------ */
  if (header && 'IntersectionObserver' in window) {
    const sentinel = document.createElement('div');
    sentinel.className = 'scroll-sentinel';
    sentinel.setAttribute('aria-hidden', 'true');
    document.body.prepend(sentinel);

    new IntersectionObserver(
      ([entry]) => header.classList.toggle('is-scrolled', !entry.isIntersecting),
      { threshold: 0 }
    ).observe(sentinel);
  }

  /* ------------------------------------------------------------------
     2. Mobile menu
     ------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  if (menuToggle && mobileDrawer) {
    const firstLink = mobileDrawer.querySelector('a');
    const pageRegions = [document.querySelector('main'), document.querySelector('.site-footer')].filter(Boolean);

    const setMenu = (open) => {
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      mobileDrawer.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-open', open);
      pageRegions.forEach((region) => region.toggleAttribute('inert', open));

      if (open) {
        // Reveal to assistive tech before moving focus into the drawer.
        mobileDrawer.removeAttribute('aria-hidden');
        if (firstLink) firstLink.focus({ preventScroll: true });
      } else {
        // Move focus out before arming aria-hidden on its ancestor.
        menuToggle.focus({ preventScroll: true });
        mobileDrawer.setAttribute('aria-hidden', 'true');
      }
    };

    const isOpen = () => menuToggle.getAttribute('aria-expanded') === 'true';

    menuToggle.addEventListener('click', () => setMenu(!isOpen()));

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && isOpen()) {
        setMenu(false);
      }
    });

    window.matchMedia('(min-width: 769px)').addEventListener('change', (event) => {
      if (event.matches && isOpen()) {
        setMenu(false);
      }
    });
  }

  /* ------------------------------------------------------------------
     3. Scroll reveals
     ------------------------------------------------------------------ */
  const revealTargets = document.querySelectorAll('[data-reveal]');

  if (revealTargets.length) {
    const settle = (el) => {
      el.removeAttribute('data-reveal');
      el.removeAttribute('data-reveal-delay');
      el.classList.remove('is-visible');
    };

    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealTargets.forEach((el) => {
        el.classList.add('is-visible');
        settle(el);
      });
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            const el = entry.target;
            el.classList.add('is-visible');
            observer.unobserve(el);

            // Hand the element back to its own component transitions
            el.addEventListener('transitionend', () => settle(el), { once: true });
            window.setTimeout(() => settle(el), 1200);
          });
        },
        { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
      );

      revealTargets.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ------------------------------------------------------------------
     4. Current section in the navigation
     ------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  if (navLinks.length && sections.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const current = navLinks.find(
            (link) => link.getAttribute('href') === `#${entry.target.id}`
          );

          navLinks.forEach((link) => {
            if (link === current) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach((section) => spy.observe(section));
  }

  /* ------------------------------------------------------------------
     5. Footer year
     ------------------------------------------------------------------ */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
});
