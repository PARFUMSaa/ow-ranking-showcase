/* ==========================================================================
   Intro variant 18 — EVA-UI Emergency (非常事態) wall
   EVA-UI — MIT — https://www.ff.bio/ui/evangelion/components/emergency

   The hex-wall builder now lives in index.html (window.evaEmergencyBuildWall)
   so the Christmas profile Emergency takeover never depends on this external
   file being fresh. This file only mounts the intro wall and keeps it sized
   for the viewport.
   ========================================================================== */
(function () {
  'use strict';

  var wall = document.querySelector('#owIntro .iv18 .eu-emg-wall');
  if (!wall || typeof window.evaEmergencyBuildWall !== 'function') return;

  var IGNITE = 2000;   /* ms for the wall to fill */
  var SETTLE = 240;    /* the dock arrives this long after the wall is full */
  var root = wall.closest('.eu-emg');
  if (root) root.style.setProperty('--emg-full', (IGNITE + SETTLE) + 'ms');

  window.evaEmergencyBuildWall(wall, IGNITE);
  window.addEventListener('resize', function () { window.evaEmergencyBuildWall(wall, IGNITE); });
})();
