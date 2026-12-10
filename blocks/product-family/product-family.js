/**
 * product-family — one family band of the machines catalog: a two-column head (eyebrow,
 * title, lede | "how they differ" note) over the family's machines.
 * Contract: design/components/product-family.json
 *
 * Reconstructive: rows are classified by content, never by position. A row holding an h1/h2
 * is the head (the cell with the heading → intro: text before it = eyebrow, text after it =
 * lede; any other cell → note: first line = label, the rest = note text). A row with neither
 * heading nor picture is a family label ("Also in this family"): the machines after it are
 * compact rows. Every other row is a machine: picture → media, text before the heading
 * (last = category, earlier = photo badge), heading → name, list → points, a price-like line
 * → price, a line with a link → action, any other line → blurb. A machine with points is the
 * flagship feature; the remaining machines are one solo card when alone, else a card grid.
 * A machine without a picture shows the source's empty-image placeholder. The band's section
 * carries section-metadata `Cat | <label>` for chip-filter; visible bands are striped paper /
 * paper-2 and re-striped whenever a filter hides one.
 */

const PRICE = /^[£$€]\s?\d/;

const isHeading = (el) => /^H[1-6]$/.test(el.tagName);
const isMedia = (el) => el.matches('picture, img')
  || (el.querySelector('picture, img') && !el.textContent.trim());

function div(className, nodes = []) {
  const el = document.createElement('div');
  el.className = className;
  el.append(...nodes);
  return el;
}

// every authored element of a cell, a wrapper <p> around a media-led cell expanded
function cellNodes(cell) {
  let kids = [...cell.children];
  if (kids.length === 1 && kids[0].tagName === 'P' && kids[0].querySelector('picture, img')
    && kids[0].children.length > 1) {
    kids = [...kids[0].children];
  }
  return kids;
}

const rowNodes = (row) => [...row.children].flatMap(cellNodes);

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
  // the label before the arrow is its own inline run (the source's a > span)
  const label = document.createElement('span');
  label.className = 'product-family-action-label';
  span.before(label);
  label.append(...[...el.childNodes].filter((n) => n !== span && n !== label));
}

// a point's text is one inline run in a flex item after the drawn arrow (the source's
// li > span > span); the authored nodes are moved, never rewritten
function pointText(li) {
  if (li.querySelector(':scope > .product-family-point-text')) return;
  const run = document.createElement('span');
  run.className = 'product-family-point-run';
  run.append(...li.childNodes);
  const item = document.createElement('span');
  item.className = 'product-family-point-text';
  item.append(run);
  li.append(item);
}

// the source's empty-image placeholder: tint, picture icon, caption (a presentational clone of
// the machine name, aria-hidden — EW4) and a dashed ring
const SLOT_ICON = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor"'
  + ' stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3"'
  + ' width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>'
  + '<path d="m21 15-5-5L5 21"/></svg>';

function emptySlot(heading) {
  const slot = div('product-family-slot');
  slot.setAttribute('aria-hidden', 'true');
  const empty = div('product-family-slot-empty');
  empty.innerHTML = SLOT_ICON;
  if (heading) {
    const caption = document.createElement('span');
    caption.className = 'product-family-slot-caption';
    caption.append(...[...heading.childNodes].map((n) => n.cloneNode(true)));
    empty.append(caption);
  }
  slot.append(empty, div('product-family-slot-ring'));
  return slot;
}

function buildHead(row) {
  const cells = [...row.children];
  const at = cells.findIndex((cell) => cellNodes(cell).some(isHeading));
  const intro = div('product-family-intro');
  const note = div('product-family-note');
  cells.forEach((cell, c) => {
    const nodes = cellNodes(cell);
    if (c !== at) {
      nodes.forEach((el, i) => {
        if (i === 0 && nodes.length > 1) note.append(div('product-family-note-label', [el]));
        else note.append(div('product-family-note-text', [el]));
      });
      return;
    }
    const heading = nodes.find(isHeading);
    const h = nodes.indexOf(heading);
    nodes.forEach((el, i) => {
      if (el === heading) intro.append(div('product-family-title', [el]));
      else if (i < h) intro.append(div('product-family-eyebrow', [el]));
      else intro.append(div('product-family-lede', [el]));
    });
  });
  const head = div('product-family-head', [intro]);
  if (note.children.length) head.append(note);
  return head;
}

function buildMachine(nodes, kind) {
  const card = document.createElement('article');
  card.className = `product-family-machine product-family-${kind}`;
  const media = div('product-family-media');
  const body = div('product-family-body');
  const text = div('product-family-text');
  const foot = div('product-family-foot');
  const heading = nodes.find(isHeading);
  const at = heading ? nodes.indexOf(heading) : -1;
  const lead = at > 0 ? nodes.slice(0, at).filter((el) => !isMedia(el)) : [];
  const cat = lead.length ? lead[lead.length - 1] : null;
  let blurb = null;
  nodes.forEach((el) => {
    if (isMedia(el)) media.prepend(el);
    else if (el === cat) text.append(div('product-family-cat', [el]));
    else if (lead.includes(el)) media.append(div('product-family-badge', [el]));
    else if (el === heading) text.append(div('product-family-name', [el]));
    else if (el.matches('ul, ol')) {
      el.querySelectorAll(':scope > li').forEach((li) => {
        if (li.querySelector(':scope > .product-family-point-arrow')) return;
        pointText(li);
        const arrow = document.createElement('span');
        arrow.className = 'product-family-point-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '→';
        li.prepend(arrow);
      });
      text.append(div('product-family-points', [el]));
    } else if (PRICE.test(el.textContent.trim())) foot.prepend(div('product-family-price', [el]));
    else if (el.querySelector('a')) {
      splitArrow(el);
      foot.append(div('product-family-action', [el]));
    } else if (!blurb) {
      blurb = div('product-family-blurb', [el]);
      text.append(blurb);
    } else text.append(div('product-family-blurb', [el]));
  });
  if (!media.querySelector('picture, img')) media.prepend(emptySlot(heading));
  body.append(text);
  if (foot.children.length) body.append(foot);
  card.append(media, body);
  return card;
}

// the visible bands alternate paper / paper-2 from the first one, re-indexed per filter
function restripe(main) {
  let i = 0;
  main.querySelectorAll(':scope > .section').forEach((section) => {
    if (!section.querySelector('.product-family')) return;
    if (section.hidden) return;
    section.classList.toggle('product-family-alt', i % 2 === 1);
    i += 1;
  });
}

function watchStripes(block) {
  const main = block.closest('main');
  if (!main) return;
  restripe(main);
  if (main.dataset.productFamilyStripes) return;
  main.dataset.productFamilyStripes = 'on';
  new MutationObserver(() => restripe(main))
    .observe(main, { attributes: true, attributeFilter: ['hidden'], subtree: true });
}

export default function decorate(block) {
  if (block.querySelector(':scope > .product-family-head, :scope > .product-family-grid')) {
    watchStripes(block);
    return;
  }
  const rows = [...block.children];
  let head = null;
  const items = []; // { type: 'label' | 'machine', nodes, row: bool }
  let inFamily = false;
  rows.forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    const heading = nodes.find(isHeading);
    if (!head && heading && /^H[12]$/.test(heading.tagName)) {
      head = buildHead(row);
    } else if (!heading && !nodes.some(isMedia)) {
      inFamily = true;
      items.push({ type: 'label', nodes });
    } else {
      items.push({ type: 'machine', nodes, row: inFamily });
    }
  });

  const out = head ? [head] : [];
  const grid = div('product-family-grid');
  const loose = items.filter((it) => it.type === 'machine' && !it.row
    && !it.nodes.some((el) => el.matches('ul, ol')));
  let family = null;
  items.forEach((it) => {
    if (it.type === 'label') {
      family = div('product-family-family', [div('product-family-label', it.nodes)]);
      out.push(family);
      return;
    }
    if (it.row && family) {
      family.append(buildMachine(it.nodes, 'row'));
    } else if (it.nodes.some((el) => el.matches('ul, ol'))) {
      out.push(buildMachine(it.nodes, 'feature'));
    } else if (loose.length === 1) {
      out.push(buildMachine(it.nodes, 'solo'));
    } else {
      grid.append(buildMachine(it.nodes, 'card'));
    }
  });
  // the grid closes every band (empty when the family has no card grid), as on the source
  out.push(grid);
  block.replaceChildren(...out);
  watchStripes(block);
}
