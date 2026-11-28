(function () {
  'use strict';
  var SLUG = 'prayer-times';
  var ERR = SLUG + '-error';
  var NAMES = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  var current = null; // [{name, date}]
  var timer = null;
  function fmtTime(d) {
    var h = d.getHours(), m = d.getMinutes();
    var ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return h + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
  }
  function render(data) {
    var t = data.timings;
    var now = new Date();
    current = NAMES.map(function (n) {
      var parts = String(t[n]).split(' ')[0].split(':');
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate(), parseInt(parts[0], 10), parseInt(parts[1], 10));
      return { name: n, date: d };
    });
    var rows = TN.el(SLUG + '-rows');
    if (rows) {
      rows.innerHTML = current.map(function (p) {
        return '<tr><th scope="row">' + p.name + '</th><td>' + fmtTime(p.date) + '</td></tr>';
      }).join('');
    }
    var dateEl = TN.el(SLUG + '-date');
    if (dateEl && data.date) {
      var hijri = data.date.hijri;
      dateEl.textContent = data.date.readable + (hijri ? ' · ' + hijri.day + ' ' + hijri.month.en + ' ' + hijri.year + ' AH' : '');
    }
    tick();
    if (timer) clearInterval(timer);
    timer = setInterval(tick, 20000);
  }
  function tick() {
    if (!current) return;
    var now = new Date();
    var next = null;
    for (var i = 0; i < current.length; i++) {
      if (current[i].date > now && current[i].name !== 'Sunrise') { next = current[i]; break; }
    }
    if (!next) {
      var fajr = current[0];
      var tmr = new Date(fajr.date.getTime() + 86400000);
      next = { name: 'Fajr (tomorrow)', date: tmr };
    }
    var diff = Math.max(0, next.date - now);
    var hh = Math.floor(diff / 3600000), mm = Math.floor((diff % 3600000) / 60000);
    var nEl = TN.el(SLUG + '-next'), cEl = TN.el(SLUG + '-countdown');
    if (nEl) nEl.textContent = next.name + ' · ' + fmtTime(next.date);
    if (cEl) cEl.textContent = hh + 'h ' + mm + 'm';
  }
  function load(url) {
    TN.clearErr(ERR);
    fetch(url).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || j.code !== 200 || !j.data) throw new Error('bad');
      render(j.data);
    }).catch(function () {
      TN.setErr(ERR, 'Could not fetch prayer times. Check the city and country spelling and your connection.');
    });
  }
  function byCity() {
    var city = (TN.el(SLUG + '-city') || {}).value || 'Karachi';
    var country = (TN.el(SLUG + '-country') || {}).value || 'Pakistan';
    var method = (TN.el(SLUG + '-method') || {}).value || '1';
    var d = new Date();
    var dd = ('0' + d.getDate()).slice(-2) + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + d.getFullYear();
    load('https://api.aladhan.com/v1/timingsByCity/' + dd + '?city=' + encodeURIComponent(city) + '&country=' + encodeURIComponent(country) + '&method=' + method);
  }
  TN.on(SLUG + '-go', 'click', byCity);
  TN.on(SLUG + '-locate', 'click', function () {
    TN.clearErr(ERR);
    if (!navigator.geolocation) { TN.setErr(ERR, 'Your browser does not support location.'); return; }
    navigator.geolocation.getCurrentPosition(function (p) {
      var method = (TN.el(SLUG + '-method') || {}).value || '1';
      var ts = Math.floor(Date.now() / 1000);
      load('https://api.aladhan.com/v1/timings/' + ts + '?latitude=' + p.coords.latitude + '&longitude=' + p.coords.longitude + '&method=' + method);
    }, function () {
      TN.setErr(ERR, 'Location permission was denied. You can search by city instead.');
    });
  });
  byCity();
})();