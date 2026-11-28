(function () {
  'use strict';
  var SLUG = 'video-trimmer';
  var ERR = SLUG + '-error';
  var file = null, url = null, dur = 0, busy = false, previewing = false;
  var video = TN.el(SLUG + '-video');
  function setStatus(t) { var s = TN.el(SLUG + '-status'); if (s) s.textContent = t || ''; }
  function setProg(p) {
    var bar = TN.el(SLUG + '-bar');
    if (bar) bar.style.width = Math.round(Math.max(0, Math.min(1, p)) * 100) + '%';
    var w = TN.el(SLUG + '-progress');
    if (w) w.classList.toggle('hidden', !(p > 0 && p < 1));
  }
  function times() {
    var s = parseFloat((TN.el(SLUG + '-start') || {}).value);
    var e = parseFloat((TN.el(SLUG + '-end') || {}).value);
    if (isNaN(s) || s < 0) s = 0;
    if (isNaN(e) || e <= s) e = dur || s + 1;
    if (dur && e > dur) e = dur;
    return { s: s, e: e };
  }
  function pickMime() {
    var cands = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'];
    for (var i = 0; i < cands.length; i++) {
      try { if (window.MediaRecorder && MediaRecorder.isTypeSupported(cands[i])) return cands[i]; } catch (e) {}
    }
    return '';
  }
  TN.on(SLUG + '-file', 'change', function () {
    var f = TN.el(SLUG + '-file').files && TN.el(SLUG + '-file').files[0];
    file = f || null;
    TN.clearErr(ERR);
    if (!file) return;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(file);
    if (video) { video.src = url; TN.show(video); }
    setStatus('Selected: ' + file.name + ' (' + TN.fmtBytes(file.size) + ')');
  });
  if (video) {
    video.addEventListener('loadedmetadata', function () {
      dur = video.duration || 0;
      var m = TN.el(SLUG + '-meta');
      if (m) m.textContent = 'Duration: ' + dur.toFixed(1) + ' seconds · ' + video.videoWidth + '×' + video.videoHeight;
      var e = TN.el(SLUG + '-end'); if (e) e.value = dur.toFixed(1);
      var p = TN.el(SLUG + '-preview'), x = TN.el(SLUG + '-export');
      if (p) p.disabled = false; if (x) x.disabled = false;
    });
    video.addEventListener('timeupdate', function () {
      if (previewing && dur) {
        var t = times();
        if (video.currentTime >= t.e) { video.pause(); previewing = false; }
      }
    });
  }
  TN.on(SLUG + '-preview', 'click', function () {
    if (!video || !url) return;
    var t = times();
    previewing = true;
    video.currentTime = t.s;
    video.play();
  });
  TN.on(SLUG + '-export', 'click', function () {
    if (busy || !file || !url) return;
    TN.clearErr(ERR);
    if (typeof MediaRecorder === 'undefined') { TN.setErr(ERR, 'Your browser does not support MediaRecorder. Try Chrome, Edge or Firefox.'); return; }
    var ACtor = window.AudioContext || window.webkitAudioContext;
    if (!ACtor) { TN.setErr(ERR, 'Your browser does not support Web Audio, needed for the audio track.'); return; }
    var t = times();
    if (t.e - t.s < 0.2) { TN.setErr(ERR, 'Please choose a segment of at least 0.2 seconds.'); return; }
    busy = true;
    var btn = TN.el(SLUG + '-export');
    if (btn) btn.disabled = true;
    setProg(0.02);
    setStatus('Preparing…');
    var v = document.createElement('video');
    v.playsInline = true; v.preload = 'auto'; v.src = url;
    function fail(msg) {
      TN.setErr(ERR, msg); setStatus(''); setProg(0);
      busy = false; if (btn) btn.disabled = false;
    }
    v.addEventListener('loadedmetadata', function () {
      var vw = v.videoWidth || 1280, vh = v.videoHeight || 720;
      var scale = Math.min(1, 1280 / vw);
      var W = Math.max(2, Math.round(vw * scale)), H = Math.max(2, Math.round(vh * scale));
      var canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = H;
      var ctx = canvas.getContext('2d');
      var actx = new ACtor();
      var resumeP = Promise.resolve();
      try { resumeP = actx.resume() || Promise.resolve(); } catch (e) {}
      resumeP.then(function () {
        var dest = actx.createMediaStreamDestination();
        try { var srcNode = actx.createMediaElementSource(v); srcNode.connect(dest); } catch (e) {}
        var cstream;
        try { cstream = canvas.captureStream(30); } catch (e) { fail('Your browser does not support canvas capture.'); return; }
        var combined = new MediaStream(cstream.getVideoTracks().concat(dest.stream.getAudioTracks()));
        var mime = pickMime();
        var rec;
        try { rec = new MediaRecorder(combined, mime ? { mimeType: mime, videoBitsPerSecond: 2500000 } : undefined); }
        catch (e) { fail('Could not start the recorder: ' + (e && e.message || e)); return; }
        var chunks = [];
        rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
        var stopped = new Promise(function (r) { rec.onstop = r; });
        var done = false;
        function finish() {
          if (done) return; done = true;
          try { v.pause(); } catch (e) {}
          if (rec.state !== 'inactive') rec.stop();
          stopped.then(function () {
            var blob = new Blob(chunks, { type: mime || 'video/webm' });
            TN.download(blob, 'trimmed-video.webm');
            setProg(0); setStatus('Done — your trimmed video has been downloaded (' + TN.fmtBytes(blob.size) + ').');
            busy = false; if (btn) btn.disabled = false;
            try { actx.close(); } catch (e) {}
          });
        }
        v.addEventListener('timeupdate', function () {
          setProg((v.currentTime - t.s) / (t.e - t.s));
          if (v.currentTime >= t.e) finish();
        });
        v.addEventListener('ended', finish);
        function draw() {
          if (done) return;
          try { ctx.drawImage(v, 0, 0, W, H); } catch (e) {}
          if (!v.ended) requestAnimationFrame(draw);
        }
        v.currentTime = t.s;
        v.addEventListener('seeked', function onSeek() {
          v.removeEventListener('seeked', onSeek);
          rec.start(250);
          setStatus('Trimming… keep this tab open.');
          v.play();
          draw();
        });
      }).catch(function (e) { fail('Audio setup failed: ' + (e && e.message || e)); });
    });
    v.addEventListener('error', function () { fail('Could not load that video file.'); });
  });
})();