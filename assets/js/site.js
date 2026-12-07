// Shows the version from VERSION in the footer. Optional: stays blank if it can't load.
(function () {
  'use strict';
  var el = document.getElementById('ver');
  if (!el || !window.fetch) return;
  fetch('VERSION', { credentials: 'omit', cache: 'no-cache' })
    .then(function (r) { return r.ok ? r.text() : ''; })
    .then(function (t) {
      t = String(t).trim();
      if (/^\d+\.\d+\.\d+$/.test(t)) el.textContent = 'v' + t;
    })
    .catch(function () {});
})();
