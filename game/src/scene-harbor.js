/* Scene 1 — Dawn Harbour. Easiest hunt: ten fair changes, most of
   them shape, count or direction rather than loud colour swaps.
   paint(ctx, alt): alt is a Set of difference ids planted in the
   twin; the original is painted with an empty set. Seeded scatter
   keeps everything else identical between the two pictures. */
(function () {
  'use strict';
  var K = window.DoublelightKit;
  var W = K.PANEL_W, H = K.PANEL_H;

  function house(ctx, rng, x, baseY, w, h, wall, roof, opts) {
    opts = opts || {};
    K.fillRect(ctx, x, baseY - h, w, h, K.verticalGradient(ctx, baseY - h, baseY,
      [[0, wall], [1, K.shade(wall, -30)]]));
    K.brickTexture(ctx, rng, x, baseY - h, w, h, 'rgba(30,20,50,0.13)', 17);
    K.poly(ctx, [[x - 7, baseY - h], [x + w + 7, baseY - h], [x + w / 2, baseY - h - 34]], roof);
    K.poly(ctx, [[x - 7, baseY - h], [x + w / 2, baseY - h - 34], [x + w / 2, baseY - h]],
      'rgba(255,255,255,0.14)');
    if (opts.chimney) {
      K.fillRect(ctx, x + w - 18, baseY - h - 34, 12, 26, '#7a4a4a');
      K.fillRect(ctx, x + w - 20, baseY - h - 38, 16, 6, '#5d3636');
      for (var s = 0; s < 3; s++) {
        K.ellipse(ctx, x + w - 10 + s * 7, baseY - h - 48 - s * 13,
          7 + s * 3.4, 5 + s * 2.2, 'rgba(255,244,230,' + (0.55 - s * 0.14) + ')');
      }
    }
    var cols = Math.max(1, Math.floor(w / 34));
    for (var c = 0; c < cols; c++) {
      for (var r = 0; r < 2; r++) {
        var wx = x + 9 + c * ((w - 18) / cols);
        var wy = baseY - h + 14 + r * 40;
        if (r === 1 && c === Math.floor(cols / 2) && opts.door) continue;
        K.litWindow(ctx, wx, wy, 17, 24, {
          curtain: rng() > 0.55,
          silhouette: rng() > 0.82 ? (rng() > 0.5 ? 'cat' : 'plant') : null,
          flowerBox: r === 0 && rng() > 0.5
        });
      }
    }
    if (opts.door) {
      var dx = x + w / 2 - 11;
      K.roundRect(ctx, dx, baseY - 42, 22, 42, 9, opts.door);
      K.circle(ctx, dx + 16, baseY - 21, 2.6, '#ffd166');
      K.ellipse(ctx, dx + 11, baseY - 33, 6, 7, 'rgba(255,233,168,0.9)');
      K.fillRect(ctx, dx - 5, baseY - 3, 32, 4, '#3a2c50');
    }
  }

  function sailboat(ctx, x, waterY, s, o) {
    o = o || {};
    K.softShadow(ctx, x, waterY + 16 * s, 62 * s, 8 * s, 0.3);
    /* reflection */
    ctx.save();
    ctx.globalAlpha = 0.30;
    K.poly(ctx, [[x - 52 * s, waterY + 14 * s], [x + 52 * s, waterY + 14 * s],
      [x + 30 * s, waterY + 44 * s], [x - 30 * s, waterY + 44 * s]], o.hull || '#8a4a2e');
    K.poly(ctx, [[x, waterY + 12 * s], [x + 40 * s, waterY + 12 * s], [x, waterY + 52 * s]],
      '#fff2d8');
    ctx.restore();
    /* hull */
    K.poly(ctx, [[x - 58 * s, waterY - 6 * s], [x + 58 * s, waterY - 6 * s],
      [x + 40 * s, waterY + 16 * s], [x - 38 * s, waterY + 16 * s]],
      K.verticalGradient(ctx, waterY - 6 * s, waterY + 16 * s,
        [[0, o.hull || '#a85a34'], [1, K.shade(o.hull || '#a85a34', -42)]]));
    K.fillRect(ctx, x - 58 * s, waterY - 11 * s, 116 * s, 6 * s, o.trim || '#ffd166');
    for (var p = 0; p < 4; p++) {
      K.circle(ctx, x - 36 * s + p * 24 * s, waterY + 4 * s, 4.4 * s, '#ffe9a8');
      K.circle(ctx, x - 36 * s + p * 24 * s, waterY + 4 * s, 2.6 * s, '#5d7ea6');
    }
    /* mast + rigging */
    K.strokeLine(ctx, x, waterY - 8 * s, x, waterY - 128 * s, '#5d3a24', 4.4 * s);
    ctx.strokeStyle = 'rgba(40,30,60,0.55)'; ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.moveTo(x, waterY - 126 * s); ctx.lineTo(x - 56 * s, waterY - 8 * s);
    ctx.moveTo(x, waterY - 126 * s); ctx.lineTo(x + 56 * s, waterY - 8 * s);
    ctx.stroke();
    /* main sail with a sewn patch (difference: patch emblem) */
    var sailGrad = K.verticalGradient(ctx, waterY - 124 * s, waterY - 14 * s,
      [[0, '#fffaf0'], [1, '#f3ddba']]);
    K.poly(ctx, [[x + 4 * s, waterY - 122 * s], [x + 4 * s, waterY - 16 * s],
      [x + 52 * s, waterY - 16 * s]], sailGrad);
    ctx.strokeStyle = 'rgba(160,120,80,0.4)'; ctx.lineWidth = 1.6 * s;
    for (var seam = 1; seam < 4; seam++) {
      ctx.beginPath();
      ctx.moveTo(x + 4 * s, waterY - (122 - seam * 27) * s);
      ctx.lineTo(x + (4 + seam * 12) * s, waterY - (122 - seam * 27) * s);
      ctx.stroke();
    }
    var patchX = x + 22 * s, patchY = waterY - 52 * s;
    K.roundRect(ctx, patchX - 13 * s, patchY - 13 * s, 26 * s, 26 * s, 4 * s,
      o.patchCloth || '#e4572e');
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.6 * s;
    ctx.setLineDash([4 * s, 3.4 * s]);
    K.roundRectPath(ctx, patchX - 10.5 * s, patchY - 10.5 * s, 21 * s, 21 * s, 3 * s);
    ctx.stroke();
    ctx.setLineDash([]);
    if (o.patchEmblem === 'star') K.drawStar(ctx, patchX, patchY, 8 * s, '#fff6dd');
    else K.drawHeart(ctx, patchX, patchY, 6.4 * s, '#fff6dd');
    /* jib */
    K.poly(ctx, [[x - 4 * s, waterY - 116 * s], [x - 4 * s, waterY - 16 * s],
      [x - 46 * s, waterY - 16 * s]],
      K.verticalGradient(ctx, waterY - 116 * s, waterY - 16 * s,
        [[0, o.jib || '#ffd9a0'], [1, K.shade(o.jib || '#ffd9a0', -26)]]));
    /* pennant (difference: which way it flies) */
    var dir = o.pennantDir || 1;
    K.poly(ctx, [[x, waterY - 128 * s], [x + 30 * s * dir, waterY - 121 * s],
      [x, waterY - 113 * s]], o.pennant || '#c9372c');
    K.circle(ctx, x, waterY - 130 * s, 3.6 * s, '#ffd166');
    if (o.crates) {
      K.drawCrate(ctx, x - 44 * s, waterY - 26 * s, 26 * s, 18 * s,
        { contents: ['#ff8a5c', '#ffd166'], seed: 9 });
    }
  }

  function paint(ctx, alt) {
    var rng = K.makeRng(1013);
    /* --- sky --- */
    K.fillRect(ctx, 0, 0, W, 330, K.verticalGradient(ctx, 0, 330, [
      [0, '#3d2c6e'], [0.42, '#8c4a7d'], [0.74, '#e2703a'], [1, '#ffb45e']]));
    K.starField(ctx, rng, 0, 0, W, 120, 46);
    K.brushBand(ctx, rng, 0, 30, W, 250, ['#ffffff', '#ffd9a0', '#6e4a9e'], 60, 44, 0.10);
    /* sun (difference 1: triangular rays vs smooth halo) */
    var sunX = 508, sunY = 92;
    K.circle(ctx, sunX, sunY, 86, K.radialGlow(ctx, sunX, sunY, 86,
      'rgba(255,214,120,0.55)', 'rgba(255,214,120,0)'));
    if (!alt.has('sun-rays')) {
      ctx.fillStyle = 'rgba(255,190,84,0.9)';
      for (var ray = 0; ray < 12; ray++) {
        var a = (ray / 12) * Math.PI * 2 + 0.13;
        var a2 = a + 0.16;
        K.poly(ctx, [
          [sunX + Math.cos(a) * 40, sunY + Math.sin(a) * 40],
          [sunX + Math.cos(a2) * 40, sunY + Math.sin(a2) * 40],
          [sunX + Math.cos(a + 0.08) * 60, sunY + Math.sin(a + 0.08) * 60]],
          'rgba(255,190,84,0.9)');
      }
    } else {
      K.circle(ctx, sunX, sunY, 52, 'rgba(255,205,110,0.35)');
      K.circle(ctx, sunX, sunY, 46, 'rgba(255,220,150,0.30)');
    }
    K.circle(ctx, sunX, sunY, 38, K.verticalGradient(ctx, sunY - 38, sunY + 38,
      [[0, '#fff3c4'], [1, '#ffb45e']]));
    K.ellipse(ctx, sunX - 12, sunY - 14, 15, 9, 'rgba(255,255,255,0.65)', -0.4);
    K.cloudPuff(ctx, 150, 66, 1.05, 'rgba(255,224,214,0.92)', 'rgba(150,90,140,0.4)');
    K.cloudPuff(ctx, 352, 44, 0.78, 'rgba(255,214,200,0.85)', 'rgba(150,90,140,0.38)');
    K.cloudPuff(ctx, 516, 150, 0.66, 'rgba(255,206,180,0.8)', 'rgba(150,90,140,0.35)');
    K.cloudPuff(ctx, 74, 138, 0.6, 'rgba(255,214,200,0.75)', 'rgba(150,90,140,0.35)');
    /* gulls in the sky (difference 2: three vs two) */
    function skyGull(x, y, s) {
      ctx.strokeStyle = 'rgba(46,32,66,0.85)';
      ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 13 * s, y);
      ctx.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y - 1 * s);
      ctx.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
      ctx.stroke();
    }
    skyGull(128, 116, 1);
    skyGull(176, 92, 0.8);
    if (!alt.has('gull-count')) skyGull(152, 140, 0.66);
    skyGull(420, 70, 0.72);
    skyGull(452, 104, 0.55);

    /* --- far hills + town --- */
    K.poly(ctx, [[0, 318], [0, 252], [120, 222], [260, 248], [400, 218], [540, 244], [620, 228], [620, 318]],
      'rgba(74,52,110,0.75)');
    K.poly(ctx, [[0, 330], [0, 286], [170, 262], [360, 284], [620, 264], [620, 330]],
      'rgba(56,40,92,0.9)');
    var townBase = 348;
    house(ctx, rng, 128, townBase, 74, 96, '#7a5fa8', '#4a3577', { chimney: true, door: '#3a2c5e' });
    house(ctx, rng, 208, townBase, 66, 78, '#c96f4a', '#7a3b2e', { door: '#5d2c22' });
    house(ctx, rng, 280, townBase, 80, 104, '#4a7d9c', '#2e4a63', { chimney: true, door: '#24405a' });
    house(ctx, rng, 366, townBase, 62, 72, '#d9a441', '#8c5a1e', { door: '#6d4423' });
    house(ctx, rng, 434, townBase, 70, 92, '#9c4a6e', '#5e2c44', { chimney: true, door: '#4a2438' });
    /* clock tower (difference 4: the time) */
    K.fillRect(ctx, 528, 238, 52, 110, K.verticalGradient(ctx, 238, 348,
      [[0, '#8c6a4a'], [1, '#63482e']]));
    K.brickTexture(ctx, rng, 528, 238, 52, 110, 'rgba(30,20,10,0.25)', 14);
    K.poly(ctx, [[520, 240], [588, 240], [554, 196]], '#3a2c5e');
    K.strokeLine(ctx, 554, 196, 554, 178, '#2c2144', 3);
    K.poly(ctx, [[554, 178], [574, 183], [554, 189]], '#ffd166');
    K.circle(ctx, 554, 266, 21, '#fff6dd');
    ctx.strokeStyle = '#8a5a1e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(554, 266, 21, 0, Math.PI * 2); ctx.stroke();
    for (var tick = 0; tick < 12; tick++) {
      var ta = (tick / 12) * Math.PI * 2;
      K.strokeLine(ctx, 554 + Math.cos(ta) * 16.5, 266 + Math.sin(ta) * 16.5,
        554 + Math.cos(ta) * 19, 266 + Math.sin(ta) * 19, '#5d4423', 2);
    }
    var hourA = alt.has('clock-time') ? -Math.PI / 2 + (7.85 / 12) * Math.PI * 2
      : -Math.PI / 2 + (6.1 / 12) * Math.PI * 2;
    var minA = alt.has('clock-time') ? -Math.PI / 2 + (51 / 60) * Math.PI * 2
      : -Math.PI / 2 + (6 / 60) * Math.PI * 2;
    K.strokeLine(ctx, 554, 266, 554 + Math.cos(hourA) * 11, 266 + Math.sin(hourA) * 11, '#2c2144', 3.6);
    K.strokeLine(ctx, 554, 266, 554 + Math.cos(minA) * 16, 266 + Math.sin(minA) * 16, '#2c2144', 2.6);
    K.circle(ctx, 554, 266, 2.8, '#c9372c');
    K.litWindow(ctx, 545, 300, 18, 26, { panes: 1 });
    K.roundRect(ctx, 543, 326, 22, 22, 8, '#3a2c1e');

    /* lighthouse on the left point (difference 3: lamp-room window) */
    K.poly(ctx, [[0, 356], [118, 356], [96, 322], [16, 322]], '#4a3a63');
    K.brushBand(ctx, rng, 0, 320, 118, 34, ['#6e5a9e', '#33265a'], 16, 20, 0.25);
    var lhX = 56;
    for (var stripe = 0; stripe < 5; stripe++) {
      var sy = 330 - stripe * 34;
      var wTop = 40 - stripe * 3.4;
      var wBot = 40 - (stripe - 1) * 3.4;
      K.poly(ctx, [[lhX - wBot / 2, sy], [lhX + wBot / 2, sy],
        [lhX + wTop / 2, sy - 34], [lhX - wTop / 2, sy - 34]],
        stripe % 2 ? '#f4ead8' : '#c9372c');
      K.poly(ctx, [[lhX, sy], [lhX + wBot / 2, sy], [lhX + wTop / 2, sy - 34], [lhX, sy - 34]],
        'rgba(40,20,60,0.18)');
    }
    K.fillRect(ctx, lhX - 24, 152, 48, 9, '#2c2144');
    for (var rail = 0; rail < 7; rail++) {
      K.fillRect(ctx, lhX - 22 + rail * 7.4, 138, 2.6, 15, '#2c2144');
    }
    K.fillRect(ctx, lhX - 25, 136, 50, 4, '#2c2144');
    /* lamp room */
    K.circle(ctx, lhX, 122, 44, K.radialGlow(ctx, lhX, 122, 44,
      'rgba(255,226,150,0.5)', 'rgba(255,226,150,0)'));
    K.roundRect(ctx, lhX - 16, 106, 32, 32, 4, '#ffe9a8');
    ctx.strokeStyle = '#2c2144'; ctx.lineWidth = 3;
    ctx.strokeRect(lhX - 16, 106, 32, 32);
    ctx.beginPath();
    ctx.moveTo(lhX - 5.3, 106); ctx.lineTo(lhX - 5.3, 138);
    ctx.moveTo(lhX + 5.3, 106); ctx.lineTo(lhX + 5.3, 138);
    ctx.stroke();
    K.circle(ctx, lhX, 122, 7, '#fffbe8');
    K.poly(ctx, [[lhX - 21, 108], [lhX + 21, 108], [lhX, 82]], '#2c2144');
    K.circle(ctx, lhX, 79, 4, '#ffd166');
    /* small round window halfway up: lit in one twin, dark in the other */
    if (alt.has('lighthouse-window')) {
      K.circle(ctx, lhX, 212, 8, '#33265a');
      ctx.strokeStyle = '#f4ead8'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(lhX, 212, 8, 0, Math.PI * 2); ctx.stroke();
    } else {
      K.circle(ctx, lhX, 212, 10, K.radialGlow(ctx, lhX, 212, 10,
        'rgba(255,220,140,0.9)', 'rgba(255,220,140,0)'));
      K.circle(ctx, lhX, 212, 7.4, '#ffe9a8');
      ctx.strokeStyle = '#7a2c22'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(lhX, 212, 7.4, 0, Math.PI * 2); ctx.stroke();
      K.strokeLine(ctx, lhX - 7, 212, lhX + 7, 212, '#7a2c22', 2);
      K.strokeLine(ctx, lhX, 205, lhX, 219, '#7a2c22', 2);
    }
    K.roundRect(ctx, lhX - 9, 302, 18, 28, 8, '#33265a');
    K.circle(ctx, lhX + 5, 317, 2.2, '#ffd166');

    /* trees between houses */
    K.drawTree(ctx, 122, 350, 0.62, { seed: 21, fruit: '#ffb45e', fruitCount: 7 });
    K.drawTree(ctx, 512, 350, 0.58, { seed: 33, blossom: true });
    K.drawBush(ctx, 248, 352, 90, { seed: 8, flowers: ['#ff7d9c', '#ffd166'], flowerCount: 10 });
    K.drawBush(ctx, 452, 352, 80, { seed: 14, flowers: ['#c792ff', '#ffffff'], flowerCount: 9 });

    /* festival strings across the harbour front */
    K.bulbString(ctx, rng, 84, 168, 308, 196, 44, 11,
      ['rgb(255,209,102)', 'rgb(255,125,156)', 'rgb(140,220,255)', 'rgb(155,225,93)'], 5);
    K.bulbString(ctx, rng, 308, 196, 532, 172, 40, 11,
      ['rgb(255,158,94)', 'rgb(199,146,255)', 'rgb(255,209,102)', 'rgb(125,255,203)'], 5);
    /* pennant bunting on a pole (difference 5: one pennant's pattern) */
    K.fillRect(ctx, 305, 196, 6, 156, '#4a3220');
    K.circle(ctx, 308, 192, 5, '#ffd166');
    var pennantColors = ['#ff7d9c', '#ffd166', '#7dd3fc', '#9be15d', '#c792ff', '#ff9e5e'];
    for (var pf = 0; pf < 7; pf++) {
      var pt = pf / 6;
      var px = 308 + (452 - 308) * pt;
      var py = 200 + Math.sin(pt * Math.PI) * 30 + (196 - 200) * pt;
      ctx.strokeStyle = 'rgba(30,20,50,0.7)'; ctx.lineWidth = 1.6;
      if (pf > 0) {
        var qt = (pf - 1) / 6;
        ctx.beginPath();
        ctx.moveTo(308 + 144 * qt, 200 + Math.sin(qt * Math.PI) * 30 - 4 * qt);
        ctx.lineTo(px, py);
        ctx.stroke();
      }
      K.poly(ctx, [[px - 9, py], [px + 9, py], [px, py + 20]], pennantColors[pf % 6]);
      if (pf === 3) {
        if (alt.has('pennant-pattern')) {
          K.drawStar(ctx, px, py + 8, 5.4, '#fff6dd');
        } else {
          K.fillRect(ctx, px - 6.4, py + 5, 12.8, 3.4, 'rgba(255,255,255,0.85)');
          K.fillRect(ctx, px - 4.2, py + 11, 8.4, 3, 'rgba(255,255,255,0.85)');
        }
      }
    }

    /* --- water --- */
    K.fillRect(ctx, 0, 348, W, 128, K.verticalGradient(ctx, 348, 476, [
      [0, '#7a4a7d'], [0.35, '#4a4a8c'], [1, '#2c3a6e']]));
    /* sun path on the water */
    ctx.save();
    ctx.globalAlpha = 0.5;
    K.poly(ctx, [[468, 350], [548, 350], [578, 476], [438, 476]],
      K.verticalGradient(ctx, 350, 476, [[0, 'rgba(255,190,100,0.55)'], [1, 'rgba(255,190,100,0.02)']]));
    ctx.restore();
    K.shimmerLines(ctx, rng, 0, 354, W, 116,
      ['#ffd9a0', '#ff9e7d', '#a8c8ff', '#ffffff'], 120);
    K.brushBand(ctx, rng, 0, 356, W, 112, ['#8c6ab0', '#3a4a8c'], 40, 52, 0.12);
    /* distant boats */
    sailboat(ctx, 452, 392, 0.52, { hull: '#5d4a8c', jib: '#c9b8ff', pennant: '#7dd3fc' });
    sailboat(ctx, 556, 420, 0.66, { hull: '#2e6e6a', jib: '#a8e6cf', pennant: '#ffd166' });
    /* hero sailboat (differences 6 patch emblem, 7 pennant direction) */
    sailboat(ctx, 196, 430, 1.06, {
      hull: '#a85a34', jib: '#ffd9a0', crates: true,
      patchEmblem: alt.has('sail-patch') ? 'star' : 'heart',
      pennantDir: alt.has('pennant-direction') ? -1 : 1
    });
    /* rowboat with lantern */
    K.poly(ctx, [[316, 448], [392, 448], [376, 466], [330, 466]], '#6d4423');
    K.fillRect(ctx, 316, 443, 76, 6, '#8a5a30');
    K.strokeLine(ctx, 372, 452, 402, 472, '#8a5a30', 4);
    K.ellipse(ctx, 404, 474, 9, 3.4, '#a06a33', 0.5);
    K.paperLantern(ctx, 336, 428, 11, '#ffb45e', 'dots', '#fff6dd');
    K.drawPerson(ctx, 360, 450, 0.62, {
      coat: '#2e7d8c', hat: 'beanie', hatColor: '#c9372c', scarf: '#ffd166', arms: 'hold'
    });
    /* buoys */
    [[96, 452], [486, 458], [596, 398]].forEach(function (b, i) {
      K.ellipse(ctx, b[0], b[1] + 8, 15, 4, 'rgba(255,255,255,0.35)');
      K.poly(ctx, [[b[0] - 10, b[1] + 6], [b[0] + 10, b[1] + 6], [b[0] + 6, b[1] - 12], [b[0] - 6, b[1] - 12]],
        i === 1 ? '#e4572e' : '#c9372c');
      K.fillRect(ctx, b[0] - 8.6, b[1] - 4, 17.2, 5, '#fff6dd');
      K.circle(ctx, b[0], b[1] - 15, 3.4, '#ffd166');
    });

    /* --- dock foreground --- */
    K.plankTexture(ctx, rng, 0, 476, W, 110, '#7a5230', true);
    K.fillRect(ctx, 0, 476, W, 7, '#5d3c20');
    K.brushBand(ctx, rng, 0, 486, W, 92, ['#a87a48', '#4a2e16'], 34, 60, 0.14);
    /* mooring posts + rope */
    [36, 300, 584].forEach(function (px) {
      K.fillRect(ctx, px - 8, 462, 16, 52, '#4a3220');
      K.ellipse(ctx, px, 462, 9, 4.6, '#6d4a2a');
      ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(px, 478, 9.5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(px, 486, 9.5, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.strokeStyle = 'rgba(201,168,106,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(36, 482); ctx.quadraticCurveTo(168, 508, 300, 482);
    ctx.quadraticCurveTo(442, 508, 584, 482);
    ctx.stroke();
    /* gulls perched on posts */
    K.drawBird(ctx, 36, 452, 0.92, { body: '#dfe9f2', belly: '#ffffff', crest: true });
    K.drawBird(ctx, 584, 452, 0.92, { body: '#dfe9f2', belly: '#ffffff', facing: -1 });
    /* crates, barrels (difference 10: a third small barrel) */
    K.drawCrate(ctx, 66, 522, 58, 44, { contents: ['#ff8a5c', '#ffb45e', '#ffd166'], seed: 4 });
    K.drawCrate(ctx, 84, 488, 44, 34, { contents: ['#9be15d', '#c9e88c'], seed: 6 });
    K.drawBarrel(ctx, 512, 506, 42, 60, {});
    K.drawBarrel(ctx, 552, 518, 36, 48, { wood: '#7a4a26', band: '#2e6e6a' });
    if (!alt.has('barrel-count')) {
      K.drawBarrel(ctx, 478, 526, 30, 40, { wood: '#96683a', band: '#8a2f4b' });
    }
    /* anchor sign */
    K.fillRect(ctx, 252, 500, 7, 52, '#4a3220');
    K.roundRect(ctx, 228, 466, 56, 42, 7, '#f4ead8');
    ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 3;
    K.roundRectPath(ctx, 228, 466, 56, 42, 7); ctx.stroke();
    ctx.strokeStyle = '#2e4a63'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(256, 478, 5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(256, 483); ctx.lineTo(256, 500); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(244, 490); ctx.lineTo(268, 490); ctx.stroke();
    ctx.beginPath(); ctx.arc(256, 492, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    /* lamp + people + cat */
    K.streetLamp(ctx, 148, 566, 0.94, {});
    K.drawPottedPlant(ctx, 182, 574, 0.9, { blooms: 5, bloomColor: '#ff7d9c', seed: 17 });
    K.drawPottedPlant(ctx, 440, 576, 0.82, { blooms: 4, bloomColor: '#c792ff', seed: 23 });
    /* fisherfolk: difference 9 is the tall one's hat */
    K.drawPerson(ctx, 402, 572, 1.02, {
      coat: '#2e6e6a', skin: '#c98a5e',
      hat: alt.has('fisher-hat') ? 'wide' : 'cap',
      hatColor: alt.has('fisher-hat') ? '#e8c877' : '#c9372c',
      bandColor: '#2e6e6a', arms: 'point', facing: -1, beard: '#4a3428'
    });
    K.drawPerson(ctx, 458, 574, 0.86, {
      coat: '#e4572e', skin: '#f2c49b', hairStyle: 'bun', hair: '#2e1c14',
      carry: 'basket', scarf: '#ffd166'
    });
    K.drawPerson(ctx, 330, 576, 0.72, {
      coat: '#ffd166', skin: '#8a5a3a', hat: 'beanie', hatColor: '#7a4a9e',
      pomColor: '#ff7d9c', arms: 'wave'
    });
    /* cat on a crate (difference 8: tail up vs curled low) */
    K.drawCrate(ctx, 272, 536, 52, 38, { seed: 12 });
    K.drawCat(ctx, 296, 538, 0.96, {
      fur: '#3a3450', stripes: true, collar: '#c9372c',
      tail: alt.has('cat-tail') ? 'curl' : 'up', tailTip: '#f4ead8'
    });
    /* foreground framing: rigging ropes + leaves top corners */
    var leafRng = K.makeRng(77);
    for (var leaf = 0; leaf < 15; leaf++) {
      var lx = leafRng() * 130 - 18;
      var ly = leafRng() * 66 - 14;
      K.ellipse(ctx, lx, ly, 17, 8, leaf % 2 ? '#1f4a38' : '#2a5e46', leafRng() * 2.4);
      var rx = W - leafRng() * 130 + 18;
      var ry = leafRng() * 66 - 14;
      K.ellipse(ctx, rx, ry, 17, 8, leaf % 2 ? '#2a5e46' : '#1f4a38', leafRng() * 2.4);
    }
    K.applyGrainAndVignette(ctx);
  }

  window.__DL_SCENE_LIST = window.__DL_SCENE_LIST || [];
  window.__DL_SCENE_LIST.push({
    id: 'harbor',
    title: 'Dawn Harbour',
    subtitle: 'Scene 1 · the gentle hunt',
    minutes: 4,
    accent: '#ffb45e',
    paint: paint,
    diffs: [
      { id: 'sun-rays', x: 508, y: 92, r: 52, label: 'the sun lost its rays' },
      { id: 'gull-count', x: 152, y: 136, r: 34, label: 'one sky gull flew away' },
      { id: 'lighthouse-window', x: 56, y: 212, r: 30, label: 'the lighthouse window went dark' },
      { id: 'clock-time', x: 554, y: 266, r: 36, label: 'the tower clock tells another time' },
      { id: 'pennant-pattern', x: 380, y: 232, r: 32, label: 'a pennant traded stripes for a star' },
      { id: 'sail-patch', x: 219, y: 375, r: 36, label: 'the sail patch changed its emblem' },
      { id: 'pennant-direction', x: 210, y: 302, r: 38, label: 'the boat pennant flies the other way' },
      { id: 'cat-tail', x: 278, y: 512, r: 38, label: 'the harbour cat lowered its tail' },
      { id: 'fisher-hat', x: 402, y: 498, r: 36, label: 'the fisher swapped cap for a sun hat' },
      { id: 'barrel-count', x: 493, y: 546, r: 34, label: 'a small barrel rolled away' }
    ]
  });
})();
