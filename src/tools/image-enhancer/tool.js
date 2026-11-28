(function () {
  'use strict';
  var SLUG = 'image-enhancer';
  var ERR = SLUG + '-error';
  var MAXDIM = 1800;
  var base = null; // offscreen canvas with the original (resized) image
  var canvas = TN.el(SLUG + '-canvas');
  function val(id) { var e = TN.el(SLUG + '-' + id); return e ? parseInt(e.value, 10) : 100; }
  function label(id, v) { var e = TN.el(SLUG + '-' + id + '-v'); if (e) e.textContent = v + '%'; }
  function render() {
    if (!base || !canvas) return;
    var b = val('bright'), c = val('contrast'), s = val('sat'), sh = val('sharp');
    label('bright', b); label('contrast', c); label('sat', s); label('sharp', sh);
    canvas.width = base.width; canvas.height = base.height;
    var ctx = canvas.getContext('2d');
    ctx.filter = 'brightness(' + b + '%) contrast(' + c + '%) saturate(' + s + '%)';
    ctx.drawImage(base, 0, 0);
    ctx.filter = 'none';
    if (sh > 0) sharpen(ctx, sh / 100);
  }
  function sharpen(ctx, amount) {
    var w = canvas.width, h = canvas.height;
    if (w < 3 || h < 3) return;
    var src;
    try { src = ctx.getImageData(0, 0, w, h); } catch (e) { return; }
    // blurred copy via a small downscale/upscale round-trip
    var tmp = document.createElement('canvas');
    var bw = Math.max(1, Math.round(w / 3)), bh = Math.max(1, Math.round(h / 3));
    tmp.width = bw; tmp.height = bh;
    var tctx = tmp.getContext('2d');
    tctx.drawImage(canvas, 0, 0, bw, bh);
    var blurC = document.createElement('canvas');
    blurC.width = w; blurC.height = h;
    var bctx = blurC.getContext('2d');
    bctx.imageSmoothingEnabled = true;
    bctx.drawImage(tmp, 0, 0, w, h);
    var blurred = bctx.getImageData(0, 0, w, h);
    var d = src.data, bd = blurred.data;
    for (var i = 0; i < d.length; i += 4) {
      for (var k = 0; k < 3; k++) {
        var v = d[i + k] + amount * (d[i + k] - bd[i + k]);
        d[i + k] = v < 0 ? 0 : v > 255 ? 255 : v;
      }
    }
    ctx.putImageData(src, 0, 0);
  }
  function autoLevels() {
    // stretch histogram of the base image, bake into base
    var ctx = base.getContext('2d');
    var w = base.width, h = base.height;
    var img;
    try { img = ctx.getImageData(0, 0, w, h); } catch (e) { return; }
    var d = img.data, min = 255, max = 0;
    for (var i = 0; i < d.length; i += 16) {
      var lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
      if (lum < min) min = lum;
      if (lum > max) max = lum;
    }
    if (max - min < 8) return;
    var scale = 255 / (max - min);
    for (var j = 0; j < d.length; j += 4) {
      for (var k = 0; k < 3; k++) {
        var v = (d[j + k] - min) * scale;
        d[j + k] = v < 0 ? 0 : v > 255 ? 255 : v;
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function setEnabled(on) {
    ['auto', 'reset', 'dl'].forEach(function (k) { var b = TN.el(SLUG + '-' + k); if (b) b.disabled = !on; });
  }
  TN.on(SLUG + '-file', 'change', function () {
    var f = TN.el(SLUG + '-file').files && TN.el(SLUG + '-file').files[0];
    if (!f) return;
    TN.clearErr(ERR);
    TN.readAsDataURL(f).then(function (u) { return TN.loadImage(u); }).then(function (im) {
      var s = Math.min(1, MAXDIM / Math.max(im.naturalWidth, im.naturalHeight));
      base = document.createElement('canvas');
      base.width = Math.max(1, Math.round(im.naturalWidth * s));
      base.height = Math.max(1, Math.round(im.naturalHeight * s));
      base.getContext('2d').drawImage(im, 0, 0, base.width, base.height);
      TN.show(canvas);
      setEnabled(true);
      render();
    }).catch(function () { TN.setErr(ERR, 'Could not load that image. Please try a JPG or PNG.'); });
  });
  ['bright', 'contrast', 'sat', 'sharp'].forEach(function (k) { TN.on(SLUG + '-' + k, 'input', render); });
  TN.on(SLUG + '-auto', 'click', function () {
    if (!base) return;
    autoLevels();
    var set = function (id, v) { var e = TN.el(SLUG + '-' + id); if (e) e.value = String(v); };
    set('bright', 103); set('contrast', 112); set('sat', 118); set('sharp', 45);
    render();
  });
  TN.on(SLUG + '-reset', 'click', function () {
    ['bright', 'contrast', 'sat'].forEach(function (id) { var e = TN.el(SLUG + '-' + id); if (e) e.value = '100'; });
    var sh = TN.el(SLUG + '-sharp'); if (sh) sh.value = '0';
    // restore original pixels
    var f = TN.el(SLUG + '-file');
    if (f && f.files && f.files[0]) {
      TN.readAsDataURL(f.files[0]).then(function (u) { return TN.loadImage(u); }).then(function (im) {
        var s = Math.min(1, MAXDIM / Math.max(im.naturalWidth, im.naturalHeight));
        base.width = Math.max(1, Math.round(im.naturalWidth * s));
        base.height = Math.max(1, Math.round(im.naturalHeight * s));
        base.getContext('2d').drawImage(im, 0, 0, base.width, base.height);
        render();
      });
    } else render();
  });
  TN.on(SLUG + '-dl', 'click', function () {
    if (!base || !canvas) return;
    canvas.toBlob(function (b) { if (b) TN.download(b, 'enhanced-photo.jpg'); }, 'image/jpeg', 0.92);
  });
})();