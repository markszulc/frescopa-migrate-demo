/**
 * closing-cta-band — dark closing band: a large promise line, a sub line and the CTAs.
 * Contract: design/components/closing-cta-band.json
 *
 * Template-slotted: the first text paragraph (or a heading) → promise, the next text
 * paragraph → sub, button paragraphs → actions; anything else follows the sub.
 * Accent words inside the promise are authored as <em>. When the promise is a heading, the
 * text paragraphs authored before it → eyebrow.
 * @variants block: corner-glow (eyebrow + heading band, glow in the top-right corner, cream
 *   primary button — beverages)
 */

function reveal(els, step = 0.08) {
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

export default function decorate(block) {
  const nodes = [];
  block.querySelectorAll(':scope > div > div').forEach((cell) => nodes.push(...cell.children));
  if (!nodes.length) return;

  let promise = nodes.find((el) => /^H[1-6]$/.test(el.tagName));
  const actions = [];
  const sub = [];
  const eyebrow = [];
  const promiseAt = promise ? nodes.indexOf(promise) : -1;
  nodes.forEach((el, i) => {
    if (el === promise) return;
    if (i < promiseAt && el.tagName === 'P' && !el.querySelector('a.button')) {
      eyebrow.push(el);
      return;
    }
    const link = el.querySelector('a');
    if (link && link.classList.contains('button')) {
      splitArrow(link);
      actions.push(el);
    } else if (!promise && el.tagName === 'P') promise = el;
    else sub.push(el);
  });

  const inner = document.createElement('div');
  inner.className = 'closing-cta-band-inner';
  const slots = [];
  if (eyebrow.length) slots.push(slot('closing-cta-band-eyebrow', eyebrow));
  if (promise) slots.push(slot('closing-cta-band-promise', [promise]));
  if (sub.length) slots.push(slot('closing-cta-band-sub', sub));
  if (actions.length) slots.push(slot('closing-cta-band-actions', actions));
  inner.append(...slots);
  block.replaceChildren(inner);
  reveal(slots);
}
