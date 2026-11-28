(function () {
  'use strict';
  var SLUG = 'logo-maker';
  var canvas = TN.el(SLUG + '-canvas');
  function v(id) { var e = TN.el(SLUG + '-' + id); return e ? e.value : ''; }
  function draw(ctx, S) {
    var name = v('name') || 'BRAND';
    var tag = v('tag') || '';
    var icon = v('icon');
    var font = v('font') || 'sans-serif';
    var layout = v('layout');
    var tcol = v('tcolor') || '#00e676';
    var transparent = TN.el(SLUG + '-transparent') && TN.el(SLUG + '-transparent').checked;
    ctx.clearRect(0, 0, S, S);
    if (!transparent) { ctx.fillStyle = v('bgcolor') || '#060805'; ctx.fillRect(0, 0, S, S); }
    ctx.fillStyle = tcol;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    function fitSize(text, weight, maxW, start) {
      var size = start;
      ctx.font = weight + ' ' + size + 'px ' + font;
      while (ctx.measureText(text).width > maxW && size > 12) { size -= 4; ctx.font = weight + ' ' + size + 'px ' + font; }
      return size;
    }
    if (layout === 'left' && icon) {
      var isz = S * 0.34;
      ctx.font = isz + 'px sans-serif';
      ctx.textAlign = 'left';
      var nameSize = fitSize(name.toUpperCase(), '700', S * 0.58, S * 0.15);
      var nameW = ctx.measureText(name.toUpperCase()).width;
      var totalW = S * 0.2 + nameW;
      var startX = (S - totalW) / 2;
      ctx.textAlign = 'center';
      ctx.font = isz + 'px sans-serif';
      ctx.fillText(icon, startX + S * 0.1, S * 0.47);
      ctx.textAlign = 'left';
      ctx.font = '700 ' + nameSize + 'px ' + font;
      ctx.fillText(name.toUpperCase(), startX + S * 0.2, tag ? S * 0.44 : S * 0.5);
      if (tag) {
        ctx.font = '600 ' + Math.round(nameSize * 0.34) + 'px ' + font;
        ctx.globalAlpha = 0.75;
        ctx.fillText(tag.toUpperCase().split('').join('  '), startX + S * 0.2, S * 0.44 + nameSize * 0.72);
        ctx.globalAlpha = 1;
      }
      ctx.textAlign = 'center';
    } else {
      var cy = tag ? S * 0.44 : S * 0.5;
      if (icon) {
        ctx.font = (S * 0.3) + 'px sans-serif';
        ctx.fillText(icon, S / 2, S * 0.28);
        cy = S * 0.58;
      }
      var ns = fitSize(name.toUpperCase(), '700', S * 0.86, S * 0.17);
      ctx.font = '700 ' + ns + 'px ' + font;
      ctx.fillText(name.toUpperCase(), S / 2, cy);
      if (tag) {
        ctx.font = '600 ' + Math.round(ns * 0.32) + 'px ' + font;
        ctx.globalAlpha = 0.78;
        ctx.fillText(tag.toUpperCase().split('').join('  '), S / 2, cy + ns * 0.78);
        ctx.globalAlpha = 1;
      }
    }
  }
  function render() { if (canvas) draw(canvas.getContext('2d'), canvas.width); }
  ['name', 'tag', 'icon', 'font', 'layout', 'tcolor', 'bgcolor', 'transparent'].forEach(function (k) {
    TN.on(SLUG + '-' + k, 'input', render);
    TN.on(SLUG + '-' + k, 'change', render);
  });
  TN.on(SLUG + '-dl', 'click', function () {
    var size = parseInt(v('size') || '1024', 10);
    var c = document.createElement('canvas');
    c.width = size; c.height = size;
    draw(c.getContext('2d'), size);
    c.toBlob(function (b) { if (b) TN.download(b, 'logo.png'); }, 'image/png');
  });
  render();
})();