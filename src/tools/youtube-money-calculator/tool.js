(function () {
  'use strict';
  var SLUG = 'youtube-money-calculator';
  var pkrRate = null;
  function num(id) { var e = TN.el(SLUG + '-' + id); var v = e ? parseFloat(e.value) : NaN; return v; }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function calc() {
    TN.clearErr(SLUG + '-error');
    var views = num('views');
    if (isNaN(views) || views < 0) views = 0;
    var niche = (TN.el(SLUG + '-niche') || {}).value || '1.5,5';
    var parts = niche.split(',');
    var lo = parseFloat(parts[0]), hi = parseFloat(parts[1]);
    var cMin = num('rpmmin'), cMax = num('rpmmax');
    if (!isNaN(cMin) && cMin >= 0) lo = cMin;
    if (!isNaN(cMax) && cMax >= 0) hi = cMax;
    if (hi < lo) hi = lo;
    var mLo = views / 1000 * lo, mHi = views / 1000 * hi;
    TN.el(SLUG + '-monthly').textContent = money(mLo) + ' – ' + money(mHi);
    TN.el(SLUG + '-yearly').textContent = money(mLo * 12) + ' – ' + money(mHi * 12);
    var pkrEl = TN.el(SLUG + '-pkr');
    if (pkrEl) {
      pkrEl.textContent = pkrRate ? 'PKR ' + Math.round(mLo * pkrRate).toLocaleString('en-US') + ' – ' + Math.round(mHi * pkrRate).toLocaleString('en-US') : '—';
    }
  }
  ['views', 'niche', 'rpmmin', 'rpmmax'].forEach(function (k) {
    TN.on(SLUG + '-' + k, 'input', calc);
    TN.on(SLUG + '-' + k, 'change', calc);
  });
  fetch('/api/rates?base=USD').then(function (r) { return r.json(); }).then(function (j) {
    if (j && j.rates && j.rates.PKR) { pkrRate = j.rates.PKR; calc(); }
  }).catch(function () {});
  calc();
})();