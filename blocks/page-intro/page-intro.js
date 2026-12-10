/**
 * page-intro — inner-page title band under the solid header: eyebrow, page heading, lede.
 * Contract: design/components/page-intro.json
 *
 * Template-slotted: authored nodes are MOVED into slots by role (text before the heading →
 * eyebrow, the heading → title, everything after it → lede).
 * @variants block: narrow (title held to 18ch, lede to 56ch — beverages), crumbs (the eyebrow
 *   is an authored breadcrumb list; a presentational "/" separator, aria-hidden, is drawn before
 *   every item after the first — machines)
 */

function crumbSeparators(block) {
  block.querySelectorAll('.page-intro-eyebrow li + li').forEach((li) => {
    if (li.querySelector(':scope > .page-intro-crumb-sep')) return;
    const sep = document.createElement('span');
    sep.className = 'page-intro-crumb-sep';
    sep.setAttribute('aria-hidden', 'true');
    sep.textContent = '/';
    li.prepend(sep);
  });
}

function slot(className, nodes) {
  const w = document.createElement('div');
  w.className = className;
  w.append(...nodes);
  return w;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .page-intro-inner')) return;
  const nodes = [];
  block.querySelectorAll(':scope > div > div').forEach((cell) => nodes.push(...cell.children));
  if (!nodes.length) return;

  const title = nodes.find((el) => /^H[1-6]$/.test(el.tagName));
  const at = title ? nodes.indexOf(title) : -1;
  const eyebrow = at > 0 ? nodes.slice(0, at) : [];
  const lede = at >= 0 ? nodes.slice(at + 1) : nodes;

  const inner = document.createElement('div');
  inner.className = 'page-intro-inner';
  const slots = [];
  if (eyebrow.length) slots.push(slot('page-intro-eyebrow', eyebrow));
  if (title) slots.push(slot('page-intro-title', [title]));
  if (lede.length) slots.push(slot('page-intro-lede', lede));
  inner.append(...slots);
  block.replaceChildren(inner);
  if (block.classList.contains('crumbs')) crumbSeparators(block);
}
