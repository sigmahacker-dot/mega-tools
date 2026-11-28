(function () {
  'use strict';
  var SLUG = 'english-urdu-translator';
  var ERR = SLUG + '-error';
  var busy = false;
  function updateCount() {
    var c = TN.el(SLUG + '-count'), i = TN.el(SLUG + '-in');
    if (c && i) c.textContent = String(i.value.length);
  }
  function go() {
    if (busy) return;
    var input = TN.el(SLUG + '-in');
    var out = TN.el(SLUG + '-out');
    var text = input ? input.value.trim() : '';
    TN.clearErr(ERR);
    if (!text) { TN.setErr(ERR, 'Please type or paste some text first.'); return; }
    busy = true;
    var btn = TN.el(SLUG + '-go');
    if (btn) { btn.disabled = true; btn.textContent = 'Translating…'; }
    fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ q: text, sl: 'en', tl: 'ur' })
    }).then(function (r) {
      return r.json().then(function (j) { return { ok: r.ok, j: j }; });
    }).then(function (res) {
      if (!res.ok || !res.j || !res.j.text) throw new Error((res.j && res.j.error) || 'Translation failed');
      if (out) out.value = res.j.text;
    }).catch(function (e) {
      TN.setErr(ERR, 'Translation service is unavailable right now. Please check your connection and try again.');
    }).then(function () {
      busy = false;
      if (btn) { btn.disabled = false; btn.textContent = 'Translate'; }
    });
  }
  TN.on(SLUG + '-go', 'click', go);
  TN.on(SLUG + '-in', 'input', updateCount);
  TN.on(SLUG + '-copy', 'click', function () {
    var out = TN.el(SLUG + '-out');
    if (out && out.value) TN.copy(out.value);
  });
  TN.on(SLUG + '-clear', 'click', function () {
    var i = TN.el(SLUG + '-in'), o = TN.el(SLUG + '-out');
    if (i) i.value = ''; if (o) o.value = '';
    updateCount(); TN.clearErr(ERR);
  });
  updateCount();
})();