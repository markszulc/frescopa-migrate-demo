/**
 * media-split — a framed photograph beside a copy column: eyebrow, heading, text, an optional
 * labelled pick list (chips) and a foot with the CTA and a short meta line.
 * Contract: design/components/media-split.json
 *
 * Template-slotted, one row per split: the cell holding a picture (and no heading) → media,
 * the other cell → body. Cell order is the visual order (author the picture second to put it
 * on the right). In the body: text before the heading → eyebrow, the heading → title, the text
 * after it → text, the text right before a list → picks label, the list → chips, a button
 * paragraph and everything after it → foot (a plain paragraph there is the meta line).
 * @variants block: rooms (café: the section head — default content before the block — is
 *   reabsorbed as the block head (EW8); a paragraph that is only a link → text-link CTA slot),
 *   flagship (café: one card — a cell without heading or picture is the media placeholder:
 *   its first line → placeholder caption, the last → badge; text after the chips → meta row)
 */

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

function slot(className, nodes) {
  const w = document.createElement('div');
  w.className = className;
  w.append(...nodes);
  return w;
}

const isHeading = (el) => /^H[1-6]$/.test(el.tagName);
const isList = (el) => el.tagName === 'UL' || el.tagName === 'OL';
const buttonOf = (el) => el.querySelector('a.button, strong > a, em > a');

function buildBody(cell) {
  const nodes = [...cell.children];
  const title = nodes.find(isHeading);
  const at = title ? nodes.indexOf(title) : -1;
  const eyebrow = at > 0 ? nodes.slice(0, at) : [];
  const rest = nodes.slice(at + 1);

  const firstButton = rest.findIndex((el) => el.tagName === 'P' && buttonOf(el));
  const before = firstButton >= 0 ? rest.slice(0, firstButton) : rest;
  const foot = firstButton >= 0 ? rest.slice(firstButton) : [];
  const listAt = before.findIndex(isList);

  let text = before;
  const picks = [];
  if (listAt >= 0) {
    text = before.slice(0, listAt);
    // the text paragraph right before the list labels it (never the only text paragraph)
    const label = text.length > 1 && text[text.length - 1].tagName === 'P' ? text.pop() : null;
    if (label) picks.push(slot('media-split-label', [label]));
    picks.push(slot('media-split-chips', before.slice(listAt, listAt + 1)));
    const after = before.slice(listAt + 1);
    if (after.length) picks.push(...after);
  }

  foot.forEach((el) => {
    const link = buttonOf(el);
    if (link) splitArrow(link);
  });

  const slots = [];
  if (eyebrow.length) slots.push(slot('media-split-eyebrow', eyebrow));
  if (title) slots.push(slot('media-split-title', [title]));
  if (text.length) slots.push(slot('media-split-text', text));
  if (picks.length) slots.push(slot('media-split-picks', picks));
  if (foot.length) slots.push(slot('media-split-foot', foot));
  return slot('media-split-body', slots);
}

// the source's empty-image placeholder (canon img-slot): tint, picture icon, caption, ring
const SLOT_ICON = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor"'
  + ' stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3"'
  + ' width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>'
  + '<path d="m21 15-5-5L5 21"/></svg>';

// flagship: a cell with neither picture nor heading → placeholder (first line = caption) + badge
function buildPlaceholder(cell) {
  const lines = [...cell.children];
  const badge = lines.length ? lines.pop() : null;
  const empty = slot('media-split-slot-empty', []);
  empty.innerHTML = SLOT_ICON;
  empty.firstElementChild.setAttribute('aria-hidden', 'true');
  if (lines.length) empty.append(slot('media-split-slot-caption', lines));
  const frame = slot('media-split-slot', [empty, slot('media-split-slot-ring', [])]);
  const parts = [frame];
  if (badge) parts.push(slot('media-split-badge', [badge]));
  return slot('media-split-media', parts);
}

// rooms: the section head authored as default content before the block (EW8 — moved)
function buildHead(block) {
  const wrapper = block.parentElement;
  const prev = wrapper ? wrapper.previousElementSibling : null;
  if (!prev || !prev.classList.contains('default-content-wrapper')) return null;
  const nodes = [...prev.children];
  prev.remove();
  nodes.forEach((el) => el.classList.remove('reveal', 'is-in'));
  const heading = nodes.find(isHeading);
  const at = nodes.indexOf(heading);
  const head = slot('media-split-head', []);
  nodes.forEach((el, i) => {
    if (el === heading) head.append(slot('media-split-heading', [el]));
    else if (heading && i < at) head.append(slot('media-split-eyebrow', [el]));
    else head.append(slot('media-split-intro', [el]));
  });
  return head;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .media-split-grid')) return;
  const flagship = block.classList.contains('flagship');
  const rooms = block.classList.contains('rooms');
  const grids = [];
  [...block.children].forEach((row) => {
    const parts = [...row.children].map((cell) => {
      if (flagship && !cell.querySelector('picture, img, h1, h2, h3, h4, h5, h6')) {
        return buildPlaceholder(cell);
      }
      const media = cell.querySelector('picture, img') && !cell.querySelector('h1, h2, h3, h4, h5, h6');
      if (media) {
        const pics = [...cell.querySelectorAll('picture')];
        const nodes = pics.length ? pics : [...cell.querySelectorAll('img')];
        return slot('media-split-media', nodes);
      }
      return buildBody(cell);
    });
    const grid = slot('media-split-grid', parts);
    grids.push(grid);
  });
  if (rooms) {
    // a paragraph that is only a link (not a button) is the room's text-link CTA
    grids.forEach((grid) => {
      const body = grid.querySelector('.media-split-body');
      const text = body ? body.querySelector('.media-split-text') : null;
      if (!text) return;
      [...text.children].forEach((el) => {
        const a = el.querySelector('a');
        if (!a || a.classList.contains('button') || el.textContent.trim() !== a.textContent.trim()) {
          return;
        }
        splitArrow(a);
        body.append(slot('media-split-link', [el]));
      });
      if (!text.children.length) text.remove();
    });
  }
  if (flagship) {
    // the lines authored after the chips list → the meta row (address, hours)
    grids.forEach((grid) => grid.querySelectorAll('.media-split-picks').forEach((picks) => {
      const meta = [...picks.children].filter((el) => !el.matches('.media-split-chips, .media-split-label'));
      if (meta.length) picks.after(slot('media-split-meta', meta));
    }));
  }
  const head = rooms ? buildHead(block) : null;
  block.replaceChildren(...(head ? [head, ...grids] : grids));
}
