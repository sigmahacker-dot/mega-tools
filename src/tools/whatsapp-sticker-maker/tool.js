(function () {
  'use strict';
  var SLUG = 'whatsapp-sticker-maker';
  var img = null;
  var canvas = TN.el(SLUG + '-canvas');
  function draw() {
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);
    var bg = TN.el(SLUG + '-bg');
    var round = TN.el(SLUG + '-round');
    ctx.save();
    if (round && round.checked) {
      ctx.beginPath();
      var r = 64;
      ctx.moveTo(r, 0); ctx.lineTo(512 - r, 0); ctx.arcTo(512, 0, 512, r, r); ctx.lineTo(512, 512 - r);
      ctx.arcTo(512, 512, 512 - r, 512, r); ctx.lineTo(r, 512); ctx.arcTo(0, 512, 0, 512 - r, r);
      ctx.lineTo(0, r); ctx.arcTo(0, 0, r, 0, r); ctx.closePath(); ctx.clip();
    }
    if (bg && bg.value !== 'transparent') { ctx.fillStyle = bg.value; ctx.fillRect(0, 0, 512, 512); }
    if (img) {
      var pad = TN.el(SLUG + '-pad');
      var p = pad ? parseInt(pad.value, 10) || 0 : 0;
      var avail = 512 - p * 2;
      var s = Math.min(avail / img.naturalWidth, avail / img.naturalHeight);
      var dw = img.naturalWidth * s, dh = img.naturalHeight * s;
      ctx.drawImage(img, (512 - dw) / 2, (512 - dh) / 2, dw, dh);
    }
    ctx.restore();
  }
  TN.on(SLUG + '-file', 'change', function () {
    var f = TN.el(SLUG + '-file').files && TN.el(SLUG + '-file').files[0];
    if (!f) return;
    TN.clearErr(SLUG + '-error');
    TN.readAsDataURL(f).then(function (u) { return TN.loadImage(u); }).then(function (im) {
      img = im; TN.show(canvas);
      var b = TN.el(SLUG + '-dl'); if (b) b.disabled = false;
      draw();
    }).catch(function () { TN.setErr(SLUG + '-error', 'Could not load that image. Please try a JPG or PNG.'); });
  });
  ['pad', 'bg', 'round'].forEach(function (k) {
    TN.on(SLUG + '-' + k, 'input', draw);
    TN.on(SLUG + '-' + k, 'change', draw);
  });
  TN.on(SLUG + '-dl', 'click', function () {
    if (!img || !canvas) return;
    if (canvas.toBlob) {
      canvas.toBlob(function (b) {
        if (b) TN.download(b, 'whatsapp-sticker.webp');
        else TN.setErr(SLUG + '-error', 'Your browser could not create a WebP file.');
      }, 'image/webp', 0.92);
    }
  });
})();