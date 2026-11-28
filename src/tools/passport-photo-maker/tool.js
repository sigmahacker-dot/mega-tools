(function () {
  'use strict';
  var SLUG = 'passport-photo-maker';
  var VW = 620, VH = 797, EW = 413, EH = 531;
  var img = null, zoom = 1, panFX = 0, panFY = 0, dragging = null;
  var canvas = TN.el(SLUG + '-canvas');
  function render(ctx, W, H, ox, oy) {
    var bg = TN.el(SLUG + '-bg');
    ctx.save();
    if (bg && bg.value !== 'keep') { ctx.fillStyle = bg ? bg.value : '#ffffff'; ctx.fillRect(ox, oy, W, H); }
    if (img) {
      var s = Math.max(W / img.naturalWidth, H / img.naturalHeight) * zoom;
      var dw = img.naturalWidth * s, dh = img.naturalHeight * s;
      var dx = ox - (dw - W) * (0.5 + panFX);
      var dy = oy - (dh - H) * (0.5 + panFY);
      ctx.beginPath(); ctx.rect(ox, oy, W, H); ctx.clip();
      ctx.drawImage(img, dx, dy, dw, dh);
    }
    ctx.restore();
  }
  function draw() {
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, VW, VH);
    render(ctx, VW, VH, 0, 0);
  }
  function setEnabled(on) {
    var a = TN.el(SLUG + '-dl'), b = TN.el(SLUG + '-sheet');
    if (a) a.disabled = !on; if (b) b.disabled = !on;
  }
  TN.on(SLUG + '-file', 'change', function () {
    var f = TN.el(SLUG + '-file').files && TN.el(SLUG + '-file').files[0];
    if (!f) return;
    TN.clearErr(SLUG + '-error');
    TN.readAsDataURL(f).then(function (url) { return TN.loadImage(url); }).then(function (im) {
      img = im; zoom = 1; panFX = 0; panFY = 0;
      var z = TN.el(SLUG + '-zoom'); if (z) z.value = '1';
      TN.show(canvas); setEnabled(true); draw();
    }).catch(function () { TN.setErr(SLUG + '-error', 'Could not load that image. Please try a JPG or PNG photo.'); });
  });
  TN.on(SLUG + '-zoom', 'input', function () {
    var z = TN.el(SLUG + '-zoom');
    zoom = z ? parseFloat(z.value) || 1 : 1;
    draw();
  });
  TN.on(SLUG + '-bg', 'change', draw);
  if (canvas) {
    canvas.addEventListener('pointerdown', function (e) {
      if (!img) return;
      dragging = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!dragging || !img) return;
      var rect = canvas.getBoundingClientRect();
      var dx = (e.clientX - dragging.x) * (VW / rect.width);
      var dy = (e.clientY - dragging.y) * (VH / rect.height);
      dragging = { x: e.clientX, y: e.clientY };
      var s = Math.max(VW / img.naturalWidth, VH / img.naturalHeight) * zoom;
      var ovX = img.naturalWidth * s - VW, ovY = img.naturalHeight * s - VH;
      if (ovX > 0) panFX = Math.max(-0.5, Math.min(0.5, panFX - dx / ovX));
      if (ovY > 0) panFY = Math.max(-0.5, Math.min(0.5, panFY - dy / ovY));
      draw();
    });
    canvas.addEventListener('pointerup', function () { dragging = null; });
    canvas.addEventListener('pointercancel', function () { dragging = null; });
  }
  TN.on(SLUG + '-dl', 'click', function () {
    if (!img) return;
    var c = document.createElement('canvas'); c.width = EW; c.height = EH;
    render(c.getContext('2d'), EW, EH, 0, 0);
    c.toBlob(function (b) { if (b) TN.download(b, SLUG + '.jpg'); }, 'image/jpeg', 0.92);
  });
  TN.on(SLUG + '-sheet', 'click', function () {
    if (!img) return;
    var SW = 1200, SH = 1800, cols = 2, rows = 3, gap = 24;
    var f = Math.min((SW - gap * (cols + 1)) / cols / EW, (SH - gap * (rows + 1)) / rows / EH);
    var cw = EW * f, ch = EH * f;
    var gx = (SW - (cw * cols + gap * (cols - 1))) / 2, gy = (SH - (ch * rows + gap * (rows - 1))) / 2;
    var c = document.createElement('canvas'); c.width = SW; c.height = SH;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, SW, SH);
    for (var r = 0; r < rows; r++) for (var col = 0; col < cols; col++) {
      render(ctx, cw, ch, gx + col * (cw + gap), gy + r * (ch + gap));
    }
    c.toBlob(function (b) { if (b) TN.download(b, SLUG + '-sheet.jpg'); }, 'image/jpeg', 0.92);
  });
})();