/**
 * flavour-dna — copy column beside an interactive taste panel that cycles every 3 s.
 * Contract: design/components/flavour-dna.json
 *
 * Row 1 is the copy (eyebrow, h2, lede, then a points list, a hint line or a text link).
 * Default (radar): row 2 = the six axis names as a list; then one row per profile —
 *   chip label | readout heading + note | six values (0–1) for the radar.
 * calendar: row 2 = month | year; row 3 = the weekday initials as a list; then one row
 *   per day — day number | tag + heading + note (none = a muted day) | state.
 * Every authored node is moved into the panel; the inactive readouts stay in the DOM,
 * hidden. Controls are role=button wrappers around the authored label (EW7).
 * @variants block: calendar, paired (default: radar; paired = two columns at every width,
 *   no reveal, the landing's heading/lede sizes and a text link with its arrow)
 * @variants cell 3 (calendar day): active (default: none) — the day shown first
 * @ew-exempt <p> radar values (cell 3) — six numbers drawn as the radar shape, never shown
 * @ew-exempt <p> calendar state (cell 3) — the `active` keyword, never shown
 */

const CX = 210;
const CY = 206;
const R = 138;
const LABEL_R = 164;
const CYCLE_MS = 3000;
const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function div(className, nodes = []) {
  const el = document.createElement('div');
  el.className = className;
  el.append(...nodes);
  return el;
}

function reveal(els, step = 0.12) {
  els.forEach((el, i) => {
    el.classList.add('reveal');
    if (i) el.style.setProperty('--reveal-delay', `${(i * step).toFixed(2)}s`);
  });
  if (REDUCE || !('IntersectionObserver' in window)) {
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

// starts a 3 s demo cycle once the element is on screen; any click on a control stops it
function autocycle(el, controls, step) {
  if (REDUCE) return;
  let timer = null;
  const schedule = () => {
    timer = setTimeout(() => {
      step();
      schedule();
    }, CYCLE_MS);
  };
  controls.forEach((c) => c.addEventListener('click', () => {
    clearTimeout(timer);
    timer = null;
  }));
  const r = el.getBoundingClientRect();
  if (r.top < window.innerHeight && r.bottom > 0) {
    schedule();
    return;
  }
  const io = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      schedule();
      io.disconnect();
    }
  }, { threshold: 0 });
  io.observe(el);
}

// an authored label inside a keyboard-operable control (a <button> cannot host it, EW7)
function control(className, nodes, onPress) {
  const el = div(className, nodes);
  el.setAttribute('role', 'button');
  el.tabIndex = 0;
  el.addEventListener('click', onPress);
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      el.click();
    }
  });
  return el;
}

const isHeading = (el) => /^H[1-6]$/.test(el.tagName);
const cellsOf = (row) => [...row.children];
const textOf = (el) => (el ? el.textContent.trim() : '');

// presentation refinement: a point's text after its <strong> label moves into one span, so
// label and text are two grid boxes (the source's label / text spans); nothing is rewritten
function splitPoints(list) {
  list.querySelectorAll(':scope > li').forEach((li) => {
    const label = li.querySelector(':scope > strong');
    if (!label || li.querySelector(':scope > .flavour-dna-pt-text')) return;
    const span = document.createElement('span');
    span.className = 'flavour-dna-pt-text';
    let n = label.nextSibling;
    while (n) {
      const next = n.nextSibling;
      span.append(n);
      n = next;
    }
    li.append(span);
  });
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

function buildCopy(row) {
  const nodes = cellsOf(row).flatMap((cell) => [...cell.children]);
  const heading = nodes.find(isHeading);
  const at = nodes.indexOf(heading);
  const copy = div('flavour-dna-copy');
  let lede = false;
  nodes.forEach((el, i) => {
    if (el === heading) copy.append(div('flavour-dna-heading', [el]));
    else if (heading && i < at) copy.append(div('flavour-dna-eyebrow', [el]));
    else if (el.tagName === 'UL' || el.tagName === 'OL') {
      splitPoints(el);
      copy.append(div('flavour-dna-points', [el]));
    } else if (el.querySelector('a')) {
      el.querySelectorAll('a').forEach(splitArrow);
      copy.append(div('flavour-dna-link', [el]));
    } else if (!lede) {
      lede = true;
      copy.append(div('flavour-dna-lede', [el]));
    } else copy.append(div('flavour-dna-hint', [el]));
  });
  return copy;
}

/* ---------- radar ---------- */
function point(i, v, r = R) {
  const a = -Math.PI / 2 + (i / 6) * Math.PI * 2;
  return [CX + Math.cos(a) * r * v, CY + Math.sin(a) * r * v];
}

function radarSvg() {
  const poly = (v) => [0, 1, 2, 3, 4, 5].map((i) => point(i, v).map((n) => n.toFixed(1)).join(','))
    .join(' ');
  const grid = [0.25, 0.5, 0.75, 1].map((v) => `<polygon points="${poly(v)}" fill="none" `
    + `stroke="var(--dna-grid, rgba(0,0,0,.12))" stroke-width="${v === 1 ? 1.4 : 1}"></polygon>`)
    .join('');
  const axes = [0, 1, 2, 3, 4, 5].map((i) => {
    const [x, y] = point(i, 1);
    return `<line x1="${CX}" y1="${CY}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" `
      + 'stroke="var(--dna-axis, rgba(0,0,0,.15))" stroke-width="1"></line>';
  }).join('');
  const dots = [0, 1, 2, 3, 4, 5].map(() => '<circle r="3.6" cx="210" cy="206" '
    + 'fill="var(--dna-dot, #b7613e)" stroke="var(--dna-dot-ring, transparent)" '
    + 'stroke-width="2"></circle>').join('');
  return '<svg viewBox="0 0 420 420" aria-hidden="true">'
    + `<g class="dna-grid">${grid}</g><g class="dna-axes">${axes}</g>`
    + '<path d="" fill="var(--dna-fill, rgba(183,97,62,.18))" '
    + 'stroke="var(--dna-stroke, #b7613e)" stroke-width="2" stroke-linejoin="round" '
    + `class="dna-area"></path><g class="dna-dots">${dots}</g></svg>`;
}

function placeLabels(list) {
  const anchors = ['middle', 'start', 'start', 'middle', 'end', 'end'];
  [...list.children].slice(0, 6).forEach((li, i) => {
    const [x, y] = point(i, 1, LABEL_R);
    li.style.left = `${((x / 420) * 100).toFixed(2)}%`;
    li.style.top = `${((y / 420) * 100).toFixed(2)}%`;
    li.dataset.anchor = anchors[i];
  });
}

function parseValues(el) {
  const vals = textOf(el).split(/[\s,;]+/).map(Number).filter((n) => !Number.isNaN(n));
  return vals.length >= 6 ? vals.slice(0, 6).map((v) => Math.max(0, Math.min(1, v))) : null;
}

function buildRadar(block, rows) {
  const chart = div('dna-chart');
  chart.innerHTML = radarSvg();
  const axisRow = rows.find((r) => r.querySelector('ul, ol') && !r.querySelector('h1,h2,h3,h4'));
  if (axisRow) {
    const list = axisRow.querySelector('ul, ol');
    placeLabels(list);
    chart.append(div('dna-labels', [list]));
  }
  const profiles = rows.filter((r) => r !== axisRow && r.querySelector('h2, h3, h4, h5, h6'))
    .map((row) => {
      const [labelCell, readCell, valueCell] = cellsOf(row);
      return {
        label: labelCell ? [...labelCell.children] : [],
        read: readCell ? [...readCell.children] : [],
        values: parseValues(valueCell) || [0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
        valueCell,
      };
    });

  const readout = div('dna-readout');
  readout.setAttribute('aria-live', 'polite');
  const controls = div('dna-controls');
  controls.setAttribute('role', 'group');
  const frame = div('dna-frame', [chart, readout]);
  const dna = div('dna', [frame, controls]);

  const area = chart.querySelector('.dna-area');
  const dots = [...chart.querySelectorAll('.dna-dots circle')];
  const draw = (vals) => {
    let d = '';
    vals.forEach((v, i) => {
      const [x, y] = point(i, v);
      d += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)} `;
      if (dots[i]) {
        dots[i].setAttribute('cx', x.toFixed(2));
        dots[i].setAttribute('cy', y.toFixed(2));
      }
    });
    area.setAttribute('d', `${d}Z`);
  };
  const animate = (from, to, dur) => {
    if (REDUCE) {
      draw(to);
      return;
    }
    const start = performance.now();
    const frameFn = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const e = t === 1 ? 1 : 1 - 2 ** (-10 * t);
      draw(to.map((v, i) => from[i] + (v - from[i]) * e));
      if (t < 1) requestAnimationFrame(frameFn);
    };
    requestAnimationFrame(frameFn);
  };

  let current = profiles.length ? profiles[0].values.slice() : [0, 0, 0, 0, 0, 0];
  let idx = 0;
  const items = profiles.map((p) => div('dna-readout-item', p.read));
  readout.append(...items);
  const buttons = profiles.map((p, i) => control('dna-btn', p.label, () => {
    // eslint-disable-next-line no-use-before-define
    go(i);
  }));
  controls.append(...buttons);
  function go(i) {
    idx = i;
    buttons.forEach((b, j) => {
      b.classList.toggle('is-active', j === i);
      b.setAttribute('aria-pressed', j === i ? 'true' : 'false');
    });
    items.forEach((item, j) => {
      item.hidden = j !== i;
    });
    if (!profiles[i]) return;
    animate(current.slice(), profiles[i].values, 820);
    current = profiles[i].values.slice();
  }
  if (!profiles.length) return dna;
  buttons.forEach((b, j) => {
    b.classList.toggle('is-active', j === 0);
    b.setAttribute('aria-pressed', j === 0 ? 'true' : 'false');
  });
  items.forEach((item, j) => {
    item.hidden = j !== 0;
  });
  // the values cells are data, not display (@ew-exempt): keep them out of the layout
  profiles.forEach((p) => p.valueCell && p.valueCell.remove());

  if (REDUCE) draw(current);
  else {
    draw([0, 0, 0, 0, 0, 0]);
    const seen = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        animate([0, 0, 0, 0, 0, 0], profiles[0].values, 1100);
        seen.disconnect();
      }
    }, { threshold: 0.35 });
    seen.observe(dna);
  }
  autocycle(dna, buttons, () => go((idx + 1) % profiles.length));
  return dna;
}

/* ---------- calendar ---------- */
function buildCalendar(block, rows) {
  const dowRow = rows.find((r) => r.querySelector('ul, ol'));
  const dayRows = rows.filter((r) => r !== dowRow && /^\d{1,2}$/.test(textOf(r.firstElementChild)));
  const headRow = rows.find((r) => r !== dowRow && !dayRows.includes(r));

  const head = div('cal-head');
  if (headRow) {
    const [month, year] = cellsOf(headRow);
    if (month) head.append(div('cal-month', [...month.children]));
    if (year) head.append(div('cal-year', [...year.children]));
  }
  const grid = div('cal-grid');
  grid.setAttribute('role', 'group');
  if (dowRow) grid.append(div('cal-dow', [dowRow.querySelector('ul, ol')]));

  const brew = div('brew');
  brew.setAttribute('aria-live', 'polite');
  const days = [];
  let initial = null;
  dayRows.forEach((row) => {
    const [numCell, detailCell, stateCell] = cellsOf(row);
    const num = numCell ? [...numCell.children] : [];
    const detail = detailCell ? [...detailCell.children] : [];
    if (!detail.length) {
      grid.append(div('cal-day cal-day-muted', num));
      return;
    }
    const item = div('brew-item');
    detail.forEach((el) => {
      if (isHeading(el)) item.append(div('brew-title', [el]));
      else if (!item.children.length) item.append(div('brew-tag', [el]));
      else item.append(div('brew-note', [el]));
    });
    brew.append(item);
    const day = control('cal-day', num, () => {
      // eslint-disable-next-line no-use-before-define
      activate(days.findIndex((d) => d.el === day));
    });
    day.setAttribute('aria-pressed', 'false');
    days.push({ el: day, item });
    grid.append(day);
    if (!initial && textOf(stateCell).toLowerCase() === 'active') initial = day;
    if (stateCell) stateCell.remove();
  });
  function activate(i) {
    days.forEach((d, j) => {
      d.el.classList.toggle('is-active', j === i);
      d.el.setAttribute('aria-pressed', j === i ? 'true' : 'false');
      d.item.hidden = j !== i;
    });
  }
  const panel = div('cal-panel', [div('cal', [head, grid]), brew]);
  if (!days.length) return panel;
  let idx = Math.max(0, days.findIndex((d) => d.el === initial));
  activate(idx);
  autocycle(panel, days.map((d) => d.el), () => {
    idx = (idx + 1) % days.length;
    activate(idx);
  });
  days.forEach((d, j) => d.el.addEventListener('click', () => {
    idx = j;
  }));
  return panel;
}

export default function decorate(block) {
  const rows = [...block.children];
  const copyRow = rows.find((r) => r.querySelector('h1, h2'));
  const rest = rows.filter((r) => r !== copyRow);
  const copy = copyRow ? buildCopy(copyRow) : div('flavour-dna-copy');
  const viz = div('flavour-dna-viz', [
    block.classList.contains('calendar') ? buildCalendar(block, rest) : buildRadar(block, rest),
  ]);
  block.replaceChildren(copy, viz);
  reveal([copy, viz]);
}
