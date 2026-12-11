/* Varun C — portfolio interactions. No dependencies. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var docEl = document.documentElement;

  /* ---------- Year ---------- */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header state + mobile menu ---------- */
  var header = document.querySelector('.site-header');
  var navToggle = document.querySelector('.nav-toggle');
  var navPanel = document.getElementById('nav-panel');
  var ticking = false;

  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 12);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  onScroll();

  function closeMenu() {
    if (!header) return;
    header.classList.remove('nav-open');
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', 'false');
      var label = navToggle.querySelector('.sr-only');
      if (label) label.textContent = 'Open menu';
    }
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      var open = header.classList.toggle('nav-open');
      navToggle.setAttribute('aria-expanded', String(open));
      var label = navToggle.querySelector('.sr-only');
      if (label) label.textContent = open ? 'Close menu' : 'Open menu';
    });
  }
  if (navPanel) {
    navPanel.addEventListener('click', function (event) {
      if (event.target.closest('a')) closeMenu();
    });
  }
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') closeMenu();
  });
  document.addEventListener('click', function (event) {
    if (!header || !header.classList.contains('nav-open')) return;
    if (!event.target.closest('.nav')) closeMenu();
  });

  /* ---------- Reveal on scroll ---------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (revealItems.length) {
    if (reduceMotion.matches || !('IntersectionObserver' in window)) {
      revealItems.forEach(function (el) { el.classList.add('is-visible'); });
    } else {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
      revealItems.forEach(function (el) { revealObserver.observe(el); });
    }
  }

  /* ---------- Starfield ---------- */
  var canvas = document.getElementById('stars');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var stars = [];
    var width = 0;
    var height = 0;
    var dpr = 1;
    var frame = null;
    var heroVisible = true;

    function buildStars() {
      var count = Math.round((width * height) / 17000);
      count = Math.max(28, Math.min(window.innerWidth < 700 ? 70 : 120, count));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.35 + 0.35,
          speed: Math.random() * 0.22 + 0.05,
          alpha: Math.random() * 0.5 + 0.2,
          phase: Math.random() * Math.PI * 2,
          tint: Math.random() > 0.84 ? 'cyan' : (Math.random() > 0.9 ? 'violet' : 'white')
        });
      }
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildStars();
      draw(0);
    }

    function draw(time) {
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < stars.length; i++) {
        var star = stars[i];
        if (!reduceMotion.matches) {
          star.y -= star.speed;
          if (star.y < -2) {
            star.y = height + 2;
            star.x = Math.random() * width;
          }
        }
        var twinkle = reduceMotion.matches ? 1 : 0.72 + Math.sin(time * 0.0012 + star.phase) * 0.28;
        var alpha = Math.min(1, star.alpha * twinkle);
        var color = '255, 255, 255';
        if (star.tint === 'cyan') color = '103, 232, 249';
        if (star.tint === 'violet') color = '196, 181, 253';
        ctx.beginPath();
        ctx.fillStyle = 'rgba(' + color + ',' + alpha.toFixed(3) + ')';
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop(time) {
      draw(time);
      frame = window.requestAnimationFrame(loop);
    }

    function start() {
      if (frame !== null || reduceMotion.matches) return;
      frame = window.requestAnimationFrame(loop);
    }

    function stop() {
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
        frame = null;
      }
    }

    resize();
    if (!reduceMotion.matches) start();

    var resizeTimer;
    window.addEventListener('resize', function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(function () {
        resize();
        if (heroVisible) start();
      }, 180);
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else if (heroVisible) start();
    });

    var hero = document.querySelector('.hero');
    if (hero && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible && !document.hidden) start();
        else stop();
      }, { threshold: 0 }).observe(hero);
    }

    if (reduceMotion.addEventListener) {
      reduceMotion.addEventListener('change', function () {
        stop();
        draw(0);
        if (!reduceMotion.matches && heroVisible) start();
      });
    }
  }

  /* ---------- Pointer spotlight ---------- */
  var spot = document.querySelector('.spotlight');
  var heroSection = document.querySelector('.hero');
  if (spot && heroSection) {
    var hoverable = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (hoverable && !reduceMotion.matches) {
      var mx = 0, my = 0, sx = 0, sy = 0, queued = false;
      var applySpot = function () {
        sx += (mx - sx) * 0.12;
        sy += (my - sy) * 0.12;
        spot.style.setProperty('--mx', sx.toFixed(1) + 'px');
        spot.style.setProperty('--my', sy.toFixed(1) + 'px');
        queued = false;
      };
      heroSection.addEventListener('pointermove', function (event) {
        var rect = heroSection.getBoundingClientRect();
        mx = event.clientX - rect.left;
        my = event.clientY - rect.top;
        if (!queued) {
          queued = true;
          window.requestAnimationFrame(applySpot);
        }
      }, { passive: true });
    }
  }

  /* ---------- Certificate lightbox ---------- */
  var dialog = document.getElementById('lightbox');
  var certCards = Array.prototype.slice.call(document.querySelectorAll('.cert-card'));
  if (dialog && certCards.length) {
    var lightboxImg = document.getElementById('lightbox-img');
    var lightboxCaption = document.getElementById('lightbox-caption');
    var lightboxCount = document.getElementById('lightbox-count');
    var prevBtn = document.getElementById('lightbox-prev');
    var nextBtn = document.getElementById('lightbox-next');
    var closeBtn = document.getElementById('lightbox-close');
    var current = 0;

    function show(index) {
      current = (index + certCards.length) % certCards.length;
      var card = certCards[current];
      var title = card.getAttribute('data-title') || '';
      lightboxImg.src = card.getAttribute('data-full');
      lightboxImg.alt = 'Certificate: ' + title;
      lightboxCaption.textContent = title;
      lightboxCount.textContent = (current + 1) + ' / ' + certCards.length;
    }

    function openLightbox(index) {
      show(index);
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      document.body.classList.add('no-scroll');
    }

    function closeLightbox() {
      if (typeof dialog.close === 'function' && dialog.open) dialog.close();
      else dialog.removeAttribute('open');
      document.body.classList.remove('no-scroll');
    }

    certCards.forEach(function (card, index) {
      card.addEventListener('click', function () { openLightbox(index); });
    });

    if (prevBtn) prevBtn.addEventListener('click', function () { show(current - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { show(current + 1); });
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);

    dialog.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        show(current + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        show(current - 1);
      }
    });

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeLightbox();
    });

    dialog.addEventListener('close', function () {
      document.body.classList.remove('no-scroll');
    });

    dialog.addEventListener('cancel', function () {
      document.body.classList.remove('no-scroll');
    });
  }
})();
