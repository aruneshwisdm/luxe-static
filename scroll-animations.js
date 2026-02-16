/**
 * LUXE Scroll Animations
 * Lightweight Intersection Observer for scroll-triggered animations.
 *
 * Usage:
 *   <div data-luxe-animate>                         — default fade up (16px)
 *   <div data-luxe-animate="fade-up-sm">            — fade up 12px
 *   <div data-luxe-animate="fade-up-lg">            — fade up 20px
 *   <div data-luxe-animate="fade-up-scale">         — fade up + scale 0.98 -> 1
 *   <div data-luxe-animate="fade-in">               — opacity only
 *   <div data-luxe-animate data-luxe-delay="200">   — 200ms delay
 *   <div data-luxe-animate data-luxe-threshold="0.3"> — trigger at 30% visible
 *
 * Classes added by this script:
 *   .luxe-in-view — applied when element enters viewport
 *
 * Respects prefers-reduced-motion: transforms are handled via CSS,
 * this script still adds .luxe-in-view so opacity transitions work.
 *
 * Size: < 1KB minified (no dependencies)
 */

(function () {
  'use strict';

  // Bail on very old browsers without IntersectionObserver
  if (!('IntersectionObserver' in window)) {
    // Fallback: show everything immediately
    var els = document.querySelectorAll('[data-luxe-animate]');
    for (var i = 0; i < els.length; i++) {
      els[i].classList.add('luxe-in-view');
    }
    return;
  }

  var DEFAULT_THRESHOLD = 0.2;
  var OBSERVER_CACHE = {};

  /**
   * Get or create an IntersectionObserver for a given threshold.
   * Observers are cached by threshold value to avoid creating duplicates.
   */
  function getObserver(threshold) {
    var key = String(threshold);
    if (OBSERVER_CACHE[key]) {
      return OBSERVER_CACHE[key];
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;

          var el = entry.target;
          var delay = parseInt(el.getAttribute('data-luxe-delay'), 10);

          if (delay > 0) {
            el.style.transitionDelay = delay + 'ms';
          }

          el.classList.add('luxe-in-view');

          // Stop observing after animation triggers (one-shot)
          observer.unobserve(el);

          // Clean up will-change after animation completes
          var duration = parseFloat(
            getComputedStyle(el).transitionDuration || '0.6'
          );
          var totalMs = (duration * 1000) + (delay || 0) + 100;

          setTimeout(function () {
            el.style.willChange = 'auto';
          }, totalMs);
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -40px 0px',
        threshold: threshold,
      }
    );

    OBSERVER_CACHE[key] = observer;
    return observer;
  }

  /**
   * Initialize scroll animations.
   * Called on DOMContentLoaded and can be called again if new elements
   * are added dynamically (e.g., after CMS filter updates).
   */
  function initScrollAnimations() {
    var elements = document.querySelectorAll(
      '[data-luxe-animate]:not(.luxe-in-view)'
    );

    elements.forEach(function (el) {
      var threshold =
        parseFloat(el.getAttribute('data-luxe-threshold')) || DEFAULT_THRESHOLD;

      getObserver(threshold).observe(el);
    });
  }

  /**
   * Handle navbar scroll state.
   * Adds .luxe-navbar-scrolled class when page scrolls past 24px.
   */
  function initNavbarScroll() {
    var navbar = document.querySelector('.luxe-navbar');
    if (!navbar) return;

    var SCROLL_THRESHOLD = 24;
    var scrolled = false;

    function onScroll() {
      var shouldBeScrolled = window.scrollY > SCROLL_THRESHOLD;
      if (shouldBeScrolled !== scrolled) {
        scrolled = shouldBeScrolled;
        navbar.classList.toggle('luxe-navbar-scrolled', scrolled);
      }
    }

    // Use passive listener for scroll performance
    window.addEventListener('scroll', onScroll, { passive: true });

    // Check initial state (page may load already scrolled)
    onScroll();
  }

  /**
   * Boot up once DOM is ready.
   */
  function boot() {
    initScrollAnimations();
    initNavbarScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  // Expose reinit for dynamic content (Finsweet CMS filter, etc.)
  window.LuxeAnimations = {
    refresh: initScrollAnimations,
  };
})();
