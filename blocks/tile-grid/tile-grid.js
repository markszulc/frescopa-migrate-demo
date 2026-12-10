/**
 * tile-grid — a section head over a grid of bordered tiles (feature cards, numbered steps,
 * reviews, buying options), with an optional closing note.
 * Contract: design/components/tile-grid.json
 *
 * Row 1 is the head: eyebrow (text before the heading), h2, lede; a second cell is the
 * head's aside (a score: the number, then its note). Every following row with a heading
 * or a quote is a tile; a trailing row of plain text is the note under the grid.
 * Tiles are reconstructive — classified by content, never by position: text before the
 * heading → kicker (step number / badge; a badged tile is the featured one), heading →
 * title, first text after it → text, further plain lines → price group, a button
 * paragraph → action, blockquote → quote, the line after it → attribution.
 * @variants block: steps, reviews, bundles (default: feature cards)
 */

const STAR = '<svg viewBox="0 0 24 24" width="SIZE" height="SIZE" aria-hidden="true">'
  + '<path d="M12 3l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6L3.3 9.4l6-.9z"/></svg>';

function div(className, nodes = []) {
  const el = document.createElement('div');
  el.className = className;
  el.append(...nodes);
  return el;
}

// decorative five-star row (the source's inline svg stars; no authored text)
function stars(size) {
  const span = document.createElement('span');
  span.className = 'tile-grid-stars';
  span.setAttribute('aria-hidden', 'true');
  span.innerHTML = STAR.replaceAll('SIZE', size).repeat(5);
  return span;
}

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

const isHeading = (el) => /^H[1-6]$/.test(el.tagName);
const nodesOf = (row) => [...row.children].flatMap((cell) => [...cell.children]);
const isAction = (el) => {
  const a = el.querySelector('a');
  return !!a && el.textContent.trim() === a.textContent.trim();
};

function buildHead(row, aside) {
  const nodes = [...row.children[0].children];
  const heading = nodes.find(isHeading);
  const at = nodes.indexOf(heading);
  const copy = div('tile-grid-copy');
  nodes.forEach((el, i) => {
    if (el === heading) copy.append(div('tile-grid-title', [el]));
    else if (heading && i < at) copy.append(div('tile-grid-eyebrow', [el]));
    else copy.append(div('tile-grid-lede', [el]));
  });
  const head = div('tile-grid-head', [copy]);
  const asideCell = row.children[1];
  if (asideCell && asideCell.children.length) {
    const box = div('tile-grid-aside');
    [...asideCell.children].forEach((el) => {
      if (/^\d+([.,]\d+)?$/.test(el.textContent.trim())) {
        box.append(div('tile-grid-score', [el]));
        if (aside) box.append(stars(18));
      } else box.append(div('tile-grid-aside-note', [el]));
    });
    head.append(box);
  }
  return head;
}

function buildTile(row, withStars) {
  const nodes = nodesOf(row);
  const tile = div('tile-grid-item');
  if (withStars) tile.append(stars(16));
  const heading = nodes.find(isHeading);
  const at = heading ? nodes.indexOf(heading) : -1;
  let text = false;
  let price = null;
  let quoted = false;
  nodes.forEach((el, i) => {
    if (el === heading) {
      tile.append(div('tile-grid-name', [el]));
    } else if (el.tagName === 'BLOCKQUOTE') {
      quoted = true;
      tile.append(div('tile-grid-quote', [el]));
    } else if (isAction(el)) {
      el.querySelectorAll('a').forEach(splitArrow);
      tile.append(div('tile-grid-action', [el]));
    } else if (heading && i < at) {
      tile.classList.add('is-featured');
      tile.append(div('tile-grid-kicker', [el]));
    } else if (quoted) {
      tile.append(div('tile-grid-cite', [el]));
    } else if (!text) {
      text = true;
      tile.append(div('tile-grid-text', [el]));
    } else {
      if (!price) {
        price = div('tile-grid-price');
        tile.append(price);
      }
      price.append(div(price.children.length ? 'tile-grid-was' : 'tile-grid-amount', [el]));
    }
  });
  return tile;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .tile-grid-items')) return;
  const reviews = block.classList.contains('reviews');
  const steps = block.classList.contains('steps');
  const rows = [...block.children];
  const headRow = rows.find((r) => r.querySelector('h1, h2'));
  const parts = [];
  if (headRow) parts.push(buildHead(headRow, reviews));
  const items = div('tile-grid-items');
  const notes = [];
  rows.filter((r) => r !== headRow).forEach((row) => {
    const tileLike = row.querySelector('h3, h4, h5, h6, blockquote');
    if (tileLike) items.append(buildTile(row, reviews));
    else notes.push(...nodesOf(row));
  });
  if (steps) {
    items.querySelectorAll('.tile-grid-kicker').forEach((k) => {
      k.closest('.tile-grid-item').classList.remove('is-featured');
      k.classList.add('tile-grid-num');
    });
  }
  parts.push(items);
  if (notes.length) parts.push(div('tile-grid-note', notes));
  block.replaceChildren(...parts);
}
