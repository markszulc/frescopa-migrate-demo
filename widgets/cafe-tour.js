/**
 * cafe-tour — the café's "Book an Atelier tour" request card beside its authored intro.
 * The intro (eyebrow, heading, lede, a list of promises) is the section's default content
 * before the widget; it is MOVED into the widget's intro column (EW8) and each list item gets
 * a decorative arrow. The request card is validated in the page and posts nothing: the source
 * has no backend (owner decision D-1 in stardust/dynamic-features.md).
 */

function intro(widget) {
  const wrapper = widget.closest('.cafe-tour-wrapper');
  const prev = wrapper ? wrapper.previousElementSibling : null;
  if (!prev || !prev.classList.contains('default-content-wrapper')) return null;
  const col = document.createElement('div');
  col.className = 'cafe-tour-intro';
  const nodes = [...prev.children];
  prev.remove();
  nodes.forEach((el) => {
    el.classList.remove('reveal', 'is-in');
    if (el.tagName === 'UL') {
      el.querySelectorAll(':scope > li').forEach((li) => {
        const text = document.createElement('span');
        text.append(...li.childNodes);
        const arrow = document.createElement('span');
        arrow.className = 'cafe-tour-arrow';
        arrow.setAttribute('aria-hidden', 'true');
        arrow.textContent = '→';
        li.append(arrow, text);
      });
    }
  });
  col.append(...nodes);
  return col;
}

function initTour(card) {
  const form = card.querySelector('[data-tour-form]');
  const doneTpl = card.querySelector('template[data-tour-done]');
  const errorTpl = card.querySelector('template[data-tour-error]');
  let done = null;
  let error = null;
  const clearError = () => {
    if (error) {
      error.remove();
      error = null;
    }
  };
  const field = (k) => card.querySelector(`[data-field="${k}"]`);
  const chips = card.querySelectorAll('[data-interest]');
  chips.forEach((chip) => {
    chip.setAttribute('aria-pressed', 'false');
    chip.addEventListener('click', () => {
      const on = chip.classList.toggle('is-active');
      chip.setAttribute('aria-pressed', String(on));
    });
  });
  card.querySelectorAll('[data-field]').forEach((el) => {
    el.addEventListener('input', clearError);
    el.addEventListener('change', clearError);
  });
  const fail = (msg) => {
    if (!error) {
      error = errorTpl.content.firstElementChild.cloneNode(true);
      errorTpl.before(error);
    }
    error.textContent = msg;
  };
  card.querySelector('[data-tour-submit]').addEventListener('click', () => {
    const f = {};
    ['location', 'date', 'time', 'party', 'name', 'email', 'phone'].forEach((k) => {
      f[k] = field(k).value;
    });
    if (!f.location) return fail('Please choose which café you’d like to visit.');
    if (!f.date) return fail('Please pick a date for your tour.');
    if (!f.time) return fail('Please choose a time slot.');
    if (!f.name.trim()) return fail('Please add your name.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) return fail('Please enter a valid email address.');
    let dateStr = f.date;
    try {
      dateStr = new Date(`${f.date}T00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    } catch (e) { /* keep raw */ }
    done = doneTpl.content.firstElementChild.cloneNode(true);
    done.querySelector('[data-confirm-name]').textContent = f.name.trim().split(/\s+/)[0] || 'there';
    done.querySelector('[data-confirm-email]').textContent = f.email;
    done.querySelector('[data-confirm-summary]').textContent = `Your Atelier tour at ${f.location.split(' — ')[0]
    } is requested for ${dateStr} at ${f.time}, for ${f.party.toLowerCase()}.`;
    clearError();
    form.hidden = true;
    doneTpl.before(done);
    done.querySelector('[data-tour-reset]').addEventListener('click', () => {
      card.querySelectorAll('[data-field]').forEach((el) => {
        el.value = el.tagName === 'SELECT' ? el.options[0].value : '';
      });
      chips.forEach((c) => {
        c.classList.remove('is-active');
        c.setAttribute('aria-pressed', 'false');
      });
      done.remove();
      done = null;
      form.hidden = false;
    });
    return undefined;
  });
}

export default function decorate(widget) {
  const card = widget.querySelector('[data-tour]');
  if (!card) return;
  const col = intro(widget);
  if (col) widget.prepend(col);
  initTour(card);
}
