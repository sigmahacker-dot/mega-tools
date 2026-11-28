(function () {
  'use strict';
  var SLUG = 'tiktok-money-calculator';
  function num(id) { var e = TN.el(SLUG + '-' + id); var v = e ? parseFloat(e.value) : 0; return isNaN(v) || v < 0 ? 0 : v; }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function calc() {
    TN.clearErr(SLUG + '-error');
    var f = num('followers'), likes = num('likes'), comments = num('comments'), posts = num('posts');
    var eng = f > 0 ? (likes + comments) / f * 100 : 0;
    var mult = eng < 2 ? 0.7 : eng < 5 ? 1 : eng < 9 ? 1.3 : 1.6;
    var lo = f * 0.02 * mult, hi = f * 0.045 * mult;
    TN.el(SLUG + '-eng').textContent = eng.toFixed(2) + '%';
    TN.el(SLUG + '-perpost').textContent = money(lo) + ' – ' + money(hi);
    TN.el(SLUG + '-monthly').textContent = money(lo * posts) + ' – ' + money(hi * posts);
  }
  ['followers', 'likes', 'comments', 'posts'].forEach(function (k) {
    TN.on(SLUG + '-' + k, 'input', calc);
    TN.on(SLUG + '-' + k, 'change', calc);
  });
  calc();
})();