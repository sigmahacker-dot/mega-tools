(function () {
  'use strict';
  var SLUG = 'gold-price-calculator';
  var TOLA_G = 11.664, OZ_G = 31.1035;
  function num(id) { var e = TN.el(SLUG + '-' + id); var v = e ? parseFloat(e.value) : 0; return isNaN(v) || v < 0 ? 0 : v; }
  function fmt(n) { return 'PKR ' + Math.round(n).toLocaleString('en-US'); }
  function calc() {
    TN.clearErr(SLUG + '-error');
    var rate = num('rate');
    var purity = parseFloat((TN.el(SLUG + '-purity') || {}).value || '22');
    var w = num('weight');
    var unit = (TN.el(SLUG + '-unit') || {}).value || 'tola';
    var grams = unit === 'tola' ? w * TOLA_G : unit === 'ounce' ? w * OZ_G : w;
    var perGram24 = rate / TOLA_G;
    var value = perGram24 * (purity / 24) * grams;
    var making = value * num('making') / 100;
    TN.el(SLUG + '-value').textContent = fmt(value);
    TN.el(SLUG + '-makingv').textContent = fmt(making);
    TN.el(SLUG + '-total').textContent = fmt(value + making);
    TN.el(SLUG + '-pergram').textContent = rate > 0 ? fmt(perGram24) : '—';
    TN.el(SLUG + '-grams').textContent = w > 0 ? grams.toFixed(3) + ' g' : '—';
    TN.el(SLUG + '-tolas').textContent = w > 0 ? (grams / TOLA_G).toFixed(4) + ' tola' : '—';
  }
  ['rate', 'purity', 'weight', 'unit', 'making'].forEach(function (k) {
    TN.on(SLUG + '-' + k, 'input', calc);
    TN.on(SLUG + '-' + k, 'change', calc);
  });
  calc();
})();