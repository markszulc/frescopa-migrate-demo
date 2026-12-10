/* Machines: the visible family bands alternate paper / paper-2 from the first one, as the source re-indexes them per filter. */
(function () {
  function restripe() {
    var i = 0;
    document.querySelectorAll('.sc-host > .mx-band').forEach(function (band) {
      if (band.hidden) return;
      band.classList.toggle('is-alt', i % 2 === 1);
      i += 1;
    });
  }
  document.addEventListener('DOMContentLoaded', function () {
    restripe();
    document.querySelectorAll('.mx-filter [data-filter]').forEach(function (chip) {
      chip.addEventListener('click', function () { setTimeout(restripe, 0); });
    });
  });
}());
