/**
 * columns — two (or more) authored cells side by side; default content inside each cell.
 * Contract: design/components/columns.json
 *
 * @variants block: intro | split | quotes (default: stock columns)
 *   intro  — positioning statement (eyebrow + h2 | body + text link), bottom-aligned
 *   split  — media cell beside a copy cell (eyebrow, h2, lede, chip list)
 *   quotes — a row of blockquotes (quote paragraph + attribution paragraph)
 */

const REVEAL_STEP = 0.1;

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

function reveal(els) {
  if (!els.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  els.forEach((el) => el.classList.add('reveal'));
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

export default function decorate(block) {
  const firstRow = block.firstElementChild;
  if (!firstRow) return;
  const cols = [...firstRow.children];
  block.classList.add(`columns-${cols.length}-cols`);

  const cells = [];
  [...block.children].forEach((row) => {
    [...row.children].forEach((col, i) => {
      const pic = col.querySelector('picture');
      if (pic) {
        const picWrapper = pic.closest('div');
        if (picWrapper && picWrapper.children.length === 1) {
          // picture is only content in column
          picWrapper.classList.add('columns-img-col');
        }
      }
      if (i) col.style.setProperty('--reveal-delay', `${(i * REVEAL_STEP).toFixed(2)}s`);
      cells.push(col);
    });
  });

  const styled = ['intro', 'split', 'quotes'].some((v) => block.classList.contains(v));
  if (!styled) return;
  block.querySelectorAll('a').forEach(splitArrow);
  reveal(cells);
}
