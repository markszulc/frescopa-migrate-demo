/**
 * chip-band — a centred band: eyebrow, heading and a row of feature chips.
 * Contract: design/components/chip-band.json
 *
 * Template-slotted: text before the heading → eyebrow, heading → title, the list → chips,
 * anything else follows the chips.
 */

function div(className, nodes = []) {
  const el = document.createElement('div');
  el.className = className;
  el.append(...nodes);
  return el;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .chip-band-inner')) return;
  const nodes = [];
  block.querySelectorAll(':scope > div > div').forEach((cell) => nodes.push(...cell.children));
  const heading = nodes.find((el) => /^H[1-6]$/.test(el.tagName));
  const at = heading ? nodes.indexOf(heading) : -1;
  const inner = div('chip-band-inner');
  nodes.forEach((el, i) => {
    if (el === heading) inner.append(div('chip-band-title', [el]));
    else if (i < at) inner.append(div('chip-band-eyebrow', [el]));
    else if (el.tagName === 'UL' || el.tagName === 'OL') inner.append(div('chip-band-chips', [el]));
    else inner.append(div('chip-band-text', [el]));
  });
  block.replaceChildren(inner);
}
