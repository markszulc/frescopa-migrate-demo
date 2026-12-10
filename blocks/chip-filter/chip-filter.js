/**
 * chip-filter — a row of pill chips that filters the page's items by category.
 * Contract: design/components/chip-filter.json
 *
 * Template-slotted: the authored list is MOVED into the bar; each item is one chip, the
 * first chip shows everything. A click marks the chip pressed and hides every item after the
 * bar in <main> whose data-cat differs from the chip's label (case-insensitive). Items publish
 * data-cat themselves (card-grid cards: their category; a section: section-metadata
 * `Cat | <label>`). Chips are the authored <li> (EW7: no <button> hosts authored text),
 * given role=button, tabindex and aria-pressed.
 */

const norm = (s) => s.trim().toLowerCase();

function select(block, chip, chips) {
  chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
  const all = chip === chips[0];
  const label = norm(chip.textContent);
  const main = block.closest('main') || document;
  main.querySelectorAll('[data-cat]').forEach((item) => {
    // only the items after the bar are filtered (a featured card above it stays)
    // eslint-disable-next-line no-bitwise
    if (!(block.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
    item.hidden = !all && norm(item.dataset.cat) !== label;
  });
}

export default function decorate(block) {
  if (block.querySelector(':scope > .chip-filter-bar')) return;
  const list = block.querySelector('ul, ol');
  if (!list) return;
  const bar = document.createElement('div');
  bar.className = 'chip-filter-bar';
  bar.setAttribute('role', 'toolbar');
  bar.append(list);
  block.replaceChildren(bar);

  const chips = [...list.children];
  chips.forEach((chip, i) => {
    // the label is an inline run inside the pill (the source's button > span); nodes are moved
    if (!chip.querySelector(':scope > .chip-filter-label')) {
      const label = document.createElement('span');
      label.className = 'chip-filter-label';
      label.append(...chip.childNodes);
      chip.append(label);
    }
    chip.setAttribute('role', 'button');
    chip.tabIndex = 0;
    chip.setAttribute('aria-pressed', String(i === 0));
    chip.addEventListener('click', () => select(block, chip, chips));
    chip.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      select(block, chip, chips);
    });
  });
}
