(function () {
  'use strict';
  var SLUG = 'html-to-text-converter';
  function convert() {
    var input = TN.el(SLUG + '-in');
    var out = TN.el(SLUG + '-out');
    var keep = TN.el(SLUG + '-breaks');
    var html = input ? input.value : '';
    TN.clearErr(SLUG + '-error');
    if (!html.trim()) { TN.setErr(SLUG + '-error', 'Paste some HTML first.'); if (out) out.value = ''; stats(''); return; }
    var work = html;
    if (keep && keep.checked) {
      work = work.replace(/<br\s*\/?>/gi, '\n')
        .replace(/<\/(p|div|li|h[1-6]|tr|section|article|header|footer|blockquote)>/gi, '\n')
        .replace(/<li[^>]*>/gi, '• ');
    }
    var doc = new DOMParser().parseFromString(work, 'text/html');
    var text = (doc.body ? doc.body.textContent : '') || '';
    text = text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/[ \t]{2,}/g, ' ').trim();
    if (out) out.value = text;
    stats(text);
  }
  function stats(t) {
    var c = TN.el(SLUG + '-chars'), w = TN.el(SLUG + '-words'), l = TN.el(SLUG + '-lines');
    if (c) c.textContent = String(t.length);
    if (w) w.textContent = String(t ? t.split(/\s+/).filter(Boolean).length : 0);
    if (l) l.textContent = String(t ? t.split('\n').length : 0);
  }
  TN.on(SLUG + '-go', 'click', convert);
  TN.on(SLUG + '-in', 'input', TN.debounce(convert, 400));
  TN.on(SLUG + '-breaks', 'change', convert);
  TN.on(SLUG + '-copy', 'click', function () {
    var o = TN.el(SLUG + '-out');
    if (o && o.value) TN.copy(o.value);
  });
  TN.on(SLUG + '-dl', 'click', function () {
    var o = TN.el(SLUG + '-out');
    if (o && o.value) TN.downloadText(o.value, 'text.txt');
  });
})();