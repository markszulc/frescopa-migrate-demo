/**
 * card-grid — a grid of product cards under a two-column section head.
 * Contract: design/components/card-grid.json
 *
 * Reconstructive: one row per card. Each card is classified by content, never by
 * position: picture → media, short text before the card heading → category chip,
 * heading → title, first text after it → note, a price-like line (£ / $ / € + digits)
 * → price, any other line → the card's action. The section head (eyebrow, h2, intro)
 * is default content before the block and is reabsorbed into the head (EW8).
 * @variants block: feature (one wide editorial card: badge over the photo, category, title,
 *   excerpt, meta + link foot — blog), posts (editorial post cards: 3:2 photo, category, title,
 *   excerpt, meta — blog). Editorial cards keep the category in the body (the last text
 *   before the heading; an earlier one is the photo badge), lines after the note are meta,
 *   a line holding a link is the card link; the card itself is a link to its first authored
 *   link (EW6); a card without a picture shows the source's empty-image placeholder; no
 *   reveal. Every card carries data-cat (its category) for chip-filter.
 * @variants block (café, no reveal, no hover lift): reasons (icon line, title, text — the icon
 *   is an authored :icon: token), events (day before the title, blurb, then time + price foot:
 *   the last line after the blurb is the price), stats (one figure + label per row: the line
 *   led by a digit is the figure), finder (the café finder: a first row without a heading
 *   holds the search label (first line), the region list (one <li> per region, the first
 *   shows all) and the map caption (the line after the list); every other row is a café:
 *   region line before the title (@ew-exempt filter key, kept hidden — the source shows the
 *   region only as the filter pill), city, address, tags list, hours, directions link).
 *   The finder filters by region pill and by free text over name, city and address.
 *   @ew-exempt the search input's placeholder mirrors its authored label, which is moved into
 *   the input's visually-hidden <label>; the result count and the no-match note are UI text.
 */

const PRICE = /^[£$€]\s?\d/;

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

function reveal(els, step = 0.1) {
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

function div(className, nodes = []) {
  const el = document.createElement('div');
  el.className = className;
  el.append(...nodes);
  return el;
}

// every authored element of a row, wrapper <p> around a media-led cell expanded (#104)
function rowNodes(row) {
  const out = [];
  [...row.children].forEach((cell) => {
    let kids = [...cell.children];
    if (kids.length === 1 && kids[0].tagName === 'P' && kids[0].querySelector('picture, img')
      && kids[0].children.length > 1) {
      kids = [...kids[0].children];
    }
    out.push(...kids);
  });
  return out;
}

const isHeading = (el) => /^H[1-6]$/.test(el.tagName);
const isMedia = (el) => el.matches('picture, img')
  || (el.querySelector('picture, img') && !el.textContent.trim());

function buildHead(block, rows, fallback = true) {
  const wrapper = block.parentElement;
  const prev = wrapper ? wrapper.previousElementSibling : null;
  let nodes = [];
  if (prev && prev.classList.contains('default-content-wrapper')) {
    nodes = [...prev.children];
    prev.remove();
  }
  // defensive fallback: leading rows without a card heading are the head
  while (fallback && rows.length && !rows[0].querySelector('picture, img')
    && !rowNodes(rows[0]).some(isHeading)) {
    nodes.push(...rowNodes(rows.shift()));
  }
  if (!nodes.length) return null;
  // the head reveals as one unit (the page-level reveal tagged its children)
  nodes.forEach((el) => el.classList.remove('reveal', 'is-in'));
  const heading = nodes.find(isHeading);
  const at = nodes.indexOf(heading);
  const title = div('card-grid-heading');
  const intro = div('card-grid-intro');
  nodes.forEach((el, i) => {
    if (el === heading || (heading && i < at)) title.append(el);
    else intro.append(el);
  });
  const head = div('card-grid-head', [title]);
  if (intro.children.length) head.append(intro);
  return head;
}

// the source's empty-image placeholder: tint, picture icon, caption (a presentational clone of
// the card title, aria-hidden — EW4) and a dashed ring
const SLOT_ICON = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor"'
  + ' stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3"'
  + ' width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>'
  + '<path d="m21 15-5-5L5 21"/></svg>';

function emptySlot(heading) {
  const slot = div('card-grid-slot');
  slot.setAttribute('aria-hidden', 'true');
  const empty = div('card-grid-slot-empty');
  empty.innerHTML = SLOT_ICON;
  if (heading) {
    const caption = document.createElement('span');
    caption.className = 'card-grid-slot-caption';
    caption.append(...[...heading.childNodes].map((n) => n.cloneNode(true)));
    empty.append(caption);
  }
  slot.append(empty, div('card-grid-slot-ring'));
  return slot;
}

// card-as-link (EW6): the card links where its first authored link points; a link inside the
// heading is unwrapped after its href is read, a link line stays a nested link (the source's
// "Read the story" inside the story card)
function cardLink(nodes, heading) {
  const a = nodes.map((el) => (el.tagName === 'A' ? el : el.querySelector('a'))).find(Boolean);
  if (!a) return null;
  const href = a.getAttribute('href');
  if (heading && heading.contains(a)) a.replaceWith(...a.childNodes);
  return href;
}

function buildEditorialCard(nodes) {
  const heading = nodes.find(isHeading);
  const href = cardLink(nodes, heading);
  const card = document.createElement(href !== null ? 'a' : 'article');
  if (href !== null) card.setAttribute('href', href);
  card.className = 'card-grid-card';
  const at = heading ? nodes.indexOf(heading) : -1;
  const lead = at > 0 ? nodes.slice(0, at).filter((el) => !isMedia(el)) : [];
  const eyebrow = lead.length ? lead[lead.length - 1] : null;
  const media = div('card-grid-media');
  const body = div('card-grid-body');
  const foot = div('card-grid-foot');
  let note = null;
  nodes.forEach((el, i) => {
    if (isMedia(el)) media.prepend(el);
    else if (el === eyebrow) body.prepend(div('card-grid-eyebrow', [el]));
    else if (lead.includes(el)) media.append(div('card-grid-cat', [el]));
    else if (el === heading) body.append(div('card-grid-title', [el]));
    else if (!note && (!heading || i > at) && !el.querySelector('a')) {
      note = div('card-grid-note', [el]);
      body.append(note);
    } else if (el.querySelector('a')) {
      splitArrow(el);
      foot.append(div('card-grid-link', [el]));
    } else foot.append(div('card-grid-meta', [el]));
  });
  if (foot.children.length) body.append(foot);
  if (eyebrow) card.dataset.cat = eyebrow.textContent.trim();
  if (!media.querySelector('picture, img')) media.prepend(emptySlot(heading));
  card.append(media, body);
  return card;
}

function buildCard(nodes) {
  const card = document.createElement('article');
  card.className = 'card-grid-card';
  const media = div('card-grid-media');
  const body = div('card-grid-body');
  const foot = div('card-grid-foot');
  const heading = nodes.find(isHeading);
  const at = nodes.indexOf(heading);
  let note = null;
  nodes.forEach((el, i) => {
    if (isMedia(el)) media.prepend(el);
    else if (el === heading) body.append(div('card-grid-title', [el]));
    else if (heading && i < at) media.append(div('card-grid-cat', [el]));
    else if (PRICE.test(el.textContent.trim())) foot.prepend(div('card-grid-price', [el]));
    else if (!note) {
      note = div('card-grid-note', [el]);
      body.append(note);
    } else {
      splitArrow(el);
      const action = div('card-grid-action', [el]);
      action.setAttribute('role', 'button');
      action.tabIndex = 0;
      foot.append(action);
    }
  });
  if (foot.children.length) body.append(foot);
  if (media.children.length) card.append(media);
  card.append(body);
  const cat = media.querySelector('.card-grid-cat');
  if (cat) card.dataset.cat = cat.textContent.trim();
  return card;
}

// ---------- café variants ----------

function buildReason(nodes) {
  const card = document.createElement('article');
  card.className = 'card-grid-card';
  const heading = nodes.find(isHeading);
  const at = nodes.indexOf(heading);
  const note = [];
  nodes.forEach((el, i) => {
    if (el === heading) card.append(div('card-grid-title', [el]));
    else if (heading && i < at) card.append(div('card-grid-icon', [el]));
    else note.push(el);
  });
  if (note.length) card.append(div('card-grid-note', note));
  return card;
}

function buildEvent(nodes) {
  const card = document.createElement('article');
  card.className = 'card-grid-card';
  const heading = nodes.find(isHeading);
  const at = nodes.indexOf(heading);
  const after = nodes.filter((el, i) => !heading || i > at);
  const note = after.shift();
  const price = after.length ? after.pop() : null;
  const foot = div('card-grid-foot');
  nodes.forEach((el, i) => {
    if (el === heading) card.append(div('card-grid-title', [el]));
    else if (heading && i < at) card.append(div('card-grid-eyebrow', [el]));
    else if (el === note) card.append(div('card-grid-note', [el]));
    else if (el !== price) foot.append(div('card-grid-meta', [el]));
  });
  if (price) foot.append(div('card-grid-price', [price]));
  if (foot.children.length) card.append(foot);
  return card;
}

function buildStat(nodes) {
  const card = document.createElement('div');
  card.className = 'card-grid-card';
  const figure = nodes.find((el) => /^\d/.test(el.textContent.trim())) || nodes[0];
  nodes.forEach((el) => card.append(div(el === figure ? 'card-grid-figure' : 'card-grid-label', [el])));
  return card;
}

const PIN = '<svg class="card-grid-pin" width="22" height="22" viewBox="0 0 24 24" fill="none"'
  + ' stroke="var(--terracotta)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"'
  + ' aria-hidden="true"><path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10Z"/>'
  + '<circle cx="12" cy="11" r="2.2"/></svg>';

const SEARCH = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"'
  + ' stroke="var(--ink-soft)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"'
  + ' aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';

function buildPlace(nodes) {
  const card = document.createElement('article');
  card.className = 'card-grid-card';
  card.insertAdjacentHTML('afterbegin', PIN);
  const body = div('card-grid-body');
  const heading = nodes.find(isHeading);
  const at = nodes.indexOf(heading);
  const head = div('card-grid-place');
  const foot = div('card-grid-foot');
  const lines = [];
  let city = null;
  let addr = null;
  nodes.forEach((el, i) => {
    if (el === heading) {
      head.append(div('card-grid-title', [el]));
    } else if (heading && i < at) {
      const region = div('card-grid-region', [el]);
      region.hidden = true;
      body.append(region);
      card.dataset.cat = el.textContent.trim();
    } else if (el.tagName === 'UL' || el.tagName === 'OL') {
      // each tag's text becomes an inline run inside its pill (the source's span in span)
      [...el.children].forEach((li) => {
        const run = document.createElement('span');
        run.append(...li.childNodes);
        li.append(run);
      });
      lines.push(div('card-grid-tags', [el]));
    } else if (el.querySelector('a')) {
      splitArrow(el);
      foot.append(div('card-grid-link', [el]));
    } else if (!city) {
      city = div('card-grid-city', [el]);
      head.append(city);
    } else if (!addr) {
      addr = div('card-grid-addr', [el]);
      lines.unshift(addr);
    } else foot.prepend(div('card-grid-meta', [el]));
  });
  body.append(head, ...lines);
  if (foot.children.length) body.append(foot);
  card.append(body);
  card.dataset.search = [heading, city, addr].filter(Boolean)
    .map((el) => el.textContent.trim().toLowerCase()).join(' ');
  return card;
}

function filterPlaces(finder) {
  const input = finder.querySelector('input');
  const pills = [...finder.querySelectorAll('.card-grid-pills li')];
  const active = pills.find((li) => li.getAttribute('aria-pressed') === 'true');
  const all = !active || active === pills[0];
  const region = active ? active.textContent.trim().toLowerCase() : '';
  const q = input.value.trim().toLowerCase();
  let n = 0;
  finder.querySelectorAll('.card-grid-items .card-grid-card').forEach((card) => {
    const show = (all || (card.dataset.cat || '').toLowerCase() === region)
      && (!q || card.dataset.search.includes(q));
    card.hidden = !show;
    if (show) n += 1;
  });
  const count = finder.querySelector('.card-grid-count p');
  count.textContent = n === 0 ? 'No matches' : `${n} ${n === 1 ? 'café' : 'cafés'} near you`;
  const list = finder.querySelector('.card-grid-items');
  let empty = list.querySelector('.card-grid-empty');
  if (n === 0 && !empty) {
    empty = div('card-grid-empty');
    const title = document.createElement('p');
    title.className = 'card-grid-empty-title';
    const text = document.createElement('p');
    text.className = 'card-grid-empty-text';
    text.textContent = 'Try a nearby city, or clear your search to see them all.';
    empty.append(title, text);
    list.append(empty);
  } else if (n !== 0 && empty) {
    empty.remove();
    empty = null;
  }
  if (empty) empty.querySelector('.card-grid-empty-title').textContent = `No cafés match “${input.value}”.`;
}

function buildFinder(block, rows) {
  const controls = rows.find((row) => !rowNodes(row).some(isHeading));
  const nodes = controls ? rowNodes(controls) : [];
  const list = nodes.find((el) => el.tagName === 'UL' || el.tagName === 'OL');
  const listAt = nodes.indexOf(list);
  const label = nodes.find((el, i) => el !== list && (listAt < 0 || i < listAt));
  const caption = nodes.filter((el, i) => el !== list && el !== label && i > listAt);

  const finder = div('card-grid-finder');
  const search = div('card-grid-search');
  search.innerHTML = SEARCH;
  const input = document.createElement('input');
  input.type = 'text';
  input.id = 'card-grid-finder-query';
  if (label) {
    const lab = document.createElement('label');
    lab.className = 'card-grid-search-label';
    lab.htmlFor = input.id;
    lab.append(label);
    input.placeholder = label.textContent.trim();
    search.append(lab);
  }
  search.append(input);
  finder.append(search);
  if (list) {
    const pills = div('card-grid-pills', [list]);
    [...list.children].forEach((li, i) => {
      const span = document.createElement('span');
      span.className = 'card-grid-pill-label';
      span.append(...li.childNodes);
      li.append(span);
      li.setAttribute('role', 'button');
      li.tabIndex = 0;
      li.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    });
    finder.append(pills);
  }
  const map = div('card-grid-map');
  const slot = div('card-grid-slot');
  const empty = div('card-grid-slot-empty');
  empty.innerHTML = SLOT_ICON;
  empty.firstElementChild.setAttribute('aria-hidden', 'true');
  if (caption.length) empty.append(div('card-grid-slot-caption', caption));
  slot.append(empty, div('card-grid-slot-ring'));
  map.append(slot);
  const count = div('card-grid-count', [document.createElement('p')]);
  count.setAttribute('aria-live', 'polite');
  const items = div('card-grid-items', rows.filter((row) => row !== controls)
    .map((row) => buildPlace(rowNodes(row))));
  finder.append(div('card-grid-finder-grid', [map, div('card-grid-results', [count, items])]));
  block.replaceChildren(finder);

  const apply = () => filterPlaces(finder);
  finder.querySelectorAll('.card-grid-pills li').forEach((li) => {
    const press = () => {
      finder.querySelectorAll('.card-grid-pills li')
        .forEach((p) => p.setAttribute('aria-pressed', p === li ? 'true' : 'false'));
      apply();
    };
    li.addEventListener('click', press);
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        press();
      }
    });
  });
  input.addEventListener('input', apply);
  apply();
}

const CAFE = {
  reasons: buildReason,
  events: buildEvent,
  stats: buildStat,
};

function decorateCafe(block, variant) {
  const rows = [...block.children];
  if (variant === 'finder') {
    buildFinder(block, rows);
    return;
  }
  const head = buildHead(block, rows, variant !== 'stats');
  const grid = div('card-grid-items', rows.map((row) => CAFE[variant](rowNodes(row))));
  block.replaceChildren(...(head ? [head, grid] : [grid]));
}

export default function decorate(block) {
  if (block.querySelector(':scope > .card-grid-items, :scope > .card-grid-finder')) return;
  const cafe = ['reasons', 'events', 'stats', 'finder'].find((v) => block.classList.contains(v));
  if (cafe) {
    decorateCafe(block, cafe);
    return;
  }
  const editorial = block.matches('.feature, .posts');
  const rows = [...block.children];
  const head = buildHead(block, rows);
  const grid = div('card-grid-items');
  const build = editorial ? buildEditorialCard : buildCard;
  const cards = rows.map((row) => build(rowNodes(row))).filter((c) => c.textContent.trim());
  grid.append(...cards);
  block.replaceChildren(...(head ? [head, grid] : [grid]));
  if (editorial) return;
  if (head) reveal([head]);
  reveal(cards);
}
