(function () {
  'use strict';
  var SLUG = 'lucky-number-checker';
  var ERR = SLUG + '-error';
  var COLORS = { 1: 'Gold', 2: 'Silver white', 3: 'Yellow', 4: 'Smoky grey', 5: 'Light green', 6: 'Sky blue', 7: 'Sea green', 8: 'Dark blue', 9: 'Crimson red' };
  var DAYS = { 1: 'Sunday', 2: 'Monday', 3: 'Thursday', 4: 'Saturday', 5: 'Wednesday', 6: 'Friday', 7: 'Monday', 8: 'Saturday', 9: 'Tuesday' };
  var STONES = { 1: 'Ruby', 2: 'Pearl', 3: 'Yellow sapphire', 4: 'Hessonite', 5: 'Emerald', 6: 'Diamond', 7: 'Cat\'s eye', 8: 'Blue sapphire', 9: 'Coral' };
  var NOTES = {
    1: 'A natural leader — independent, driven and happiest when setting the direction.',
    2: 'A peacemaker — gentle, intuitive and gifted at bringing people together.',
    3: 'A creative spark — expressive, optimistic and full of ideas worth sharing.',
    4: 'A builder — practical, loyal and unstoppable once a plan is in place.',
    5: 'A free spirit — curious, energetic and always ready for the next adventure.',
    6: 'A nurturer — warm, responsible and the person everyone trusts.',
    7: 'A thinker — analytical, spiritual and drawn to life\'s deeper questions.',
    8: 'A powerhouse — ambitious and business-minded, built for big goals.',
    9: 'A humanitarian — compassionate, wise and happiest when helping others.'
  };
  function reduce(n, keepMaster) {
    while (n > 9) {
      if (keepMaster && (n === 11 || n === 22)) break;
      var s = 0, t = n;
      while (t > 0) { s += t % 10; t = Math.floor(t / 10); }
      n = s;
    }
    return n;
  }
  TN.on(SLUG + '-go', 'click', function () {
    TN.clearErr(ERR);
    var name = (TN.el(SLUG + '-name') || {}).value || '';
    var dob = (TN.el(SLUG + '-dob') || {}).value || '';
    if (!name.trim()) { TN.setErr(ERR, 'Please enter your name.'); return; }
    if (!dob) { TN.setErr(ERR, 'Please enter your date of birth.'); return; }
    var digits = dob.replace(/\D/g, '');
    var sum = 0;
    for (var i = 0; i < digits.length; i++) sum += parseInt(digits[i], 10);
    var lifeRaw = reduce(sum, true);
    var life = lifeRaw > 9 ? reduce(lifeRaw, false) : lifeRaw;
    var nameSum = 0;
    var letters = name.toUpperCase().replace(/[^A-Z]/g, '');
    for (var j = 0; j < letters.length; j++) nameSum += ((letters.charCodeAt(j) - 65) % 9) + 1;
    var nameNum = reduce(nameSum, false);
    var lucky = reduce(life + nameNum, false);
    TN.el(SLUG + '-lucky').textContent = String(lucky);
    TN.el(SLUG + '-life').textContent = lifeRaw > 9 ? lifeRaw + ' (master number)' : String(life);
    TN.el(SLUG + '-namenum').textContent = String(nameNum);
    TN.el(SLUG + '-color').textContent = COLORS[lucky];
    TN.el(SLUG + '-day').textContent = DAYS[lucky];
    TN.el(SLUG + '-stone').textContent = STONES[lucky];
    TN.el(SLUG + '-note').textContent = NOTES[lucky];
    TN.show(SLUG + '-result');
  });
})();