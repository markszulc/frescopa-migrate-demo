/* Café (unique) — page behaviours, as the source's page component runs them.
   Header: transparent over the hero, solid once scrolled past 12px (the design-system header never tucks away).
   Finder: region pills + free-text search over the café list.
   Tour request: validated in the page, posts nothing (no backend connected — owner decision D-1). */
(function () {
  function initHeader() {
    var header = document.querySelector('[data-header-scroll]');
    if (!header) return;
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 12); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initFinder() {
    var root = document.querySelector('[data-finder]');
    if (!root) return;
    var input = root.querySelector('[data-finder-query]');
    var pills = root.querySelectorAll('[data-region]:not(article)');
    var items = root.querySelectorAll('article[data-region]');
    var count = root.querySelector('[data-finder-count]');
    var emptyTpl = root.querySelector('template[data-finder-empty]');
    var empty = null;
    var region = 'all';
    function apply() {
      var q = input.value.trim().toLowerCase();
      var n = 0;
      items.forEach(function (item) {
        var show = (region === 'all' || item.getAttribute('data-region') === region) &&
          (!q || item.getAttribute('data-search').indexOf(q) !== -1);
        item.hidden = !show;
        if (show) n += 1;
      });
      count.textContent = n === 0 ? 'No matches' : n + (n === 1 ? ' café near you' : ' cafés near you');
      if (n === 0 && !empty) {
        empty = emptyTpl.content.firstElementChild.cloneNode(true);
        emptyTpl.before(empty);
      } else if (n !== 0 && empty) {
        empty.remove();
        empty = null;
      }
      if (empty) empty.querySelector('[data-finder-echo]').textContent = input.value;
    }
    pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        region = pill.getAttribute('data-region');
        pills.forEach(function (p) { p.classList.toggle('is-active', p === pill); });
        apply();
      });
    });
    input.addEventListener('input', apply);
  }

  function initTour() {
    var card = document.querySelector('[data-tour]');
    if (!card) return;
    var form = card.querySelector('[data-tour-form]');
    var doneTpl = card.querySelector('template[data-tour-done]');
    var errorTpl = card.querySelector('template[data-tour-error]');
    var done = null;
    var error = null;
    function clearError() { if (error) { error.remove(); error = null; } }
    var field = function (k) { return card.querySelector('[data-field="' + k + '"]'); };
    var chips = card.querySelectorAll('[data-interest]');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () { chip.classList.toggle('is-active'); });
    });
    card.querySelectorAll('[data-field]').forEach(function (el) {
      el.addEventListener('input', clearError);
      el.addEventListener('change', clearError);
    });
    function fail(msg) {
      if (!error) { error = errorTpl.content.firstElementChild.cloneNode(true); errorTpl.before(error); }
      error.textContent = msg;
    }
    card.querySelector('[data-tour-submit]').addEventListener('click', function () {
      var f = {};
      ['location', 'date', 'time', 'party', 'name', 'email', 'phone'].forEach(function (k) { f[k] = field(k).value; });
      if (!f.location) return fail('Please choose which café you’d like to visit.');
      if (!f.date) return fail('Please pick a date for your tour.');
      if (!f.time) return fail('Please choose a time slot.');
      if (!f.name.trim()) return fail('Please add your name.');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) return fail('Please enter a valid email address.');
      var dateStr = f.date;
      try { dateStr = new Date(f.date + 'T00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); } catch (e) { /* keep raw */ }
      done = doneTpl.content.firstElementChild.cloneNode(true);
      done.querySelector('[data-confirm-name]').textContent = f.name.trim().split(/\s+/)[0] || 'there';
      done.querySelector('[data-confirm-email]').textContent = f.email;
      done.querySelector('[data-confirm-summary]').textContent = 'Your Atelier tour at ' + f.location.split(' — ')[0] +
        ' is requested for ' + dateStr + ' at ' + f.time + ', for ' + f.party.toLowerCase() + '.';
      clearError();
      form.hidden = true;
      doneTpl.before(done);
      done.querySelector('[data-tour-reset]').addEventListener('click', function () {
        card.querySelectorAll('[data-field]').forEach(function (el) { el.value = el.tagName === 'SELECT' ? el.options[0].value : ''; });
        chips.forEach(function (c) { c.classList.remove('is-active'); });
        done.remove();
        done = null;
        form.hidden = false;
      });
    });
  }

  function init() { initHeader(); initFinder(); initTour(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
