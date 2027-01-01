(function () {
  'use strict';

  /* ---------- dark mode ---------- */
  var root = document.documentElement;
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-theme-toggle]');
    if (!btn) return;
    var dark = root.classList.toggle('dark');
    try { localStorage.setItem('met-theme', dark ? 'dark' : 'light'); } catch (err) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#09101B' : '#0A1F35');
  });

  /* ---------- mobile menu ---------- */
  function metMenu(open) {
    var panel = document.querySelector('[data-mobile-menu]');
    if (!panel) return;
    panel.classList.toggle('hidden', !open);
    document.querySelectorAll('[data-menu-toggle]').forEach(function (b) {
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('[data-menu-open]').forEach(function (el) {
      el.classList.toggle('hidden', open); el.classList.toggle('grid', !open);
    });
    document.querySelectorAll('[data-menu-close]').forEach(function (el) {
      el.classList.toggle('hidden', !open); el.classList.toggle('grid', open);
    });
    document.documentElement.style.overflow = open ? 'hidden' : '';
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-menu-toggle]')) {
      var panel = document.querySelector('[data-mobile-menu]');
      if (panel) metMenu(panel.classList.contains('hidden'));
      return;
    }
    var link = e.target.closest('[data-mobile-menu] a');
    if (link) metMenu(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var panel = document.querySelector('[data-mobile-menu]');
      if (panel && !panel.classList.contains('hidden')) metMenu(false);
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth >= 1024) {
      var panel = document.querySelector('[data-mobile-menu]');
      if (panel && !panel.classList.contains('hidden')) metMenu(false);
    }
  });

  /* ---------- hero carousel: autoplay + swipe + dots ---------- */
  function initCarousel(el) {
    if (!el || el.dataset.ready) return;
    el.dataset.ready = '1';

    var track = el.querySelector('[data-carousel-track]');
    var slides = Array.prototype.slice.call(track.children);
    var dots = Array.prototype.slice.call(el.querySelectorAll('[data-carousel-dot]'));
    var prev = el.querySelector('[data-carousel-prev]');
    var next = el.querySelector('[data-carousel-next]');
    var index = 0;
    var timer = null;
    var interval = parseInt(el.dataset.interval || '6000', 10);

    function render() {
      track.style.transform = 'translateX(' + (index * 100) + '%)';
      dots.forEach(function (d, i) {
        d.classList.toggle('bg-white', i === index);
        d.classList.toggle('w-7', i === index);
        d.classList.toggle('bg-white/40', i !== index);
        d.classList.toggle('w-2.5', i !== index);
      });
    }

    function go(i) {
      index = (i + slides.length) % slides.length;
      render();
    }

    function start() { stop(); timer = setInterval(function () { go(index + 1); }, interval); }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }

    if (prev) prev.addEventListener('click', function () { go(index - 1); start(); });
    if (next) next.addEventListener('click', function () { go(index + 1); start(); });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); start(); }); });

    var startX = null;
    track.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; stop(); }, { passive: true });
    track.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) { go(dx > 0 ? index - 1 : index + 1); }
      startX = null;
      start();
    });

    el.addEventListener('mouseenter', stop);
    el.addEventListener('mouseleave', start);
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });

    render();
    start();
  }

  document.querySelectorAll('[data-carousel]').forEach(initCarousel);
  document.addEventListener('livewire:navigated', function () {
    document.querySelectorAll('[data-carousel]').forEach(initCarousel);
  });

  /* ---------- PWA install ---------- */
  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    document.querySelectorAll('[data-install-app]').forEach(function (b) { b.classList.remove('hidden'); });
  });
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-install-app]');
    if (!btn || !deferredPrompt) return;
    deferredPrompt.prompt();
    deferredPrompt = null;
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }
})();
