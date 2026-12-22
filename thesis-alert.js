/* ==========================================================================
   卒研最終発表アラート — カウントダウン
   - 7-segment digits follow EVA-UI's EvaCountdownDigits (MIT)
     https://www.ff.bio/ui/evangelion/components/countdown
   - Deadline: 2027-01-23 08:50 JST (the label in the page says the same)
   - The two Alert Flash banners are static markup in index.html.
   ========================================================================== */
(function () {
  'use strict';

  var DEADLINE = new Date('2027-01-23T08:50:00+09:00').getTime();

  /* Same polygons and bit masks as EVA-UI's components/evangelion/seven-seg.tsx */
  var DIGIT_MAP = {
    '0': 0b0111111, '1': 0b0000110, '2': 0b1011011, '3': 0b1001111,
    '4': 0b1100110, '5': 0b1101101, '6': 0b1111101, '7': 0b0000111,
    '8': 0b1111111, '9': 0b1101111
  };
  var SEG_POLYS = [
    '8,2 48,2 40,14 16,14',
    '51,5 54,10 54,46 47,49 41,42 42,16',
    '47,51 54,54 54,90 51,95 42,84 41,58',
    '16,86 40,86 48,98 8,98',
    '9,51 15,58 14,84 5,95 2,90 2,54',
    '5,5 14,16 15,42 9,49 2,46 2,10',
    '11,50 18,43 38,43 45,50 38,57 18,57'
  ];
  /* DAYS : HOURS : MINUTES : SECONDS — two digits each, three colons */
  var XS = [[6, 66], [142, 202], [278, 338], [414, 474]];
  var COLON_X = [124, 260, 396];

  var svg = document.getElementById('thesisCountdownSvg');
  var chassis = document.getElementById('thesisCountdown');
  var leftLabel = document.querySelector('[data-thesis-left]');
  if (!svg || !chassis) return;

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function digitGroup(ch, x) {
    var mask = DIGIT_MAP[ch] || 0;
    var out = '<g transform="translate(' + x + ',0)">';
    for (var i = 0; i < 7; i++) {
      out += '<polygon points="' + SEG_POLYS[i] + '" class="' +
        ((mask & (1 << i)) ? 'eu-7seg-on' : 'eu-7seg-off') + '"/>';
    }
    return out + '</g>';
  }
  function colonGroup(x) {
    return '<g transform="translate(' + x + ',0)">' +
      '<circle cx="9" cy="31" r="5.2" class="eu-7seg-on"/>' +
      '<circle cx="9" cy="69" r="5.2" class="eu-7seg-on"/></g>';
  }

  var lastKey = '';
  function tick() {
    var ms = DEADLINE - Date.now();
    var expired = ms <= 0;
    var total = expired ? 0 : Math.ceil(ms / 1000);
    var d = Math.floor(total / 86400);
    var h = Math.floor((total % 86400) / 3600);
    var m = Math.floor((total % 3600) / 60);
    var s = total % 60;
    var key = pad2(d) + pad2(h) + pad2(m) + pad2(s);
    chassis.setAttribute('data-expired', expired ? 'true' : 'false');
    if (key === lastKey) return;
    lastKey = key;

    var parts = '';
    for (var g = 0; g < 4; g++) {
      parts += digitGroup(key.charAt(g * 2), XS[g][0]);
      parts += digitGroup(key.charAt(g * 2 + 1), XS[g][1]);
      if (g < 3) parts += colonGroup(COLON_X[g]);
    }
    svg.innerHTML = '<g transform="translate(8,2) skewX(-5)">' + parts + '</g>';
    svg.setAttribute('aria-label', expired
      ? '卒研最終発表の締め切りを迎えました'
      : '卒研最終発表まで残り ' + d + '日 ' + h + '時間 ' + m + '分 ' + s + '秒');
    if (leftLabel) {
      leftLabel.textContent = expired
        ? '締め切りを迎えました'
        : d + '日 ' + h + '時間 ' + m + '分 ' + s + '秒';
    }
  }

  /* POWER switch (内部 / 外部) — the same control as the EVA-UI countdown demo. */
  var boxes = Array.prototype.slice.call(document.querySelectorAll('#thesisAlert .eu-cd-power-box'));
  boxes.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.getAttribute('data-lit') === 'true') return;
      chassis.setAttribute('data-power', btn.getAttribute('data-power') || 'internal');
      boxes.forEach(function (b) {
        var lit = b === btn;
        b.setAttribute('data-lit', lit ? 'true' : 'false');
        b.setAttribute('aria-pressed', lit ? 'true' : 'false');
      });
    });
  });

  tick();
  setInterval(tick, 200);
})();
