/* Fréscopa replica — shared behaviour (chrome, art-directed hero, signup). */
(function () {
  'use strict';

  /* Art-directed hero: aligns the copy to the product in the photo
     (per-image metadata on the <img>, mapped through object-fit: cover). */
  var HERO_MOBILE = 760;
  var HERO_GAP = 28;
  var HERO_MIN = 280;
  var HERO_MAX = 560;

  function focal(str) {
    var p = (str || '50% 50%').trim().split(/\s+/);
    var f = function (v) { return v.indexOf('%') > -1 ? parseFloat(v) / 100 : parseFloat(v); };
    return { x: f(p[0]), y: f(p[1] != null ? p[1] : p[0]) };
  }

  function coverPoint(iw, ih, cw, ch, fx, fy, nx, ny) {
    var scale = Math.max(cw / iw, ch / ih);
    var dw = iw * scale;
    var dh = ih * scale;
    return { x: (cw - dw) * fx + nx * dw, y: (ch - dh) * fy + ny * dh };
  }

  function artDirect(hero) {
    var img = hero.querySelector('img[data-hero-product-top], img[data-hero-product-left]');
    if (!img) return;
    var rect = hero.getBoundingClientRect();
    if (rect.width < HERO_MOBILE) {
      hero.style.removeProperty('--hero-copy-top');
      hero.style.removeProperty('--hero-copy-max');
      return;
    }
    var f = focal(img.dataset.heroFocal);
    img.style.objectPosition = (f.x * 100) + '% ' + (f.y * 100) + '%';
    var iw = img.naturalWidth || parseFloat(img.getAttribute('width')) || 1;
    var ih = img.naturalHeight || parseFloat(img.getAttribute('height')) || 1;
    var top = parseFloat(img.dataset.heroProductTop);
    if (!Number.isNaN(top)) {
      var y = coverPoint(iw, ih, rect.width, rect.height, f.x, f.y, 0, top).y;
      hero.style.setProperty('--hero-copy-top', Math.max(0, Math.round(y)) + 'px');
    }
    var left = parseFloat(img.dataset.heroProductLeft);
    if (!Number.isNaN(left)) {
      var x = coverPoint(iw, ih, rect.width, rect.height, f.x, f.y, left, 0).x;
      var inner = hero.querySelector('.hero__inner') || hero;
      var box = inner.getBoundingClientRect();
      var padL = parseFloat(getComputedStyle(inner).paddingLeft) || 0;
      var col = Math.max(HERO_MIN, Math.min(HERO_MAX, x - (box.left + padL) - HERO_GAP));
      hero.style.setProperty('--hero-copy-max', Math.round(col) + 'px');
    }
  }

  function initHero() {
    var heroes = document.querySelectorAll('[data-hero-art]');
    if (!heroes.length) return;
    var run = function () { heroes.forEach(artDirect); };
    heroes.forEach(function (h) {
      var img = h.querySelector('img');
      if (img && !img.complete) img.addEventListener('load', run, { once: true });
    });
    run();
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(run, 120); }, { passive: true });
  }

  /* Header: solid once scrolled, tucked away while scrolling down past the fold. */
  function initHeader() {
    var header = document.querySelector('[data-header]');
    if (!header || header.getAttribute('data-header') === 'solid') return;
    var last = 0;
    var ticking = false;
    function update() {
      var y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 12);
      if (y > 480 && y > last + 4) header.classList.add('is-hidden');
      else if (y < last - 4 || y < 480) header.classList.remove('is-hidden');
      last = y;
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  /* Mobile navigation drawer. */
  function initNav() {
    var toggle = document.querySelector('[data-nav-toggle]');
    var nav = document.querySelector('[data-nav]');
    if (!toggle || !nav) return;
    function set(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.documentElement.classList.toggle('nav-open', open);
    }
    toggle.addEventListener('click', function () { set(!nav.classList.contains('is-open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  }

  /* Subtle parallax on photo bands (transform only; off for reduced motion and touch). */
  function initParallax() {
    var items = document.querySelectorAll('[data-parallax]');
    if (!items.length || matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(hover: none)').matches) return;
    var ticking = false;
    function update() {
      var vh = window.innerHeight;
      items.forEach(function (item) {
        var rect = item.getBoundingClientRect();
        var progress = (rect.top + rect.height / 2 - vh / 2) / vh;
        var amount = parseFloat(item.dataset.parallax) || 24;
        item.style.transform = 'translate3d(0,' + (-progress * amount).toFixed(1) + 'px,0)';
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Starts a 3 s demo cycle once the element is on screen; any click stops it. */
  function autocycle(el, controls, step) {
    if (!el.hasAttribute('data-autocycle') || reduceMotion) return;
    var timer = null;
    function schedule() { timer = setTimeout(function () { step(); schedule(); }, 3000); }
    controls.forEach(function (c) { c.addEventListener('click', function () { clearTimeout(timer); timer = null; }); });
    var r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) { schedule(); return; }
    var io = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { schedule(); io.disconnect(); }
    }, { threshold: 0 });
    io.observe(el);
  }

  /* Scroll reveal: adds is-in once an element enters the viewport. */
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || reduceMotion) {
      els.forEach(function (e) { e.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('is-in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* Mood calendar: a day picks the brew suggestion shown under it. */
  function initCalendar() {
    document.querySelectorAll('[data-calendar]').forEach(function (cal) {
      var days = Array.prototype.slice.call(cal.querySelectorAll('[data-day]'));
      if (!days.length) return;
      var out = cal.querySelector('[data-brew]') || cal;
      var fields = ['brewTag', 'brewTitle', 'brewNote'];
      function activate(day) {
        days.forEach(function (d) {
          d.classList.toggle('is-active', d === day);
          d.setAttribute('aria-pressed', d === day ? 'true' : 'false');
        });
        fields.forEach(function (k) {
          var target = out.querySelector('[data-' + k.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }) + ']');
          if (target && day.dataset[k]) target.textContent = day.dataset[k];
        });
      }
      days.forEach(function (d) { d.addEventListener('click', function () { activate(d); }); });
      var initial = cal.querySelector('[data-day].is-active') || days[0];
      var idx = Math.max(0, days.indexOf(initial));
      activate(initial);
      autocycle(cal, days, function () { idx = (idx + 1) % days.length; activate(days[idx]); });
    });
  }

  /* Flavour DNA radar: morphs between taste profiles. */
  var DNA = {
    weekday: { title: 'The weekday cup', note: 'Brisk and a little bolder. Enough to meet the day, never so much it rushes you.', values: [0.92, 0.62, 0.34, 0.5, 0.66, 0.82] },
    sunday: { title: 'The slow Sunday', note: 'Softer and rounder, made for lingering. It knows there is nowhere you need to be.', values: [0.58, 0.8, 0.6, 0.88, 0.84, 0.62] },
    evening: { title: 'The after-dinner cup', note: 'Gentle and sweet, half the strength. A quiet close to the evening, not a second start.', values: [0.34, 0.7, 0.78, 0.74, 0.9, 0.5] },
  };
  var DNA_ORDER = ['weekday', 'sunday', 'evening'];
  var CX = 210;
  var CY = 206;
  var R = 138;

  function dnaPoint(i, v) {
    var a = -Math.PI / 2 + (i / 6) * Math.PI * 2;
    return [CX + Math.cos(a) * R * v, CY + Math.sin(a) * R * v];
  }

  function initDna() {
    document.querySelectorAll('[data-flavor-dna]').forEach(function (box) {
      var area = box.querySelector('.dna-area');
      var dots = box.querySelectorAll('.dna-dots circle');
      var title = box.querySelector('[data-flavor-title]');
      var note = box.querySelector('[data-flavor-note]');
      var buttons = Array.prototype.slice.call(box.querySelectorAll('[data-profile]'));
      if (!area) return;
      var key = box.dataset.default || 'weekday';
      var current = DNA[key].values.slice();
      function draw(vals) {
        var d = '';
        vals.forEach(function (v, i) {
          var p = dnaPoint(i, v);
          d += (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2) + ' ';
          if (dots[i]) { dots[i].setAttribute('cx', p[0].toFixed(2)); dots[i].setAttribute('cy', p[1].toFixed(2)); }
        });
        area.setAttribute('d', d + 'Z');
      }
      function animate(from, to, dur) {
        if (reduceMotion) { draw(to); return; }
        var start = performance.now();
        requestAnimationFrame(function frame(now) {
          var t = Math.min(1, (now - start) / dur);
          var e = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
          draw(to.map(function (v, i) { return from[i] + (v - from[i]) * e; }));
          if (t < 1) requestAnimationFrame(frame);
        });
      }
      function go(k) {
        key = k;
        buttons.forEach(function (b) {
          var on = b.dataset.profile === k;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        if (title) title.textContent = DNA[k].title;
        if (note) note.textContent = DNA[k].note;
        animate(current.slice(), DNA[k].values, 820);
        current = DNA[k].values.slice();
      }
      buttons.forEach(function (b) { b.addEventListener('click', function () { go(b.dataset.profile); }); });
      if (!reduceMotion) {
        draw([0, 0, 0, 0, 0, 0]);
        var seen = new IntersectionObserver(function (entries) {
          if (entries[0].isIntersecting) { animate([0, 0, 0, 0, 0, 0], DNA[key].values, 1100); seen.disconnect(); }
        }, { threshold: 0.35 });
        seen.observe(box);
      }
      var idx = Math.max(0, DNA_ORDER.indexOf(key));
      autocycle(box, buttons, function () { idx = (idx + 1) % DNA_ORDER.length; go(DNA_ORDER[idx]); });
    });
  }

  /* Newsletter signup: no backend is connected yet (owner decision D-1). */
  function initSignup() {
    document.querySelectorAll('[data-signup]').forEach(function (form) {
      form.addEventListener('submit', function (e) { e.preventDefault(); });
    });
  }

  /* Chip filter: one active pill; items whose data-cat differs are hidden ("all" shows every item). */
  function initChipFilter() {
    document.querySelectorAll('[data-chip-filter]').forEach(function (bar) {
      var target = document.querySelector(bar.getAttribute('data-chip-filter'));
      if (!target) return;
      var chips = bar.querySelectorAll('[data-filter]');
      chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          var f = chip.getAttribute('data-filter');
          chips.forEach(function (c) { c.classList.toggle('is-active', c === chip); });
          target.querySelectorAll('[data-cat]').forEach(function (item) {
            item.hidden = !(f === 'all' || item.getAttribute('data-cat') === f);
          });
        });
      });
    });
  }

  /* Image slot: the source's empty-image placeholder (tint, dashed ring, picture icon, caption), shadow-rendered. */
  function initImageSlots() {
    if (!window.customElements || customElements.get('img-slot')) return;
    var css = ':host{display:block;position:relative;font:13px/1.3 system-ui,-apple-system,sans-serif;color:rgba(0,0,0,.55)}' +
      '.frame{position:absolute;inset:0;overflow:hidden;background:rgba(0,0,0,.04)}' +
      '.empty{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;padding:12px;box-sizing:border-box}' +
      '.empty svg{opacity:.45}.cap{max-width:90%;font-weight:500;letter-spacing:.01em}' +
      '.ring{position:absolute;inset:0;pointer-events:none;border:1.5px dashed rgba(0,0,0,.25)}';
    var icon = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/></svg>';
    customElements.define('img-slot', class extends HTMLElement {
      connectedCallback() {
        if (this.shadowRoot) return;
        var root = this.attachShadow({ mode: 'open' });
        root.innerHTML = '<style>' + css + '</style><div class="frame"><div class="empty">' + icon + '<div class="cap"></div></div><div class="ring"></div></div>';
        root.querySelector('.cap').textContent = this.getAttribute('placeholder') || '';
      }
    });
  }

  /* A link inside a card that is itself a link (HTML cannot nest <a> in markup; the DOM can, as the source renders it). */
  function initNestedLinks() {
    document.querySelectorAll('span[data-href]').forEach(function (span) {
      var a = document.createElement('a');
      a.className = span.className;
      a.href = span.getAttribute('data-href');
      while (span.firstChild) a.appendChild(span.firstChild);
      span.replaceWith(a);
    });
  }

  function init() {
    initReveal();
    initHero();
    initHeader();
    initNav();
    initParallax();
    initCalendar();
    initDna();
    initSignup();
    initChipFilter();
    initImageSlots();
    initNestedLinks();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
