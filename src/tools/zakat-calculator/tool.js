(function () {
  'use strict';
  var SLUG = 'zakat-calculator';
  function num(id) { var e = TN.el(SLUG + '-' + id); var v = e ? parseFloat(e.value) : 0; return isNaN(v) || v < 0 ? 0 : v; }
  function fmt(n) { return 'PKR ' + Math.round(n).toLocaleString('en-US'); }
  function calc() {
    TN.clearErr(SLUG + '-error');
    var goldVal = num('goldg') * num('goldprice');
    var silverVal = num('silverg') * num('silverprice');
    var assets = num('cash') + num('receivables') + goldVal + silverVal + num('goods') + num('invest');
    var net = Math.max(0, assets - num('debts'));
    var basis = (TN.el(SLUG + '-basis') || {}).value || 'silver';
    var nisab = basis === 'gold' ? 87.48 * num('goldprice') : 612.36 * num('silverprice');
    var due = nisab > 0 && net >= nisab ? net * 0.025 : 0;
    TN.el(SLUG + '-assets').textContent = fmt(net);
    TN.el(SLUG + '-nisab').textContent = nisab > 0 ? fmt(nisab) : '—';
    TN.el(SLUG + '-due').textContent = fmt(due);
    var verdict = TN.el(SLUG + '-verdict');
    if (verdict) {
      if (nisab <= 0) verdict.textContent = 'Enter today\'s ' + (basis === 'gold' ? 'gold' : 'silver') + ' price per gram so the nisab can be calculated.';
      else if (net >= nisab) verdict.textContent = 'Your wealth is above the nisab — zakat of ' + fmt(due) + ' is due (2.5% of ' + fmt(net) + ').';
      else verdict.textContent = 'Your net zakatable wealth (' + fmt(net) + ') is below the nisab (' + fmt(nisab) + '), so no zakat is due this year.';
    }
  }
  ['cash', 'receivables', 'goldg', 'goldprice', 'silverg', 'silverprice', 'goods', 'invest', 'debts', 'basis'].forEach(function (k) {
    TN.on(SLUG + '-' + k, 'input', calc);
    TN.on(SLUG + '-' + k, 'change', calc);
  });
  calc();
})();