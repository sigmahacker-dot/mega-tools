(function () {
  'use strict';
  var SLUG = 'qibla-direction-finder';
  var ERR = SLUG + '-error';
  var KAABA_LAT = 21.4225, KAABA_LNG = 39.8262;
  var bearing = null, liveOn = false;
  function rad(d) { return d * Math.PI / 180; }
  function deg(r) { return r * 180 / Math.PI; }
  function compute(lat, lng) {
    var f1 = rad(lat), f2 = rad(KAABA_LAT), dl = rad(KAABA_LNG - lng);
    var y = Math.sin(dl);
    var x = Math.cos(f1) * Math.tan(f2) - Math.sin(f1) * Math.cos(dl);
    var b = (deg(Math.atan2(y, x)) + 360) % 360;
    var dLat = rad(KAABA_LAT - lat), dLng = rad(KAABA_LNG - lng);
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(rad(lat)) * Math.cos(rad(KAABA_LAT)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    var dist = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return { bearing: b, dist: dist };
  }
  var POINTS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  function showArrow(angle) {
    var a = TN.el(SLUG + '-arrow');
    if (a) a.style.transform = 'translate(-50%,-58%) rotate(' + (angle - 90) + 'deg)';
  }
  function onOrient(e) {
    if (bearing == null) return;
    var heading = null;
    if (typeof e.webkitCompassHeading === 'number') heading = e.webkitCompassHeading;
    else if (e.absolute && typeof e.alpha === 'number') heading = 360 - e.alpha;
    else if (typeof e.alpha === 'number') heading = 360 - e.alpha;
    if (heading == null) return;
    showArrow(bearing - heading);
  }
  TN.on(SLUG + '-go', 'click', function () {
    TN.clearErr(ERR);
    if (!navigator.geolocation) { TN.setErr(ERR, 'Your browser does not support location.'); return; }
    navigator.geolocation.getCurrentPosition(function (p) {
      var r = compute(p.coords.latitude, p.coords.longitude);
      bearing = r.bearing;
      TN.el(SLUG + '-bearing').textContent = r.bearing.toFixed(1) + '°';
      TN.el(SLUG + '-point').textContent = POINTS[Math.round(r.bearing / 22.5) % 16];
      TN.el(SLUG + '-dist').textContent = Math.round(r.dist).toLocaleString('en-US') + ' km';
      showArrow(r.bearing);
      var live = TN.el(SLUG + '-live');
      if (live && typeof DeviceOrientationEvent !== 'undefined') TN.show(live);
    }, function () {
      TN.setErr(ERR, 'Location permission was denied, so the Qibla direction cannot be calculated.');
    });
  });
  TN.on(SLUG + '-live', 'click', function () {
    var btn = TN.el(SLUG + '-live');
    function start() {
      if (liveOn) {
        window.removeEventListener('deviceorientation', onOrient);
        liveOn = false;
        if (btn) btn.textContent = '🧭 Start live compass';
      } else {
        window.addEventListener('deviceorientation', onOrient);
        liveOn = true;
        if (btn) btn.textContent = '🧭 Stop live compass';
      }
    }
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then(function (res) {
        if (res === 'granted') start();
        else TN.setErr(ERR, 'Compass permission was denied.');
      }).catch(function () { TN.setErr(ERR, 'Compass is not available on this device.'); });
    } else start();
  });
})();