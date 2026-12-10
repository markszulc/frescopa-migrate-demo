/**
 * header — the Fréscopa site header (fixed bar: brand, primary nav, utility icons, drawer).
 * Contract: design/components/header.json
 *
 * Reads the /nav document (or the page's `nav` metadata path): section 1 = brand link
 * (two logo icons + its accessible name), section 2 = the primary nav list, section 3 =
 * the utility list (icon + label per item). Authored nodes are moved, never rebuilt.
 *
 * Page metadata `Header Style` selects the variant (stardust/runtime-contract.json):
 *   overlay (default) — transparent over a photo hero, solid once scrolled past 12px,
 *                       tucked away while scrolling down past 480px (home)
 *   solid             — always solid (inner pages)
 *   scroll            — transparent at the top, solid past 12px, never tucked away (café)
 *   ds                — design-system header: as overlay, but never tucked away (landing)
 */
import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

const DESKTOP = window.matchMedia('(width > 900px)');
const VARIANTS = ['overlay', 'solid', 'scroll', 'ds'];
// the logo's text alternative (the source's <img alt>)
const BRAND_ALT = 'Fréscopa';

// draw a code-hosted icon inline (stroke/fill in currentColor follow the chrome's colour);
// the decorated <img> stays as the fallback when the fetch fails
async function inlineIcon(span) {
  const img = span.querySelector('img');
  if (!img || span.querySelector('svg')) return;
  try {
    const resp = await fetch(img.src);
    if (!resp.ok) return;
    const doc = new DOMParser().parseFromString(await resp.text(), 'image/svg+xml');
    const svg = doc.querySelector('svg');
    if (!svg) return;
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    img.replaceWith(document.importNode(svg, true));
  } catch (e) {
    // keep the <img>
  }
}

function sectionOf(fragment, index) {
  const sections = fragment ? [...fragment.querySelectorAll(':scope > .section')] : [];
  const section = sections[index];
  return section ? section.querySelector('.default-content-wrapper') || section : null;
}

// Move an element's loose text into a visually hidden span (keeps the accessible name).
function hideLabel(el) {
  const texts = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
  if (!texts.length) return;
  const sr = document.createElement('span');
  sr.className = 'sr-only';
  sr.append(...texts);
  el.append(sr);
}

function buildBrand(source) {
  const link = source ? source.querySelector('a') : null;
  const brand = document.createElement('a');
  brand.className = 'header-brand';
  brand.href = link ? link.href : '/';
  const icons = source ? [...source.querySelectorAll('.icon')] : [];
  icons.forEach((icon, i) => {
    icon.classList.add('header-logo', i === 0 ? 'header-logo-light' : 'header-logo-dark');
    const img = icon.querySelector('img');
    if (img && i === 0) img.alt = BRAND_ALT;
    if (i > 0) icon.setAttribute('aria-hidden', 'true');
    brand.append(icon);
  });
  if (link) {
    hideLabel(link);
    const sr = link.querySelector('.sr-only');
    if (sr) brand.append(sr);
  }
  return brand;
}

function buildNav(source) {
  const nav = document.createElement('nav');
  nav.className = 'nav';
  nav.id = 'primary-nav';
  nav.setAttribute('aria-label', 'Primary');
  const list = source ? source.querySelector('ul') : null;
  if (!list) return nav;
  // the delivered shape wraps a list item's link in a <p> (#98): unwrap it
  list.querySelectorAll(':scope > li > p').forEach((p) => p.replaceWith(...p.childNodes));
  const here = window.location.pathname.replace(/\/$/, '');
  list.querySelectorAll('a').forEach((a) => {
    const path = new URL(a.href, window.location).pathname.replace(/\/$/, '');
    if (path && path === here) {
      a.classList.add('is-active');
      a.setAttribute('aria-current', 'page');
    }
  });
  nav.append(list);
  return nav;
}

function buildUtils(source) {
  const utils = document.createElement('div');
  utils.className = 'header-utils';
  const items = source ? [...source.querySelectorAll('li')] : [];
  items.forEach((li) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'iconbtn';
    const icon = li.querySelector('.icon');
    if (icon) {
      inlineIcon(icon);
      btn.append(icon);
    }
    hideLabel(li);
    const sr = li.querySelector('.sr-only');
    if (sr) btn.append(sr);
    utils.append(btn);
  });
  return utils;
}

function initDrawer(block, nav, toggle) {
  const set = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.documentElement.classList.toggle('nav-open', open);
  };
  toggle.addEventListener('click', () => set(!nav.classList.contains('is-open')));
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) set(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      set(false);
      toggle.focus();
    }
  });
  DESKTOP.addEventListener('change', () => set(false));
}

function initScroll(block, variant) {
  if (variant === 'solid') return;
  const hides = variant === 'overlay' || variant === 'ds';
  let last = 0;
  let ticking = false;
  const update = () => {
    const y = window.scrollY;
    block.classList.toggle('is-scrolled', y > 12);
    if (hides) {
      if (y > 480 && y > last + 4) block.classList.add('is-hidden');
      else if (y < last - 4 || y < 480) block.classList.remove('is-hidden');
    }
    last = y;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
  update();
}

/**
 * loads and decorates the header
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const navMeta = getMetadata('nav');
  const navPath = navMeta ? new URL(navMeta, window.location).pathname : '/nav';
  const fragment = await loadFragment(navPath);

  const style = getMetadata('header-style').trim().toLowerCase();
  const variant = VARIANTS.includes(style) ? style : 'overlay';

  const inner = document.createElement('div');
  inner.className = 'header-inner';
  const nav = buildNav(sectionOf(fragment, 1));
  const utils = buildUtils(sectionOf(fragment, 2));
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'nav-toggle';
  toggle.setAttribute('aria-label', 'Menu');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'primary-nav');
  toggle.append(document.createElement('span'), document.createElement('span'));
  utils.append(toggle);
  inner.append(buildBrand(sectionOf(fragment, 0)), nav, utils);

  block.replaceChildren(inner);
  block.dataset.header = variant;
  if (variant !== 'overlay') block.classList.add('solid');
  if (variant === 'ds') block.classList.add('ds');
  if (variant === 'solid') block.classList.add('is-scrolled');

  initDrawer(block, nav, toggle);
  initScroll(block, variant);
}
