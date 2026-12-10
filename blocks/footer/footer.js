/**
 * footer — the Fréscopa site footer (brand + signup, link columns, social + legal line).
 * Contract: design/components/footer.json
 *
 * Reads the /footer document (or the page's `footer` metadata path): section 1 = brand
 * (logo icon, tagline, signup label, `code` placeholder, `strong` submit label), section 2 =
 * link columns (h3 + list each), section 3 = social list (icon + label) and the legal line.
 * Page metadata `Footer Style: ds` selects the design-system variant (inner pages).
 * The signup has no backend yet (owner decision D-1): submit is held on the page.
 */
import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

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

// presentation refinement: the year in the legal line becomes its own span (the source's
// span[data-year]); the text node is split, never rewritten
function markYear(p) {
  const node = [...p.childNodes].find((n) => n.nodeType === 3 && /\b(19|20)\d{2}\b/.test(n.textContent));
  if (!node) return;
  const m = node.textContent.match(/\b(19|20)\d{2}\b/);
  const year = node.splitText(m.index);
  year.splitText(m[0].length);
  const span = document.createElement('span');
  span.dataset.year = '';
  year.replaceWith(span);
  span.append(year);
}

function sectionOf(fragment, index) {
  const sections = fragment ? [...fragment.querySelectorAll(':scope > .section')] : [];
  const section = sections[index];
  return section ? section.querySelector('.default-content-wrapper') || section : null;
}

function div(className) {
  const el = document.createElement('div');
  el.className = className;
  return el;
}

function buildSignup(label, placeholder, submit) {
  const form = document.createElement('form');
  form.className = 'signup';
  form.action = '#';
  const id = 'footer-email';
  const lab = document.createElement('label');
  lab.className = 'signup-label';
  lab.htmlFor = id;
  if (label) lab.append(...label.childNodes);
  const row = div('signup-row');
  const input = document.createElement('input');
  input.id = id;
  input.className = 'signup-input';
  input.type = 'email';
  input.autocomplete = 'email';
  input.name = 'email';
  if (placeholder) input.placeholder = placeholder.textContent.trim();
  const btn = document.createElement('button');
  btn.className = 'btn btn-cream';
  btn.type = 'submit';
  if (submit) btn.append(...submit.childNodes);
  row.append(input, btn);
  form.append(lab, row);
  form.addEventListener('submit', (e) => e.preventDefault());
  return form;
}

function buildBrand(source) {
  const brand = div('footer-brand');
  if (!source) return brand;
  const ps = [...source.querySelectorAll(':scope > p')];
  const logo = ps.find((p) => p.querySelector('.icon, picture, img'));
  const placeholder = ps.find((p) => p.querySelector('code'));
  const submit = ps.find((p) => p !== logo && p.querySelector('strong')
    && p.textContent.trim() === p.querySelector('strong').textContent.trim());
  const texts = ps.filter((p) => ![logo, placeholder, submit].includes(p));
  if (logo) {
    logo.className = 'footer-logo';
    const img = logo.querySelector('img');
    if (img) img.alt = BRAND_ALT;
    brand.append(logo);
  }
  const [tag, label, ...rest] = texts;
  if (tag) {
    tag.className = 'footer-tag';
    brand.append(tag);
  }
  if (label || submit) {
    brand.append(buildSignup(label, placeholder, submit && submit.querySelector('strong')));
  }
  if (label) label.remove();
  brand.append(...rest);
  return brand;
}

function buildCols(source) {
  const cols = document.createElement('nav');
  cols.className = 'footer-cols';
  cols.setAttribute('aria-label', 'Footer');
  if (!source) return cols;
  let col = null;
  [...source.children].forEach((el) => {
    if (/^H[1-6]$/.test(el.tagName) || !col) {
      col = div('footer-col');
      cols.append(col);
    }
    col.append(el);
  });
  cols.querySelectorAll('li > p').forEach((p) => p.replaceWith(...p.childNodes));
  return cols;
}

function buildLegal(source) {
  const legal = div('footer-legal');
  if (!source) return legal;
  const social = source.querySelector('ul');
  if (social) {
    social.className = 'footer-social';
    social.querySelectorAll('.icon').forEach(inlineIcon);
    social.querySelectorAll('a').forEach((a) => {
      const texts = [...a.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
      if (!texts.length) return;
      const sr = document.createElement('span');
      sr.className = 'sr-only';
      sr.append(...texts);
      a.append(sr);
    });
    legal.append(social);
  }
  source.querySelectorAll(':scope > p').forEach((p) => {
    p.className = 'footer-meta';
    markYear(p);
    legal.append(p);
  });
  return legal;
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const footerMeta = getMetadata('footer');
  const footerPath = footerMeta ? new URL(footerMeta, window.location).pathname : '/footer';
  const fragment = await loadFragment(footerPath);

  const inner = div('footer-inner');
  inner.append(buildBrand(sectionOf(fragment, 0)), buildCols(sectionOf(fragment, 1)));
  const legal = buildLegal(sectionOf(fragment, 2));

  block.replaceChildren(inner, legal);
  if (getMetadata('footer-style').trim().toLowerCase() === 'ds') block.classList.add('ds');
}
