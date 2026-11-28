(function () {
  'use strict';
  var SLUG = 'signature-maker';
  var ERR = SLUG + '-error';
  var mode = 'draw';
  var pad = TN.el(SLUG + '-pad');
  var pctx = pad ? pad.getContext('2d') : null;
  var drawing = false, last = null, snapshots = [];
  function snapshot() {
    if (!pad) return;
    snapshots.push(pad.toDataURL());
    if (snapshots.length > 25) snapshots.shift();
  }
  function pos(e) {
    var r = pad.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (pad.width / r.width), y: (e.clientY - r.top) * (pad.height / r.height) };
  }
  if (pad && pctx) {
    pad.addEventListener('pointerdown', function (e) {
      snapshot();
      drawing = true; last = pos(e);
      pad.setPointerCapture(e.pointerId);
      pctx.beginPath(); pctx.moveTo(last.x, last.y);
    });
    pad.addEventListener('pointermove', function (e) {
      if (!drawing) return;
      var p = pos(e);
      var col = TN.el(SLUG + '-color'), w = TN.el(SLUG + '-width');
      pctx.strokeStyle = col ? col.value : '#1a1a8e';
      pctx.lineWidth = w ? parseFloat(w.value) : 2.5;
      pctx.lineCap = 'round'; pctx.lineJoin = 'round';
      pctx.quadraticCurveTo(last.x, last.y, (last.x + p.x) / 2, (last.y + p.y) / 2);
      pctx.stroke();
      last = p;
    });
    var stop = function () { drawing = false; };
    pad.addEventListener('pointerup', stop);
    pad.addEventListener('pointercancel', stop);
  }
  TN.on(SLUG + '-clear', 'click', function () {
    if (pctx && pad) { snapshot(); pctx.clearRect(0, 0, pad.width, pad.height); }
  });
  TN.on(SLUG + '-undo', 'click', function () {
    if (!snapshots.length || !pctx || !pad) return;
    var url = snapshots.pop();
    TN.loadImage(url).then(function (im) {
      pctx.clearRect(0, 0, pad.width, pad.height);
      pctx.drawImage(im, 0, 0);
    });
  });
  function drawTyped() {
    var c = TN.el(SLUG + '-tcanvas');
    if (!c) return;
    var ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    var name = (TN.el(SLUG + '-name') || {}).value || '';
    var font = (TN.el(SLUG + '-font') || {}).value || 'cursive';
    var size = parseInt((TN.el(SLUG + '-tsize') || {}).value || '64', 10);
    var col = TN.el(SLUG + '-color');
    ctx.fillStyle = col ? col.value : '#1a1a8e';
    ctx.font = size + 'px ' + font;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(name, c.width / 2, c.height / 2);
  }
  ['name', 'font', 'tsize', 'color'].forEach(function (k) {
    TN.on(SLUG + '-' + k, 'input', drawTyped);
    TN.on(SLUG + '-' + k, 'change', drawTyped);
  });
  function setMode(m) {
    mode = m;
    TN.el(SLUG + '-drawpane').classList.toggle('hidden', m !== 'draw');
    TN.el(SLUG + '-typepane').classList.toggle('hidden', m !== 'type');
    TN.el(SLUG + '-tab-draw').classList.toggle('active', m === 'draw');
    TN.el(SLUG + '-tab-type').classList.toggle('active', m === 'type');
    if (m === 'type') drawTyped();
  }
  TN.on(SLUG + '-tab-draw', 'click', function () { setMode('draw'); });
  TN.on(SLUG + '-tab-type', 'click', function () { setMode('type'); });
  function trim(srcCanvas) {
    var w = srcCanvas.width, h = srcCanvas.height;
    var ctx = srcCanvas.getContext('2d');
    var data;
    try { data = ctx.getImageData(0, 0, w, h).data; } catch (e) { return srcCanvas; }
    var minX = w, minY = h, maxX = -1, maxY = -1;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 8) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
    if (maxX < 0) return null;
    var padPx = 10;
    minX = Math.max(0, minX - padPx); minY = Math.max(0, minY - padPx);
    maxX = Math.min(w - 1, maxX + padPx); maxY = Math.min(h - 1, maxY + padPx);
    var out = document.createElement('canvas');
    out.width = maxX - minX + 1; out.height = maxY - minY + 1;
    out.getContext('2d').drawImage(srcCanvas, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  }
  TN.on(SLUG + '-dl', 'click', function () {
    TN.clearErr(ERR);
    var src = mode === 'draw' ? pad : TN.el(SLUG + '-tcanvas');
    if (!src) return;
    var out = trim(src);
    if (!out) { TN.setErr(ERR, mode === 'draw' ? 'Draw your signature first.' : 'Type your name first.'); return; }
    out.toBlob(function (b) { if (b) TN.download(b, 'signature.png'); }, 'image/png');
  });
  drawTyped();
})();