/**
 * photo-hero — full-bleed photograph behind a scrim with eyebrow, headline, lede and CTAs.
 * Contract: design/components/photo-hero.json
 *
 * Template-slotted: authored nodes are MOVED into the prototype's slots by role
 * (picture → media, short text before the heading → eyebrow, heading → title, text after
 * it → lede, button paragraphs → actions, a plain link paragraph → scroll cue).
 * Text paragraphs authored AFTER the actions → foot (rating line, price line).
 * @variants block: band, story, quote, cafe (default: art-directed page hero)
 *   default — copy column aligned to the product in the photo, scroll cue, parallax 12
 *   band    — centred photo band with a cream CTA (home café band), parallax 14
 *   story   — still photo, copy at the bottom, rating + price foot (landing hero)
 *   quote   — still photo band with a pull quote and its attribution (landing)
 *   cafe    — still photo, side scrim, copy at the bottom, cream + ghost CTAs (café hero)
 */

// art direction of the default hero photo: focal point and the product's position in it
const ART = {
  focal: [0.5, 0.44],
  top: 0.2,
  left: 0.43,
};
const HERO_MOBILE = 760;
const HERO_GAP = 28;
const HERO_MIN = 280;
const HERO_MAX = 560;

// presentation refinement: the authored trailing arrow becomes its own inline box (the source's
// span.arrow) — the text node is split, never rewritten, so textContent stays identical (EW1)
function splitArrow(el) {
  const last = el ? el.lastChild : null;
  if (!last || last.nodeType !== 3 || !/\s?→\s*$/.test(last.textContent)) {
    if (last && last.nodeType === 1 && !last.classList.contains('arrow')) splitArrow(last);
    return;
  }
  const at = last.textContent.lastIndexOf('→');
  const tail = last.splitText(at);
  const span = document.createElement('span');
  span.className = 'arrow';
  span.setAttribute('aria-hidden', 'true');
  tail.replaceWith(span);
  span.append(tail);
}

function wrapNode(node, className) {
  const w = document.createElement('div');
  w.className = className;
  w.append(node);
  return w;
}

// every authored element of the block, wrapper <p> around a media-led cell expanded (#104)
function collectNodes(block) {
  const out = [];
  block.querySelectorAll(':scope > div > div').forEach((cell) => {
    let kids = [...cell.children];
    if (kids.length === 1 && kids[0].tagName === 'P' && kids[0].querySelector('picture, img')
      && kids[0].children.length > 1) {
      kids = [...kids[0].children];
    }
    out.push(...kids);
  });
  return out;
}

function reveal(els, step = 0.08) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  els.forEach((el, i) => {
    el.classList.add('reveal');
    if (i) el.style.setProperty('--reveal-delay', `${(i * step).toFixed(2)}s`);
  });
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
  els.forEach((el) => io.observe(el));
}

function coverPoint(iw, ih, cw, ch, nx, ny) {
  const scale = Math.max(cw / iw, ch / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  return {
    x: (cw - dw) * ART.focal[0] + nx * dw,
    y: (ch - dh) * ART.focal[1] + ny * dh,
  };
}

// align the copy column to the product in the photo (canon.js artDirect)
function artDirect(block, img, inner) {
  const rect = block.getBoundingClientRect();
  if (rect.width < HERO_MOBILE) {
    block.style.removeProperty('--hero-copy-top');
    block.style.removeProperty('--hero-copy-max');
    return;
  }
  img.style.objectPosition = `${ART.focal[0] * 100}% ${ART.focal[1] * 100}%`;
  const iw = img.naturalWidth || parseFloat(img.getAttribute('width')) || 1;
  const ih = img.naturalHeight || parseFloat(img.getAttribute('height')) || 1;
  const { y } = coverPoint(iw, ih, rect.width, rect.height, 0, ART.top);
  block.style.setProperty('--hero-copy-top', `${Math.max(0, Math.round(y))}px`);
  const { x } = coverPoint(iw, ih, rect.width, rect.height, ART.left, 0);
  const box = inner.getBoundingClientRect();
  const padL = parseFloat(getComputedStyle(inner).paddingLeft) || 0;
  const col = Math.max(HERO_MIN, Math.min(HERO_MAX, x - (box.left + padL) - HERO_GAP));
  block.style.setProperty('--hero-copy-max', `${Math.round(col)}px`);
}

// subtle parallax on the photo (transform only; off for reduced motion and touch)
function parallax(img, amount) {
  const off = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    || window.matchMedia('(hover: none)').matches;
  if (off) return;
  let ticking = false;
  const update = () => {
    const vh = window.innerHeight;
    const rect = img.getBoundingClientRect();
    const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
    img.style.transform = `translate3d(0,${(-progress * amount).toFixed(1)}px,0)`;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

const STAR = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">'
  + '<path d="M12 3l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6L3.3 9.4l6-.9z"/></svg>';

const SCROLL_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" '
  + 'stroke="currentColor" stroke-width="1.6" aria-hidden="true">'
  + '<path d="M12 5v14M6 13l6 6 6-6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export default function decorate(block) {
  const band = block.classList.contains('band');
  // story / quote / cafe: the source photo is still (no reveal, no parallax, no art direction)
  const still = ['story', 'quote', 'cafe'].some((v) => block.classList.contains(v));
  const nodes = collectNodes(block);
  if (!nodes.length) return;

  const isMedia = (el) => el.matches('picture, img') || (el.tagName === 'P'
    && el.querySelector('picture, img') && !el.textContent.trim());
  const media = nodes.find(isMedia);
  const heading = nodes.find((el) => /^H[1-6]$/.test(el.tagName));
  const headingAt = nodes.indexOf(heading);
  const eyebrow = [];
  const lede = [];
  const actions = [];
  const rest = [];
  const foot = [];
  let scrollCue = null;
  nodes.forEach((el, i) => {
    if (el === media || el === heading) return;
    const link = el.querySelector('a');
    if (link && link.classList.contains('button')) {
      splitArrow(link);
      actions.push(el);
    } else if (link && !band && !still && !scrollCue
      && el.textContent.trim() === link.textContent.trim()) {
      scrollCue = el;
    } else if (el.tagName === 'P' && actions.length) foot.push(el);
    else if (el.tagName === 'P' && heading && i < headingAt) eyebrow.push(el);
    else if (el.tagName === 'P') lede.push(el);
    else rest.push(el);
  });

  const mediaBox = document.createElement('div');
  mediaBox.className = 'photo-hero-media';
  if (media) mediaBox.append(media);
  const scrim = document.createElement('div');
  scrim.className = 'photo-hero-scrim';
  mediaBox.append(scrim);

  const inner = document.createElement('div');
  inner.className = 'photo-hero-inner';
  const slots = [];
  if (eyebrow.length) {
    const w = document.createElement('div');
    w.className = 'photo-hero-eyebrow';
    w.append(...eyebrow);
    slots.push(w);
  }
  if (heading) slots.push(wrapNode(heading, 'photo-hero-title'));
  // quote: no heading — the first text line is the pull quote, the rest its attribution
  if (!heading && block.classList.contains('quote') && lede.length) {
    slots.push(wrapNode(lede.shift(), 'photo-hero-pull'));
  }
  if (lede.length) {
    const w = document.createElement('div');
    w.className = 'photo-hero-lead';
    w.append(...lede);
    slots.push(w);
  }
  if (actions.length) {
    const w = document.createElement('div');
    w.className = 'photo-hero-actions';
    w.append(...actions);
    slots.push(w);
  }
  // foot: a line led by a score (e.g. 4.8) gets the decorative star row; others are notes
  foot.forEach((el) => {
    if (/^\d(?:[.,]\d)?\b/.test(el.textContent.trim())) {
      const w = wrapNode(el, 'photo-hero-rating');
      const stars = document.createElement('span');
      stars.className = 'photo-hero-stars';
      stars.setAttribute('aria-hidden', 'true');
      stars.innerHTML = STAR.repeat(5);
      w.prepend(stars);
      slots.push(w);
    } else slots.push(wrapNode(el, 'photo-hero-note'));
  });
  slots.push(...rest);
  inner.append(...slots);

  const parts = [mediaBox, inner];
  if (scrollCue) {
    const cue = wrapNode(scrollCue, 'photo-hero-scroll');
    cue.insertAdjacentHTML('beforeend', SCROLL_ICON);
    const a = scrollCue.querySelector('a');
    a.setAttribute('aria-label', 'Scroll to explore');
    parts.push(cue);
  }
  block.replaceChildren(...parts);

  const img = mediaBox.querySelector('img');
  if (still) {
    if (img && !block.classList.contains('quote')) {
      img.loading = 'eager';
      img.fetchPriority = 'high';
    }
    return;
  }
  if (band) {
    reveal([inner]);
  } else {
    reveal(slots);
  }
  if (!img) return;
  if (!band) {
    img.loading = 'eager';
    img.fetchPriority = 'high';
    const run = () => artDirect(block, img, inner);
    if (!img.complete) img.addEventListener('load', run, { once: true });
    run();
    // the section is hidden while it loads (no box yet): measure again once the hero has a
    // width, and on every resize (canon.js re-ran on window resize, debounced 120 ms)
    let t;
    let lastWidth = 0;
    const ro = new ResizeObserver((entries) => {
      const { width } = entries[0].contentRect;
      if (!width || width === lastWidth) return;
      const first = !lastWidth;
      lastWidth = width;
      clearTimeout(t);
      if (first) run();
      else t = setTimeout(run, 120);
    });
    ro.observe(block);
  }
  parallax(img, band ? 14 : 12);
}
