/* Doublelight Atelier — scene registry.
   The six painters register themselves in load order; this file
   freezes the campaign order, adds the twin-side click points for
   differences that move (a ladder, a comet tail, a sign arrow),
   and sanity-checks that every hunt is fair: each difference sits
   inside the panel with a reachable click radius. */
(function () {
  'use strict';
  var K = window.DoublelightKit;
  var list = window.__DL_SCENE_LIST || [];

  /* Where a moved difference is clicked in the twin picture.
     Markers are drawn at (x, y) on the original and (x2, y2) on
     the twin, so the ring always lands on the changed thing. */
  var twinPoints = {
    'harbor:pennant-direction': [180, 302],
    'observatory:comet-tail': [512, 62],
    'library:ladder-position': [424, 280],
    'candyworks:sign-arrow': [212, 189]
  };

  list.forEach(function (scene) {
    scene.diffs.forEach(function (diff) {
      var twin = twinPoints[scene.id + ':' + diff.id];
      diff.x2 = twin ? twin[0] : diff.x;
      diff.y2 = twin ? twin[1] : diff.y;
      diff.x = Math.max(14, Math.min(K.PANEL_W - 14, diff.x));
      diff.y = Math.max(14, Math.min(K.PANEL_H - 14, diff.y));
      diff.x2 = Math.max(14, Math.min(K.PANEL_W - 14, diff.x2));
      diff.y2 = Math.max(14, Math.min(K.PANEL_H - 14, diff.y2));
      diff.r = Math.max(26, diff.r || 34);
    });
    scene.total = scene.diffs.length;
  });

  window.DoublelightScenes = list;
})();
