/* Scene 3 — The Glasshouse. Eleven changes among the leaves:
   butterfly wings, hanging pots, a fountain statue, orchid blooms,
   a parrot's tail, a bench book, a sleeping cat and more. */
(function () {
  'use strict';
  var K = window.DoublelightKit;
  var W = K.PANEL_W, H = K.PANEL_H;

  function monsteraLeaf(ctx, x, y, s, angle, o) {
    o = o || {};
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.strokeStyle = '#1f6b45'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 60 * s); ctx.quadraticCurveTo(4 * s, 26 * s, 0, 0); ctx.stroke();
    var grad = K.verticalGradient(ctx, -52 * s, 6 * s, [[0, '#46a86b'], [1, '#1f6b45']]);
    K.ellipse(ctx, 0, -26 * s, 34 * s, 30 * s, grad);
    /* splits cut toward the midrib */
    ctx.strokeStyle = 'rgba(16,52,34,0.85)';
    ctx.lineWidth = 5 * s;
    var splits = o.splits == null ? 4 : o.splits;
    for (var i = 0; i < splits; i++) {
      var sy = -46 * s + i * 13 * s;
      ctx.beginPath(); ctx.moveTo(-33 * s, sy); ctx.lineTo(-9 * s, sy + 7 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(33 * s, sy + 5 * s); ctx.lineTo(9 * s, sy + 11 * s); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(190,240,200,0.7)'; ctx.lineWidth = 2.6 * s;
    ctx.beginPath(); ctx.moveTo(0, 2 * s); ctx.lineTo(0, -54 * s); ctx.stroke();
    K.ellipse(ctx, -13 * s, -38 * s, 11 * s, 6 * s, 'rgba(255,255,255,0.20)', -0.5);
    ctx.restore();
  }

  function palmFronds(ctx, x, y, s, o) {
    o = o || {};
    var rng = K.makeRng(o.seed || 9);
    ctx.lineCap = 'round';
    for (var i = 0; i < 9; i++) {
      var a = -Math.PI * (0.08 + i * 0.105);
      var len = (86 + rng() * 36) * s;
      var tipX = x + Math.cos(a) * len;
      var tipY = y + Math.sin(a) * len + 34 * s;
      ctx.strokeStyle = i % 2 ? '#2e8b57' : '#1f6b45';
      ctx.lineWidth = 5 * s;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.55, y + Math.sin(a) * len * 0.62 - 16 * s, tipX, tipY);
      ctx.stroke();
      ctx.lineWidth = 2.2 * s;
      for (var leaflet = 1; leaflet <= 5; leaflet++) {
        var t = leaflet / 6;
        var lx = x + (tipX - x) * t;
        var ly = y + (tipY - y) * t - Math.sin(t * Math.PI) * 18 * s;
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx + 13 * s, ly + 11 * s);
        ctx.moveTo(lx, ly);
        ctx.lineTo(lx - 13 * s, ly + 11 * s);
        ctx.stroke();
      }
    }
  }

  function butterfly(ctx, x, y, s, o) {
    o = o || {};
    var wing = o.wing || '#ff9e5e';
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(o.tilt || 0);
    [-1, 1].forEach(function (side) {
      K.ellipse(ctx, side * 13 * s, -8 * s, 14 * s, 9 * s,
        K.verticalGradient(ctx, -17 * s, 2 * s, [[0, K.shade(wing, 40)], [1, wing]]),
        side * -0.55);
      K.ellipse(ctx, side * 11 * s, 7 * s, 11 * s, 7.4 * s, K.shade(wing, -24), side * 0.5);
      if (o.spots) {
        K.circle(ctx, side * 16 * s, -11 * s, 3 * s, '#fff6dd');
        K.circle(ctx, side * 9 * s, -5 * s, 2.2 * s, '#fff6dd');
        K.circle(ctx, side * 12 * s, 8 * s, 2.4 * s, 'rgba(255,246,221,0.85)');
      }
      ctx.strokeStyle = 'rgba(60,30,60,0.55)'; ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.ellipse(side * 13 * s, -8 * s, 14 * s, 9 * s, side * -0.55, 0, Math.PI * 2);
      ctx.stroke();
    });
    K.ellipse(ctx, 0, 0, 3.6 * s, 13 * s, '#3a2c4a');
    K.circle(ctx, 0, -14 * s, 4 * s, '#3a2c4a');
    ctx.strokeStyle = '#3a2c4a'; ctx.lineWidth = 1.8 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -17 * s);
    ctx.quadraticCurveTo(-9 * s, -26 * s, -13 * s, -24 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -17 * s);
    ctx.quadraticCurveTo(9 * s, -26 * s, 13 * s, -24 * s); ctx.stroke();
    K.circle(ctx, -13 * s, -24 * s, 2.2 * s, '#3a2c4a');
    K.circle(ctx, 13 * s, -24 * s, 2.2 * s, '#3a2c4a');
    ctx.restore();
  }

  function hangingPot(ctx, x, topY, drop, o) {
    o = o || {};
    var y = topY + drop;
    ctx.strokeStyle = 'rgba(60,44,30,0.85)'; ctx.lineWidth = 2.2;
    [-13, 0, 13].forEach(function (off) {
      ctx.beginPath(); ctx.moveTo(x, topY); ctx.lineTo(x + off, y); ctx.stroke();
    });
    K.poly(ctx, [[x - 17, y], [x + 17, y], [x + 12, y + 24], [x - 12, y + 24]], o.pot || '#b0562f');
    K.fillRect(ctx, x - 18.5, y - 5, 37, 7, K.shade(o.pot || '#b0562f', -24));
    var rng = K.makeRng(o.seed || 4);
    for (var i = 0; i < 11; i++) {
      var a = -Math.PI / 2 + (rng() - 0.5) * 2.3;
      var len = 20 + rng() * 22;
      var tipX = x + Math.cos(a) * len;
      var tipY = y - 4 + Math.sin(a) * len * 0.8 + (Math.abs(Math.cos(a)) > 0.8 ? 16 : 0);
      ctx.strokeStyle = K.pick(rng, ['#2e8b57', '#46a86b', '#6fbf7f']);
      ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - 3);
      ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y - 8 + Math.sin(a) * len * 0.5, tipX, tipY);
      ctx.stroke();
      K.ellipse(ctx, tipX, tipY, 6, 3.2, K.pick(rng, ['#46a86b', '#8fd694']), a);
    }
    if (o.blooms) {
      for (var b = 0; b < o.blooms; b++) {
        K.circle(ctx, x + (rng() - 0.5) * 34, y - 12 - rng() * 16, 3.6, o.bloomColor || '#ff7d9c');
      }
    }
    return y + 24;
  }

  function orchidStem(ctx, x, y, blooms, color) {
    ctx.strokeStyle = '#2e7d4f'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 4, y - 52, x + 22, y - 78);
    ctx.stroke();
    for (var i = 0; i < blooms; i++) {
      var t = i / Math.max(1, blooms - 1);
      var bx = x + 8 + t * 30 + (i % 2 ? 7 : -5);
      var by = y - 46 - t * 40;
      for (var p = 0; p < 5; p++) {
        var pa = (p / 5) * Math.PI * 2 + 0.4;
        K.ellipse(ctx, bx + Math.cos(pa) * 6, by + Math.sin(pa) * 6, 6.4, 4.2, color, pa);
      }
      K.circle(ctx, bx, by, 3.4, '#ffd166');
      K.circle(ctx, bx, by + 2, 2, '#c9372c');
    }
    K.ellipse(ctx, x - 13, y - 6, 15, 5.4, '#2e8b57', -0.35);
    K.ellipse(ctx, x + 13, y - 4, 15, 5.4, '#46a86b', 0.35);
  }

  function paint(ctx, alt) {
    var rng = K.makeRng(3031);
    /* sky seen through glass */
    K.fillRect(ctx, 0, 0, W, 420, K.verticalGradient(ctx, 0, 420, [
      [0, '#a8d8f0'], [0.5, '#cdeecf'], [1, '#eef7d8']]));
    K.circle(ctx, 496, 84, 74, K.radialGlow(ctx, 496, 84, 74,
      'rgba(255,244,190,0.75)', 'rgba(255,244,190,0)'));
    K.circle(ctx, 496, 84, 34, '#fff6c9');
    K.cloudPuff(ctx, 140, 78, 0.95, 'rgba(255,255,255,0.92)', 'rgba(140,180,200,0.4)');
    K.cloudPuff(ctx, 330, 52, 0.7, 'rgba(255,255,255,0.85)', 'rgba(140,180,200,0.35)');
    /* distant tree line through the glass */
    K.poly(ctx, [[0, 400], [0, 322], [130, 292], [280, 318], [430, 290], [620, 320], [620, 400]],
      'rgba(96,164,116,0.5)');
    for (var t = 0; t < 14; t++) {
      var tx = 14 + t * 45 + rng() * 18;
      var ty = 336 - rng() * 30;
      var tr = 24 + rng() * 20;
      K.fillRect(ctx, tx - 3, ty + tr * 0.4, 6, 34, 'rgba(80,58,40,0.55)');
      K.circle(ctx, tx, ty, tr, t % 2 ? 'rgba(70,146,96,0.62)' : 'rgba(52,126,82,0.62)');
      K.circle(ctx, tx - tr * 0.4, ty + tr * 0.3, tr * 0.62, 'rgba(88,164,110,0.55)');
      K.circle(ctx, tx + tr * 0.42, ty + tr * 0.26, tr * 0.58, 'rgba(62,138,92,0.55)');
    }
    K.fillRect(ctx, 0, 352, W, 48, 'rgba(96,168,116,0.42)');
    /* glass dome ribs + panes */
    ctx.strokeStyle = 'rgba(46,90,80,0.85)';
    for (var rib = 0; rib <= 6; rib++) {
      var rx = 20 + rib * 96;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(rx, 400);
      ctx.quadraticCurveTo(rx + (310 - rx) * 0.22, 120, 310 + (rx - 310) * 0.34, 26);
      ctx.stroke();
    }
    [86, 168, 256, 344].forEach(function (arcY, i) {
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(6, arcY + 66);
      ctx.quadraticCurveTo(310, arcY - 58 - i * 4, 614, arcY + 66);
      ctx.stroke();
    });
    /* glass sheen diagonals */
    ctx.save();
    ctx.globalAlpha = 0.13;
    ctx.fillStyle = '#ffffff';
    [[70, 0, 150], [300, 0, 90], [470, 0, 130]].forEach(function (band) {
      K.poly(ctx, [[band[0], 0], [band[0] + band[2], 0],
        [band[0] + band[2] - 190, 400], [band[0] - 190, 400]], '#ffffff');
    });
    ctx.restore();
    /* finial + weathervane bird on the dome (difference 9 lives lower;
       this one is the vane direction) */
    K.strokeLine(ctx, 310, 30, 310, 6, '#2e5a50', 4);
    K.circle(ctx, 310, 34, 7, '#2e5a50');
    var vaneDir = alt.has('vane-direction') ? -1 : 1;
    K.poly(ctx, [[310, 8], [310 + 26 * vaneDir, 13], [310, 18]], '#c9853d');
    K.poly(ctx, [[310, 6], [310 - 14 * vaneDir, 13], [310, 20]], '#8a5a30');

    /* floor: stone tiles + central path */
    K.fillRect(ctx, 0, 400, W, 186, K.verticalGradient(ctx, 400, 586,
      [[0, '#b8c9a3'], [1, '#7d9a72']]));
    ctx.strokeStyle = 'rgba(70,95,66,0.5)'; ctx.lineWidth = 2.4;
    for (var tileY = 428; tileY < 586; tileY += 34) {
      ctx.beginPath(); ctx.moveTo(0, tileY); ctx.lineTo(W, tileY); ctx.stroke();
    }
    for (var tileX = 30; tileX < W; tileX += 74) {
      ctx.beginPath(); ctx.moveTo(tileX, 400); ctx.lineTo(tileX - 26, 586); ctx.stroke();
    }
    K.brushBand(ctx, rng, 0, 410, W, 160, ['#d8e8c0', '#5e7d58'], 40, 46, 0.12);
    /* stepping stones (difference 10: heart stone vs round) */
    [[252, 548], [310, 560], [368, 548]].forEach(function (stone, i) {
      K.softShadow(ctx, stone[0], stone[1] + 8, 30, 7, 0.25);
      if (i === 1 && !alt.has('heart-stone')) {
        K.drawHeart(ctx, stone[0], stone[1] - 2, 17, '#cbb8a0');
        K.drawHeart(ctx, stone[0] - 4, stone[1] - 6, 12, 'rgba(255,255,255,0.35)');
      } else {
        K.ellipse(ctx, stone[0], stone[1], 30, 13, '#cbb8a0');
        K.ellipse(ctx, stone[0] - 7, stone[1] - 4, 17, 6.4, 'rgba(255,255,255,0.4)');
        K.ellipse(ctx, stone[0] + 12, stone[1] + 3, 6, 3, 'rgba(120,100,80,0.4)');
      }
    });

    K.bulbString(ctx, rng, 30, 150, 300, 108, 40, 10,
      ['rgb(255,209,102)', 'rgb(255,183,205)', 'rgb(168,230,207)'], 4.4);
    K.bulbString(ctx, rng, 300, 108, 592, 146, 38, 10,
      ['rgb(168,230,207)', 'rgb(255,209,102)', 'rgb(255,183,205)'], 4.4);
    /* hanging pots (difference 2: four vs three) */
    hangingPot(ctx, 92, 96, 74, { seed: 61, blooms: 6, bloomColor: '#ff7d9c' });
    hangingPot(ctx, 212, 74, 58, { seed: 67, pot: '#2e7d8c', blooms: 5, bloomColor: '#ffd166' });
    if (!alt.has('hanging-pot-count')) {
      hangingPot(ctx, 420, 70, 62, { seed: 71, pot: '#7a4a9e', blooms: 7, bloomColor: '#ffb7cd' });
    }
    hangingPot(ctx, 532, 104, 78, { seed: 73, blooms: 5, bloomColor: '#ff9e5e' });

    /* palms + monstera framing */
    K.fillRect(ctx, 44, 330, 15, 130, '#6d4a2a');
    for (var ring = 0; ring < 6; ring++) K.fillRect(ctx, 44, 344 + ring * 20, 15, 4, 'rgba(40,24,12,0.4)');
    palmFronds(ctx, 52, 332, 1.05, { seed: 81 });
    K.fillRect(ctx, 560, 322, 15, 138, '#6d4a2a');
    for (var ring2 = 0; ring2 < 6; ring2++) K.fillRect(ctx, 560, 336 + ring2 * 20, 15, 4, 'rgba(40,24,12,0.4)');
    palmFronds(ctx, 568, 324, 1.0, { seed: 83 });
    monsteraLeaf(ctx, 118, 452, 1.12, -0.34, { splits: 4 });
    monsteraLeaf(ctx, 74, 486, 0.92, -0.72, { splits: 4 });
    /* difference 5: this leaf's splits */
    monsteraLeaf(ctx, 502, 452, 1.08, 0.36, { splits: alt.has('monstera-splits') ? 2 : 4 });
    monsteraLeaf(ctx, 548, 490, 0.9, 0.74, { splits: 4 });
    K.drawBush(ctx, 168, 472, 130, { seed: 91, flowers: ['#ff7d9c', '#ffd166', '#ffffff'], flowerCount: 16 });
    K.drawBush(ctx, 458, 472, 124, { seed: 97, flowers: ['#c792ff', '#ffb7cd'], flowerCount: 14 });

    /* fountain centre (difference 3: statue bird vs frog) */
    var fx = 310, fy = 470;
    K.softShadow(ctx, fx, fy + 34, 108, 14, 0.3);
    K.ellipse(ctx, fx, fy + 22, 104, 26, '#8fa8a0');
    K.ellipse(ctx, fx, fy + 14, 104, 26, '#b8ccc2');
    K.ellipse(ctx, fx, fy + 12, 90, 20,
      K.verticalGradient(ctx, fy - 8, fy + 32, [[0, '#a8e0e8'], [1, '#4a9ab5']]));
    K.shimmerLines(ctx, rng, fx - 78, fy + 2, 156, 18, ['#ffffff', '#cdeef5'], 22);
    for (var lily = 0; lily < 4; lily++) {
      var lx = fx - 62 + lily * 40 + rng() * 10;
      K.ellipse(ctx, lx, fy + 12 + (lily % 2) * 7, 13, 5.4, '#2e8b57');
      if (lily === 1) {
        for (var petal = 0; petal < 5; petal++) {
          var pa = (petal / 5) * Math.PI * 2;
          K.ellipse(ctx, lx + Math.cos(pa) * 4.4, fy + 8 + Math.sin(pa) * 3,
            4.6, 3, '#ffb7cd', pa);
        }
        K.circle(ctx, lx, fy + 8, 2.6, '#ffd166');
      }
    }
    K.fillRect(ctx, fx - 9, fy - 52, 18, 64, '#9ab5aa');
    K.ellipse(ctx, fx, fy - 52, 40, 11, '#b8ccc2');
    K.ellipse(ctx, fx, fy - 55, 33, 8, '#a8e0e8');
    K.fillRect(ctx, fx - 5, fy - 84, 10, 32, '#9ab5aa');
    /* water arcs */
    ctx.strokeStyle = 'rgba(190,235,250,0.9)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    [-1, 1].forEach(function (side) {
      ctx.beginPath();
      ctx.moveTo(fx, fy - 88);
      ctx.quadraticCurveTo(fx + side * 34, fy - 96, fx + side * 52, fy - 56);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(fx + side * 30, fy - 58);
      ctx.quadraticCurveTo(fx + side * 66, fy - 62, fx + side * 80, fy + 8);
      ctx.stroke();
    });
    for (var drop = 0; drop < 16; drop++) {
      K.circle(ctx, fx + (rng() - 0.5) * 150, fy - 60 + rng() * 66, 2.2,
        'rgba(220,245,255,0.85)');
    }
    if (alt.has('fountain-statue')) {
      /* frog statue */
      K.ellipse(ctx, fx, fy - 92, 15, 11, '#5e9a72');
      K.circle(ctx, fx - 8, fy - 102, 5.4, '#5e9a72');
      K.circle(ctx, fx + 8, fy - 102, 5.4, '#5e9a72');
      K.circle(ctx, fx - 8, fy - 103, 2.6, '#e8f5d8');
      K.circle(ctx, fx + 8, fy - 103, 2.6, '#e8f5d8');
      K.circle(ctx, fx - 8, fy - 103, 1.3, '#24382a');
      K.circle(ctx, fx + 8, fy - 103, 1.3, '#24382a');
      ctx.strokeStyle = '#3a6e4a'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(fx, fy - 94, 8, 0.2, Math.PI - 0.2); ctx.stroke();
      K.ellipse(ctx, fx - 15, fy - 86, 7, 4.4, '#4a8560');
      K.ellipse(ctx, fx + 15, fy - 86, 7, 4.4, '#4a8560');
    } else {
      /* heron statue */
      K.ellipse(ctx, fx, fy - 94, 20, 12, '#7fa8b8', -0.2);
      ctx.strokeStyle = '#7fa8b8'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(fx + 12, fy - 98);
      ctx.quadraticCurveTo(fx + 22, fy - 112, fx + 18, fy - 122); ctx.stroke();
      K.circle(ctx, fx + 19, fy - 123, 6.4, '#8fb8c8');
      K.poly(ctx, [[fx + 24, fy - 126], [fx + 46, fy - 120], [fx + 24, fy - 117]], '#f0a13c');
    ctx.strokeStyle = '#2b2135'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(fx + 14, fy - 128);
    ctx.quadraticCurveTo(fx + 6, fy - 136, fx - 2, fy - 134); ctx.stroke();
      K.circle(ctx, fx + 20, fy - 124, 1.8, '#24382a');
      K.poly(ctx, [[fx - 15, fy - 98], [fx - 30, fy - 108], [fx - 24, fy - 90]], '#5e8a9c');
      K.ellipse(ctx, fx - 2, fy - 96, 11, 6, '#a8c8d4', -0.35);
      K.strokeLine(ctx, fx - 3, fy - 85, fx - 3, fy - 76, '#5e8a9c', 3);
      K.strokeLine(ctx, fx + 5, fy - 85, fx + 5, fy - 76, '#5e8a9c', 3);
    }

    /* orchid bench left (difference 6: bloom count) */
    K.plankTexture(ctx, rng, 26, 500, 168, 16, '#8a5a30', true);
    K.fillRect(ctx, 38, 516, 12, 44, '#5d3c20');
    K.fillRect(ctx, 168, 516, 12, 44, '#5d3c20');
    K.drawPottedPlant(ctx, 62, 502, 0.72, { pot: '#2e7d8c', seed: 101 });
    /* orchid in its pot */
    K.poly(ctx, [[128, 474], [160, 474], [154, 502], [134, 502]], '#7a4a9e');
    K.fillRect(ctx, 126, 468, 36, 8, '#5e3577');
    orchidStem(ctx, 140, 470, alt.has('orchid-blooms') ? 4 : 6, '#ff8fb3');
    /* seedling tray */
    K.fillRect(ctx, 92, 490, 44, 12, '#4a3a2a');
    for (var seedling = 0; seedling < 4; seedling++) {
      var sx2 = 99 + seedling * 11;
      K.strokeLine(ctx, sx2, 490, sx2, 480, '#2e8b57', 2.4);
      K.ellipse(ctx, sx2 - 4, 478, 4.6, 2.6, '#46a86b', -0.6);
      K.ellipse(ctx, sx2 + 4, 478, 4.6, 2.6, '#6fbf7f', 0.6);
    }

    /* bench right with book (difference 7) + sleeping cat (difference 8) */
    K.plankTexture(ctx, rng, 430, 506, 164, 15, '#96683a', true);
    K.plankTexture(ctx, rng, 430, 462, 164, 13, '#a87a48', true);
    K.fillRect(ctx, 442, 475, 11, 34, '#5d3c20');
    K.fillRect(ctx, 570, 475, 11, 34, '#5d3c20');
    K.fillRect(ctx, 442, 521, 11, 40, '#5d3c20');
    K.fillRect(ctx, 570, 521, 11, 40, '#5d3c20');
    if (!alt.has('bench-book')) {
      ctx.save();
      ctx.translate(478, 500);
      ctx.rotate(-0.1);
      K.roundRect(ctx, -19, -7, 38, 14, 3, '#8a2f4b');
      K.fillRect(ctx, -16, -5, 32, 10, '#fff6dd');
      K.fillRect(ctx, -1, -5, 2, 10, '#d8c9a3');
      ctx.restore();
    }
    K.drawCat(ctx, 548, 508, 0.88, {
      fur: '#e8a35c', stripes: true, collar: '#2e7d4f', tail: 'curl',
      eyesClosed: !alt.has('cat-eyes')
    });
    K.drawPottedPlant(ctx, 612, 580, 0.8, { blooms: 4, bloomColor: '#ffd166', seed: 103 });

    /* gardener with watering can (difference 4: can stripes) */
    K.drawPerson(ctx, 214, 578, 1.0, {
      coat: '#2e7d4f', skin: '#c98a5e', hat: 'wide', hatColor: '#e8c877',
      bandColor: '#2e7d4f', apron: '#d8e8c0', arms: 'hold', facing: 1
    });
    var canX = 252, canY = 548;
    K.softShadow(ctx, canX, canY + 22, 24, 5, 0.3);
    K.roundRect(ctx, canX - 17, canY - 14, 34, 34, 7,
      K.verticalGradient(ctx, canY - 14, canY + 20, [[0, '#7dd3fc'], [1, '#2e8bc9']]));
    if (!alt.has('watering-can-stripes')) {
      K.fillRect(ctx, canX - 17, canY - 4, 34, 5, 'rgba(255,255,255,0.8)');
      K.fillRect(ctx, canX - 17, canY + 6, 34, 5, 'rgba(255,255,255,0.8)');
    }
    ctx.strokeStyle = '#1f6ea8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(canX, canY - 14, 13, Math.PI, 0); ctx.stroke();
    K.strokeLine(ctx, canX + 15, canY + 8, canX + 34, canY - 6, '#2e8bc9', 7);
    K.ellipse(ctx, canX + 37, canY - 8, 7, 5, '#1f6ea8', -0.6);
    ctx.strokeStyle = 'rgba(160,220,250,0.85)'; ctx.lineWidth = 2.2;
    for (var spray = 0; spray < 5; spray++) {
      ctx.beginPath();
      ctx.moveTo(canX + 40, canY - 6);
      ctx.quadraticCurveTo(canX + 52 + spray * 3, canY + 8, canX + 50 + spray * 6, canY + 26);
      ctx.stroke();
    }
    /* parrot on a stand (difference 11: tail length) */
    K.fillRect(ctx, 392, 512, 8, 58, '#5d3c20');
    K.strokeLine(ctx, 372, 514, 420, 514, '#7a5230', 6);
    K.ellipse(ctx, 396, 574, 22, 6, '#4a3220');
    var tailLen = alt.has('parrot-tail') ? 26 : 52;
    K.poly(ctx, [[388, 492], [398, 494], [392, 494 + tailLen], [384, 492 + tailLen]], '#2e8bc9');
    K.poly(ctx, [[392, 494], [400, 495], [396, 494 + tailLen * 0.82], [389, 493 + tailLen * 0.82]], '#46a86b');
    K.ellipse(ctx, 396, 478, 15, 19, K.verticalGradient(ctx, 459, 497, [[0, '#5ec95e'], [1, '#2e8b57']]));
    K.ellipse(ctx, 400, 486, 9, 12, '#d8f0b0');
    K.ellipse(ctx, 386, 478, 8, 15, '#2e7d8c', 0.25);
    K.circle(ctx, 402, 456, 12, '#5ec95e');
    K.ellipse(ctx, 408, 454, 7, 8, '#fff6dd');
    K.poly(ctx, [[414, 452], [426, 458], [413, 464]], '#e4572e');
    K.circle(ctx, 406, 453, 2.6, '#2b2135');
    K.ellipse(ctx, 398, 462, 4.6, 3, 'rgba(255,140,140,0.6)');
    ctx.strokeStyle = '#c9853d'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(398, 445); ctx.quadraticCurveTo(392, 434, 384, 436); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(402, 444); ctx.quadraticCurveTo(400, 432, 392, 431); ctx.stroke();
    K.strokeLine(ctx, 392, 496, 392, 512, '#8a7a6a', 3.4);
    K.strokeLine(ctx, 402, 496, 402, 512, '#8a7a6a', 3.4);

    /* butterflies (difference 1: wing spots) */
    butterfly(ctx, 168, 268, 1.05, { wing: '#ff9e5e', spots: !alt.has('butterfly-spots'), tilt: -0.18 });
    butterfly(ctx, 452, 238, 0.9, { wing: '#7dd3fc', spots: true, tilt: 0.22 });
    butterfly(ctx, 268, 330, 0.72, { wing: '#c792ff', spots: false, tilt: 0.1 });
    butterfly(ctx, 536, 356, 0.66, { wing: '#ff7d9c', spots: true, tilt: -0.3 });
    /* drifting pollen sparkles */
    for (var pollen = 0; pollen < 42; pollen++) {
      K.circle(ctx, rng() * W, 120 + rng() * 400, 1.6 + rng() * 1.8,
        'rgba(255,246,190,' + (0.35 + rng() * 0.45) + ')');
    }
    /* foreground leaves framing the corners */
    monsteraLeaf(ctx, 26, 596, 1.25, -0.9, { splits: 4 });
    monsteraLeaf(ctx, 600, 600, 1.2, 0.95, { splits: 4 });
    K.applyGrainAndVignette(ctx);
  }

  window.__DL_SCENE_LIST = window.__DL_SCENE_LIST || [];
  window.__DL_SCENE_LIST.push({
    id: 'glasshouse',
    title: 'The Glasshouse',
    subtitle: 'Scene 3 · eleven among the leaves',
    minutes: 5,
    accent: '#6fbf7f',
    paint: paint,
    diffs: [
      { id: 'butterfly-spots', x: 168, y: 268, r: 38, label: 'a butterfly lost its wing spots' },
      { id: 'hanging-pot-count', x: 420, y: 150, r: 42, label: 'a hanging pot was taken down' },
      { id: 'fountain-statue', x: 310, y: 382, r: 44, label: 'the heron statue became a frog' },
      { id: 'watering-can-stripes', x: 252, y: 548, r: 36, label: 'the watering can lost its stripes' },
      { id: 'monstera-splits', x: 502, y: 416, r: 46, label: 'a monstera leaf healed its splits' },
      { id: 'orchid-blooms', x: 162, y: 408, r: 42, label: 'the orchid dropped two blooms' },
      { id: 'bench-book', x: 478, y: 500, r: 36, label: 'the bench book was taken away' },
      { id: 'cat-eyes', x: 556, y: 479, r: 34, label: 'the bench cat woke up' },
      { id: 'vane-direction', x: 316, y: 14, r: 34, label: 'the weathervane turned around' },
      { id: 'heart-stone', x: 310, y: 556, r: 38, label: 'the heart stepping stone rounded off' },
      { id: 'parrot-tail', x: 392, y: 528, r: 40, label: 'the parrot tail grew shorter' }
    ]
  });
})();
