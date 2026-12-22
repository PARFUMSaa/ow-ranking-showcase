/* ==========================================================================
   Intro variant 18 — EVA-UI Emergency (非常事態) wall
   Port of the EVA-UI Emergency wall layout (MIT)
   https://www.ff.bio/ui/evangelion/components/emergency
   - flat-top honeycomb of hex tiles, scattered ignition, same timing/grid
   - generates the wall once (and again on resize) for the current viewport
   - the intro control script selects / closes the variant
   ========================================================================== */
(function () {
  'use strict';

  var wall = document.querySelector('#owIntro .iv18 .eu-emg-wall');
  if (!wall) return;

  var IGNITE = 2000;   /* ms for the wall to fill */
  var SETTLE = 240;    /* the dock arrives this long after the wall is full */
  var FRAME = 40;      /* ignition lands on a 40 ms grid */
  var root = wall.closest('.eu-emg');
  if (root) root.style.setProperty('--emg-full', (IGNITE + SETTLE) + 'ms');

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var HH = 100 * Math.sqrt(3); /* hexagon height for a 200 wide plate */

  function hexSvg(size, h) {
    var hex = '50,0 150,0 200,' + (HH / 2).toFixed(1) + ' 150,' + HH.toFixed(1) +
      ' 50,' + HH.toFixed(1) + ' 0,' + (HH / 2).toFixed(1);
    var up = '100,' + (HH * 0.1).toFixed(1) + ' 130,' + (HH * 0.38).toFixed(1) +
      ' 70,' + (HH * 0.38).toFixed(1);
    var down = '70,' + (HH * 0.62).toFixed(1) + ' 130,' + (HH * 0.62).toFixed(1) +
      ' 100,' + (HH * 0.9).toFixed(1);
    return '<svg class="eu-hex" data-tone="red" data-ignite width="' + size.toFixed(1) +
      '" height="' + h.toFixed(1) + '" viewBox="0 0 200 ' + HH.toFixed(1) + '" aria-hidden="true">' +
      '<polygon class="eu-hex-plate" points="' + hex + '"/>' +
      '<polygon class="eu-hex-mark" points="' + up + '"/>' +
      '<polygon class="eu-hex-mark" points="' + down + '"/>' +
      '<text class="eu-hex-word" x="100" y="' + (HH / 2).toFixed(1) +
      '" text-anchor="middle" dominant-baseline="central" textLength="164" lengthAdjust="spacingAndGlyphs">EMERGENCY</text>' +
      '</svg>';
  }

  function build() {
    var vw = window.innerWidth, vh = window.innerHeight;
    if (!vw || !vh) return;
    var S = Math.max(96, Math.min(vw / 8.2, 210));
    var H = (S * HH) / 200;
    var gap = 0.05;
    var pitchY = H + S * gap;
    var pitchX = (pitchY * Math.sqrt(3)) / 2;
    var cols = Math.ceil(vw / pitchX / 2) + 1;
    var rows = Math.ceil(vh / pitchY / 2) + 1;
    var rand = mulberry32(1995);
    var tiles = [];
    var c, r;
    for (c = -cols; c <= cols; c++) {
      var drop = ((c % 2) + 2) % 2 ? pitchY / 2 : 0;
      for (r = -rows; r <= rows; r++) {
        var cx = vw / 2 + c * pitchX;
        var cy = vh / 2 + r * pitchY + drop;
        var x = cx - S / 2, y = cy - H / 2;
        if (x + S < 0 || y + H < 0 || x > vw || y > vh) continue;
        tiles.push({ x: x, y: y, hi: (0.95 + rand() * 0.05).toFixed(2) });
      }
    }

    /* scatter: a handful of cluster seeds; a tile's turn comes from its
       distance to the nearest seed (same as EVA-UI) */
    var seeds = [];
    for (var s = 0; s < 7; s++) seeds.push([rand(), rand()]);
    var scored = tiles.map(function (t) {
      var nx = (t.x + S / 2) / vw;
      var ny = (t.y + H / 2) / vh;
      var d = 1e9;
      for (var k = 0; k < seeds.length; k++) {
        var dx = nx - seeds[k][0];
        var dy = (ny - seeds[k][1]) * (vh / vw);
        var dd = Math.sqrt(dx * dx + dy * dy);
        if (dd < d) d = dd;
      }
      return { t: t, score: d * 2.4 + rand() * 0.35 };
    }).sort(function (a, b) { return a.score - b.score; });

    var n = scored.length;
    var html = '';
    for (var i = 0; i < n; i++) {
      var t = scored[i].t;
      var u = n > 1 ? i / (n - 1) : 0;
      var delay = Math.round((IGNITE * Math.pow(u, 0.62)) / FRAME) * FRAME;
      html += '<div class="eu-emg-tile" style="left:' + t.x.toFixed(1) + 'px;top:' + t.y.toFixed(1) +
        'px;--emg-d:' + delay + 'ms;--emg-hi:' + t.hi + '">' + hexSvg(S, H) + '</div>';
    }
    wall.innerHTML = html;
  }

  build();
  window.addEventListener('resize', build);
})();
