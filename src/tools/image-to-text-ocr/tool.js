(function () {
  'use strict';
  var SLUG = 'image-to-text-ocr';
  var ERR = SLUG + '-error';
  var TESS_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
  var imgUrl = null, busy = false;
  function setStatus(t) { var s = TN.el(SLUG + '-status'); if (s) s.textContent = t || ''; }
  function setProg(p) {
    var bar = TN.el(SLUG + '-bar');
    if (bar) bar.style.width = Math.round(p * 100) + '%';
    var w = TN.el(SLUG + '-progress');
    if (w) w.classList.toggle('hidden', !(p > 0 && p < 1));
  }
  function loadTesseract() {
    return new Promise(function (res, rej) {
      if (typeof Tesseract !== 'undefined') { res(); return; }
      var s = document.createElement('script');
      s.src = TESS_URL;
      s.onload = function () { typeof Tesseract !== 'undefined' ? res() : rej(new Error('unavailable')); };
      s.onerror = function () { rej(new Error('load failed')); };
      document.head.appendChild(s);
    });
  }
  TN.on(SLUG + '-file', 'change', function () {
    var f = TN.el(SLUG + '-file').files && TN.el(SLUG + '-file').files[0];
    var btn = TN.el(SLUG + '-go');
    if (!f) { if (btn) btn.disabled = true; return; }
    TN.clearErr(ERR);
    TN.readAsDataURL(f).then(function (u) {
      imgUrl = u;
      var p = TN.el(SLUG + '-preview');
      if (p) { p.src = u; TN.show(p); }
      if (btn) btn.disabled = false;
      setStatus('Image ready: ' + f.name);
    }).catch(function () { TN.setErr(ERR, 'Could not read that file.'); });
  });
  TN.on(SLUG + '-go', 'click', function () {
    if (busy || !imgUrl) return;
    TN.clearErr(ERR);
    busy = true;
    var btn = TN.el(SLUG + '-go');
    if (btn) btn.disabled = true;
    setStatus('Loading OCR engine…');
    loadTesseract().then(function () {
      var lang = (TN.el(SLUG + '-lang') || {}).value || 'eng';
      setStatus('Recognizing text…');
      if (typeof Tesseract.createWorker === 'function') {
        return Tesseract.createWorker(lang, 1, {
          logger: function (m) {
            if (m && m.status === 'recognizing text') setProg(m.progress || 0);
          }
        }).then(function (worker) {
          return worker.recognize(imgUrl).then(function (r) {
            return worker.terminate().then(function () { return r; });
          });
        });
      }
      return Tesseract.recognize(imgUrl, lang, {
        logger: function (m) { if (m && m.status === 'recognizing text') setProg(m.progress || 0); }
      });
    }).then(function (r) {
      var text = (r && r.data && r.data.text || '').trim();
      var out = TN.el(SLUG + '-out');
      if (out) out.value = text;
      setProg(0);
      setStatus(text ? 'Done — text extracted.' : 'No readable text was found in this image.');
      if (!text) TN.setErr(ERR, 'No text could be recognized. Try a clearer, higher-resolution image.');
    }).catch(function () {
      setProg(0);
      setStatus('');
      TN.setErr(ERR, 'OCR failed — the engine could not be loaded or the image is unreadable. Check your connection and try again.');
    }).then(function () {
      busy = false;
      if (btn) btn.disabled = false;
    });
  });
  TN.on(SLUG + '-copy', 'click', function () {
    var o = TN.el(SLUG + '-out');
    if (o && o.value) TN.copy(o.value);
  });
  TN.on(SLUG + '-dl', 'click', function () {
    var o = TN.el(SLUG + '-out');
    if (o && o.value) TN.downloadText(o.value, 'extracted-text.txt');
  });
})();