/**
 * LUXE Hero Background Slideshow
 * Crossfades between 3 background images with subtle cinematic zoom.
 * Vanilla JS, no dependencies.
 *
 * Usage:
 * - Add 3 div.luxe-hero__slide elements inside .luxe-hero__slides
 * - Each slide has a background-image set via inline style or CMS
 * - Script auto-starts on DOMContentLoaded
 *
 * Respects prefers-reduced-motion: disables zoom, keeps crossfade.
 */
(function () {
  'use strict';

  var INTERVAL = 7000;       // ms between transitions
  var FADE_DURATION = 1200;  // ms crossfade
  var ZOOM_FROM = 1.0;
  var ZOOM_TO = 1.04;

  var prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  var container = document.querySelector('.luxe-hero__slides');
  if (!container) return;

  var slides = container.querySelectorAll('.luxe-hero__slide');
  if (slides.length < 2) return;

  var current = 0;
  var total = slides.length;

  // Set initial states
  for (var i = 0; i < total; i++) {
    slides[i].style.position = 'absolute';
    slides[i].style.inset = '0';
    slides[i].style.width = '100%';
    slides[i].style.height = '100%';
    slides[i].style.backgroundSize = 'cover';
    slides[i].style.backgroundPosition = 'center';
    slides[i].style.opacity = i === 0 ? '1' : '0';
    slides[i].style.transition = 'opacity ' + FADE_DURATION + 'ms ease';
    slides[i].style.willChange = 'opacity, transform';

    if (!prefersReducedMotion) {
      slides[i].style.transform = 'scale(' + ZOOM_FROM + ')';
      slides[i].style.transition =
        'opacity ' + FADE_DURATION + 'ms ease, ' +
        'transform ' + INTERVAL + 'ms ease-out';
    }
  }

  // Start zoom on first slide
  if (!prefersReducedMotion) {
    requestAnimationFrame(function () {
      slides[0].style.transform = 'scale(' + ZOOM_TO + ')';
    });
  }

  function nextSlide() {
    var prev = current;
    current = (current + 1) % total;

    // Fade out previous
    slides[prev].style.opacity = '0';

    // Reset zoom on incoming slide
    if (!prefersReducedMotion) {
      slides[current].style.transition = 'none';
      slides[current].style.transform = 'scale(' + ZOOM_FROM + ')';
      // Force reflow
      void slides[current].offsetHeight;
      slides[current].style.transition =
        'opacity ' + FADE_DURATION + 'ms ease, ' +
        'transform ' + INTERVAL + 'ms ease-out';
    }

    // Fade in current
    slides[current].style.opacity = '1';

    // Start zoom
    if (!prefersReducedMotion) {
      requestAnimationFrame(function () {
        slides[current].style.transform = 'scale(' + ZOOM_TO + ')';
      });
    }
  }

  var timer = setInterval(nextSlide, INTERVAL);

  // Pause on tab hidden for performance
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      clearInterval(timer);
    } else {
      timer = setInterval(nextSlide, INTERVAL);
    }
  });
})();
