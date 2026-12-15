/* Scene 5 — The Old Library. Twelve changes in lamplight: a clock,
   a ladder, a leaning book, fireplace logs, a mantel portrait,
   chess pieces, teacups, a yarn ball and a rug medallion. */
(function () {
  'use strict';
  var K = window.DoublelightKit;
  var W = K.PANEL_W, H = K.PANEL_H;

  function bookRow(ctx, rng, x, y, w, o) {
    o = o || {};
    var palette = ['#8a2f4b', '#2e6e6a', '#c9853d', '#4b3a8c', '#7a3b2e',
      '#2e5a8c', '#8c6a1e', '#5e7d3a', '#a83e5e', '#3a6ea8'];
    var cx = x;
    var index = 0;
    while (cx < x + w - 12) {
      var bw = 11 + rng() * 9;
      var bh = 40 + rng() * 18;
      var color = palette[Math.floor(rng() * palette.length)];
      var lean = 0;
      if (o.leanIndex === index) lean = o.leanAngle || 0;
      ctx.save();
      ctx.translate(cx + bw / 2, y);
      ctx.rotate(lean);
      K.roundRect(ctx, -bw / 2, -bh, bw, bh, 2.4,
        K.verticalGradient(ctx, -bh, 0, [[0, K.shade(color, 26)], [1, K.shade(color, -30)]]));
      K.fillRect(ctx, -bw / 2 + 2, -bh + 7, bw - 4, 3, 'rgba(255,220,150,0.85)');
      K.fillRect(ctx, -bw / 2 + 2, -13, bw - 4, 3, 'rgba(255,220,150,0.7)');
      if (rng() > 0.62) {
        K.circle(ctx, 0, -bh / 2, 3.2, 'rgba(255,233,168,0.9)');
      }
      ctx.restore();
      cx += bw + 1.6 + (lean ? 13 : 0);
      index++;
    }
    K.fillRect(ctx, x - 4, y, w + 8, 7, '#4a3220');
    K.fillRect(ctx, x - 4, y + 7, w + 8, 3, 'rgba(255,214,150,0.18)');
  }

  function bookshelf(ctx, rng, x, y, w, rows, o) {
    o = o || {};
    K.fillRect(ctx, x - 8, y - 10, w + 16, rows * 74 + 26, '#3d2a1a');
    K.fillRect(ctx, x - 8, y - 10, w + 16, 8, '#5d4423');
    for (var r = 0; r < rows; r++) {
      var shelfY = y + 58 + r * 74;
      K.fillRect(ctx, x, shelfY - 62, w, 62, '#2c1e12');
      var rowOpts = {};
      if (o.leanRow === r) {
        rowOpts.leanIndex = o.leanIndex;
        rowOpts.leanAngle = o.leanAngle;
      }
      if (o.gapRow === r && o.gap) {
        /* a horizontal stack + small vase instead of upright books */
        bookRow(ctx, rng, x + 4, shelfY, w * 0.52, rowOpts);
        var stackX = x + w * 0.56;
        ['#8a2f4b', '#2e6e6a', '#c9853d'].forEach(function (c, i) {
          K.roundRect(ctx, stackX, shelfY - 13 - i * 13, 52 - i * 6, 12, 3, c);
          K.fillRect(ctx, stackX + 4, shelfY - 10 - i * 13, 40 - i * 6, 2.6,
            'rgba(255,246,221,0.8)');
        });
        K.poly(ctx, [[stackX + 66, shelfY], [stackX + 82, shelfY],
          [stackX + 78, shelfY - 26], [stackX + 70, shelfY - 26]], '#7dd3fc');
        K.ellipse(ctx, stackX + 74, shelfY - 28, 6, 3.4, '#a8e0f5');
        K.circle(ctx, stackX + 74, shelfY - 38, 5, '#ff7d9c');
        K.circle(ctx, stackX + 66, shelfY - 34, 4, '#ffd166');
        K.circle(ctx, stackX + 82, shelfY - 34, 4, '#ff9db0');
      } else {
        bookRow(ctx, rng, x + 4, shelfY, w - 8, rowOpts);
      }
    }
  }

  function armchair(ctx, x, y, s, o) {
    o = o || {};
    var fabric = o.fabric || '#7a2e3e';
    K.softShadow(ctx, x, y + 4, 52 * s, 9 * s, 0.35);
    K.roundRect(ctx, x - 42 * s, y - 96 * s, 84 * s, 78 * s, 22 * s,
      K.verticalGradient(ctx, y - 96 * s, y - 18 * s,
        [[0, K.shade(fabric, 30)], [1, K.shade(fabric, -26)]]));
    /* button tufting */
    for (var bx = -1; bx <= 1; bx++) {
      for (var by = 0; by < 3; by++) {
        K.circle(ctx, x + bx * 22 * s, y - (78 - by * 20) * s, 3 * s, 'rgba(0,0,0,0.32)');
        K.circle(ctx, x + bx * 22 * s - 1, y - (79 - by * 20) * s, 1.4 * s, 'rgba(255,255,255,0.3)');
      }
    }
    K.roundRect(ctx, x - 52 * s, y - 58 * s, 24 * s, 52 * s, 11 * s, K.shade(fabric, -8));
    K.roundRect(ctx, x + 28 * s, y - 58 * s, 24 * s, 52 * s, 11 * s, K.shade(fabric, -8));
    K.ellipse(ctx, x - 40 * s, y - 58 * s, 13 * s, 8 * s, K.shade(fabric, 22));
    K.ellipse(ctx, x + 40 * s, y - 58 * s, 13 * s, 8 * s, K.shade(fabric, 22));
    K.roundRect(ctx, x - 34 * s, y - 40 * s, 68 * s, 30 * s, 10 * s, K.shade(fabric, 14));
    if (o.cushion) {
      ctx.save();
      ctx.translate(x + (o.cushionSide || -16) * s, y - 52 * s);
      ctx.rotate(-0.16);
      K.roundRect(ctx, -17 * s, -17 * s, 34 * s, 34 * s, 8 * s, o.cushion);
      K.drawStar(ctx, 0, 0, 8 * s, 'rgba(255,246,221,0.85)');
      ctx.restore();
    }
    K.fillRect(ctx, x - 40 * s, y - 8 * s, 9 * s, 10 * s, '#3d2a1a');
    K.fillRect(ctx, x + 31 * s, y - 8 * s, 9 * s, 10 * s, '#3d2a1a');
  }

  function paint(ctx, alt) {
    var rng = K.makeRng(5051);
    /* panelled wall */
    K.fillRect(ctx, 0, 0, W, 452, K.verticalGradient(ctx, 0, 452, [
      [0, '#4a3049'], [0.55, '#5e3a42'], [1, '#6d4638']]));
    ctx.strokeStyle = 'rgba(255,214,170,0.14)'; ctx.lineWidth = 2.4;
    for (var panel = 0; panel < 6; panel++) {
      ctx.strokeRect(14 + panel * 102, 16, 88, 120);
    }
    K.brushBand(ctx, rng, 0, 0, W, 440, ['#7a5248', '#3d2838'], 46, 54, 0.10);
    /* floor boards */
    K.plankTexture(ctx, rng, 0, 452, W, 134, '#6d4a2e', true);
    K.brushBand(ctx, rng, 0, 460, W, 116, ['#a87a48', '#46301a'], 30, 60, 0.12);

    /* tall bookshelves left + right (difference 3: leaning book) */
    bookshelf(ctx, rng, 18, 54, 168, 4, {
      leanRow: 1, leanIndex: 5,
      leanAngle: alt.has('leaning-book') ? -0.34 : 0.30,
      gapRow: 3, gap: true
    });
    bookshelf(ctx, rng, 434, 54, 168, 4, { gapRow: 0, gap: true });
    /* rolling ladder (difference 2: parked left vs right of centre) */
    var ladderX = alt.has('ladder-position') ? 372 : 196;
    ctx.strokeStyle = '#8a5a30'; ctx.lineCap = 'round';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(ladderX, 448); ctx.lineTo(ladderX + 34, 92); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ladderX + 52, 448); ctx.lineTo(ladderX + 86, 92); ctx.stroke();
    ctx.lineWidth = 6;
    for (var rung = 0; rung < 8; rung++) {
      var rt = rung / 7;
      var ry = 430 - rt * 318;
      var rx0 = ladderX + 3 + rt * 31;
      ctx.beginPath(); ctx.moveTo(rx0, ry); ctx.lineTo(rx0 + 52, ry); ctx.stroke();
    }
    K.circle(ctx, ladderX + 4, 452, 9, '#3d2a1a');
    K.circle(ctx, ladderX + 56, 452, 9, '#3d2a1a');
    K.circle(ctx, ladderX + 4, 452, 3.6, '#c9853d');
    K.circle(ctx, ladderX + 56, 452, 3.6, '#c9853d');
    K.fillRect(ctx, 186, 78, 248, 7, '#c9853d');

    /* arched rainy window centre (difference 6: cat silhouette) */
    var winX = 310, winY = 196;
    K.circle(ctx, winX, winY - 60, 96, K.radialGlow(ctx, winX, winY - 60, 96,
      'rgba(170,210,240,0.35)', 'rgba(170,210,240,0)'));
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(winX - 62, winY + 96);
    ctx.lineTo(winX - 62, winY - 40);
    ctx.arc(winX, winY - 40, 62, Math.PI, 0);
    ctx.lineTo(winX + 62, winY + 96);
    ctx.closePath();
    ctx.clip();
    K.fillRect(ctx, winX - 62, winY - 102, 124, 198,
      K.verticalGradient(ctx, winY - 102, winY + 96, [
        [0, '#2c3a63'], [0.6, '#4a5a8c'], [1, '#6d7ea8']]));
    K.circle(ctx, winX + 30, winY - 66, 17, '#fdf3d0');
    K.circle(ctx, winX + 39, winY - 72, 14, '#39497a');
    /* rooftops outside */
    K.poly(ctx, [[winX - 62, winY + 96], [winX - 62, winY + 40], [winX - 24, winY + 18],
      [winX + 8, winY + 40], [winX + 38, winY + 22], [winX + 62, winY + 44], [winX + 62, winY + 96]],
      '#232c4e');
    for (var ow = 0; ow < 9; ow++) {
      K.fillRect(ctx, winX - 52 + rng() * 104, winY + 44 + rng() * 40, 8, 11,
        rng() > 0.35 ? 'rgba(255,214,140,0.9)' : 'rgba(120,140,190,0.7)');
    }
    /* rain streaks */
    ctx.strokeStyle = 'rgba(210,232,255,0.65)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    for (var rain = 0; rain < 52; rain++) {
      var rx2 = winX - 58 + rng() * 116;
      var ry2 = winY - 96 + rng() * 180;
      ctx.beginPath(); ctx.moveTo(rx2, ry2); ctx.lineTo(rx2 - 3.4, ry2 + 13); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = '#3d2a1a'; ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(winX - 62, winY + 96);
    ctx.lineTo(winX - 62, winY - 40);
    ctx.arc(winX, winY - 40, 62, Math.PI, 0);
    ctx.lineTo(winX + 62, winY + 96);
    ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(winX, winY - 102); ctx.lineTo(winX, winY + 96); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(winX - 62, winY + 6); ctx.lineTo(winX + 62, winY + 6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(winX - 62, winY + 56); ctx.lineTo(winX + 62, winY + 56); ctx.stroke();
    /* curtains */
    [-1, 1].forEach(function (side) {
      ctx.fillStyle = '#7a2e3e';
      ctx.beginPath();
      ctx.moveTo(winX + side * 66, winY - 88);
      ctx.quadraticCurveTo(winX + side * 40, winY - 30, winX + side * 58, winY + 30);
      ctx.quadraticCurveTo(winX + side * 66, winY + 70, winX + side * 62, winY + 100);
      ctx.lineTo(winX + side * 80, winY + 100);
      ctx.lineTo(winX + side * 80, winY - 92);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(60,16,26,0.6)'; ctx.lineWidth = 2.6;
      for (var fold = 0; fold < 3; fold++) {
        ctx.beginPath();
        ctx.moveTo(winX + side * (70 + fold * 4), winY - 86);
        ctx.quadraticCurveTo(winX + side * (56 + fold * 5), winY, winX + side * (68 + fold * 4), winY + 96);
        ctx.stroke();
      }
      K.ellipse(ctx, winX + side * 64, winY + 34, 7, 11, '#c9853d');
    });
    K.fillRect(ctx, winX - 84, winY - 98, 168, 7, '#8a5a30');
    K.circle(ctx, winX - 86, winY - 94, 6, '#c9853d');
    K.circle(ctx, winX + 86, winY - 94, 6, '#c9853d');
    /* window seat with cat silhouette difference + plant */
    K.plankTexture(ctx, rng, winX - 76, winY + 100, 152, 15, '#8a5a30', true);
    if (!alt.has('window-cat')) {
      K.drawCatSilhouette(ctx, winX - 34, winY + 100, 1.5, '#1d1830');
    }
    K.drawPottedPlant(ctx, winX + 48, winY + 102, 0.66, { blooms: 4, bloomColor: '#ff7d9c', seed: 111 });

    /* grandfather clock (difference 1: pendulum side + time) */
    var clockX = 404, clockBase = 452;
    K.softShadow(ctx, clockX, clockBase + 4, 34, 7, 0.35);
    K.roundRect(ctx, clockX - 27, clockBase - 236, 54, 236, 9,
      K.verticalGradient(ctx, clockBase - 236, clockBase, [[0, '#7a4a2a'], [1, '#4f3018']]));
    K.poly(ctx, [[clockX - 32, clockBase - 232], [clockX + 32, clockBase - 232], [clockX, clockBase - 262]], '#5d3a20');
    K.circle(ctx, clockX, clockBase - 266, 6, '#c9853d');
    K.circle(ctx, clockX, clockBase - 198, 23, '#fdf6e0');
    ctx.strokeStyle = '#c9853d'; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(clockX, clockBase - 198, 23, 0, Math.PI * 2); ctx.stroke();
    for (var tick = 0; tick < 12; tick++) {
      var ta = (tick / 12) * Math.PI * 2;
      K.strokeLine(ctx, clockX + Math.cos(ta) * 17.5, clockBase - 198 + Math.sin(ta) * 17.5,
        clockX + Math.cos(ta) * 20.5, clockBase - 198 + Math.sin(ta) * 20.5, '#7a5a2a', 2.2);
    }
    var hourA = alt.has('clock-pendulum')
      ? -Math.PI / 2 + (11.8 / 12) * Math.PI * 2
      : -Math.PI / 2 + (8.65 / 12) * Math.PI * 2;
    var minA = alt.has('clock-pendulum')
      ? -Math.PI / 2 + (48 / 60) * Math.PI * 2
      : -Math.PI / 2 + (39 / 60) * Math.PI * 2;
    K.strokeLine(ctx, clockX, clockBase - 198,
      clockX + Math.cos(hourA) * 12, clockBase - 198 + Math.sin(hourA) * 12, '#3d2a1a', 3.8);
    K.strokeLine(ctx, clockX, clockBase - 198,
      clockX + Math.cos(minA) * 17.5, clockBase - 198 + Math.sin(minA) * 17.5, '#3d2a1a', 2.8);
    K.circle(ctx, clockX, clockBase - 198, 3.2, '#c9853d');
    /* glass pendulum case */
    K.roundRect(ctx, clockX - 17, clockBase - 158, 34, 104, 6, 'rgba(220,238,250,0.20)');
    ctx.strokeStyle = '#3d2a1a'; ctx.lineWidth = 3;
    K.roundRectPath(ctx, clockX - 17, clockBase - 158, 34, 104, 6); ctx.stroke();
    var swing = alt.has('clock-pendulum') ? 0.30 : -0.30;
    var bobX = clockX + Math.sin(swing) * 74;
    var bobY = clockBase - 158 + Math.cos(swing) * 74;
    K.strokeLine(ctx, clockX, clockBase - 158, bobX, bobY, '#c9853d', 3.4);
    K.circle(ctx, bobX, bobY, 11, K.verticalGradient(ctx, bobY - 11, bobY + 11,
      [[0, '#ffd98a'], [1, '#c9853d']]));
    K.circle(ctx, bobX - 3.4, bobY - 4, 3.4, 'rgba(255,255,255,0.7)');
    K.roundRect(ctx, clockX - 27, clockBase - 44, 54, 12, 4, '#3d2a1a');

    /* fireplace left-centre (differences 4 logs, 5 portrait) */
    var fpX = 118, fpBase = 452;
    K.softShadow(ctx, fpX, fpBase + 6, 86, 11, 0.35);
    K.fillRect(ctx, fpX - 74, fpBase - 148, 148, 148,
      K.verticalGradient(ctx, fpBase - 148, fpBase, [[0, '#8c5a4a'], [1, '#63402f']]));
    K.brickTexture(ctx, rng, fpX - 74, fpBase - 148, 148, 148, 'rgba(40,22,16,0.4)', 17);
    K.fillRect(ctx, fpX - 84, fpBase - 162, 168, 15, '#4a3220');
    K.fillRect(ctx, fpX - 84, fpBase - 162, 168, 4, 'rgba(255,214,170,0.25)');
    /* firebox */
    ctx.fillStyle = '#241318';
    ctx.beginPath();
    ctx.moveTo(fpX - 46, fpBase);
    ctx.lineTo(fpX - 46, fpBase - 78);
    ctx.arc(fpX, fpBase - 78, 46, Math.PI, 0);
    ctx.lineTo(fpX + 46, fpBase);
    ctx.closePath(); ctx.fill();
    K.circle(ctx, fpX, fpBase - 52, 66, K.radialGlow(ctx, fpX, fpBase - 52, 66,
      'rgba(255,150,60,0.42)', 'rgba(255,150,60,0)'));
    var logs = alt.has('fireplace-logs') ? 2 : 3;
    for (var log = 0; log < logs; log++) {
      ctx.save();
      ctx.translate(fpX - 16 + log * 16, fpBase - 13 - (log === 1 ? 9 : 0));
      ctx.rotate((log - 1) * 0.24);
      K.roundRect(ctx, -27, -7, 54, 14, 7, '#5d3a20');
      K.ellipse(ctx, 27, 0, 6.4, 7, '#c9a86a');
      K.ellipse(ctx, 27, 0, 3.4, 4, '#a87a48');
      ctx.restore();
    }
    /* flames */
    [[-22, 44, '#ff7d2e'], [0, 62, '#ff9e3c'], [22, 40, '#ff7d2e'],
     [-9, 40, '#ffc93c'], [11, 46, '#ffc93c'], [0, 30, '#fff3c4']].forEach(function (flame) {
      var fx2 = fpX + flame[0];
      var fh = flame[1];
      ctx.fillStyle = flame[2];
      ctx.beginPath();
      ctx.moveTo(fx2 - 8.5, fpBase - 12);
      ctx.quadraticCurveTo(fx2 - 10, fpBase - 12 - fh * 0.55, fx2 + (flame[0] > 0 ? 3 : -3), fpBase - 12 - fh);
      ctx.quadraticCurveTo(fx2 + 10, fpBase - 12 - fh * 0.55, fx2 + 8.5, fpBase - 12);
      ctx.quadraticCurveTo(fx2, fpBase - 4, fx2 - 11, fpBase - 12);
      ctx.fill();
    });
    for (var ember = 0; ember < 14; ember++) {
      K.circle(ctx, fpX + (rng() - 0.5) * 74, fpBase - 16 - rng() * 72, 2,
        'rgba(255,190,90,' + (0.5 + rng() * 0.5) + ')');
    }
    /* mantel dressing: portrait, candles, tiny plant */
    var portX = fpX - 40, portY = fpBase - 216;
    K.roundRect(ctx, portX - 27, portY - 34, 54, 68, 5, '#c9853d');
    K.fillRect(ctx, portX - 22, portY - 29, 44, 58, '#2c3a63');
    if (alt.has('mantel-portrait')) {
      /* seascape instead of the lady */
      K.fillRect(ctx, portX - 22, portY - 29, 44, 26, '#7dc4e8');
      K.circle(ctx, portX + 11, portY - 19, 7, '#fff3c4');
      K.fillRect(ctx, portX - 22, portY - 3, 44, 32, '#2e7db5');
      K.shimmerLines(ctx, rng, portX - 20, portY + 2, 40, 22, ['#ffffff'], 8);
      K.poly(ctx, [[portX - 8, portY + 8], [portX + 10, portY + 8], [portX + 5, portY + 16], [portX - 4, portY + 16]], '#7a4a2a');
      K.poly(ctx, [[portX + 1, portY - 12], [portX + 1, portY + 8], [portX + 12, portY + 8]], '#fff6dd');
    } else {
      K.ellipse(ctx, portX, portY + 22, 17, 15, '#7a2e3e');
      K.circle(ctx, portX, portY - 6, 13, '#f2c49b');
      ctx.fillStyle = '#3a2418';
      ctx.beginPath(); ctx.arc(portX, portY - 9, 13.6, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
      K.circle(ctx, portX - 11, portY - 17, 6, '#3a2418');
      K.circle(ctx, portX - 4.4, portY - 6, 1.8, '#2b2135');
      K.circle(ctx, portX + 4.4, portY - 6, 1.8, '#2b2135');
      ctx.strokeStyle = '#8a4b3a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(portX, portY - 1, 4.4, 0.25, Math.PI - 0.25); ctx.stroke();
      K.ellipse(ctx, portX - 8, portY - 1, 3.6, 2.4, 'rgba(255,130,130,0.6)');
      K.ellipse(ctx, portX + 8, portY - 1, 3.6, 2.4, 'rgba(255,130,130,0.6)');
      K.drawHeart(ctx, portX, portY + 16, 5, '#ffd166');
    }
    [fpX + 26, fpX + 48].forEach(function (candleX, i) {
      var ch = i === 0 ? 34 : 25;
      K.circle(ctx, candleX, fpBase - 162 - ch - 8, 20, K.radialGlow(ctx, candleX,
        fpBase - 162 - ch - 8, 20, 'rgba(255,205,110,0.5)', 'rgba(255,205,110,0)'));
      K.fillRect(ctx, candleX - 5, fpBase - 162 - ch, 10, ch, '#fdf6e0');
      K.ellipse(ctx, candleX, fpBase - 162 - ch - 7, 4, 7.4, '#ff9e3c');
      K.ellipse(ctx, candleX, fpBase - 162 - ch - 5, 2, 4, '#fff3c4');
      K.ellipse(ctx, candleX, fpBase - 160, 10, 3.4, '#c9853d');
    });
    K.drawPottedPlant(ctx, fpX + 70, fpBase - 160, 0.52, { blooms: 3, bloomColor: '#ffd166', seed: 113 });

    /* hanging lamps (difference 11: shade pattern) */
    [150, 470].forEach(function (lampX, i) {
      K.strokeLine(ctx, lampX, 0, lampX, 66, '#2c1e12', 3.4);
      K.circle(ctx, lampX, 108, 62, K.radialGlow(ctx, lampX, 108, 62,
        'rgba(255,214,140,0.38)', 'rgba(255,214,140,0)'));
      K.poly(ctx, [[lampX - 34, 104], [lampX + 34, 104], [lampX + 16, 64], [lampX - 16, 64]],
        i === 0 ? '#2e6e6a' : '#8a2f4b');
      if (i === 0) {
        if (alt.has('lamp-shade-pattern')) {
          for (var dotI = -2; dotI <= 2; dotI++) {
            K.circle(ctx, lampX + dotI * 13, 90, 3.4, 'rgba(255,246,221,0.9)');
          }
        } else {
          for (var starI = -1; starI <= 1; starI++) {
            K.drawStar(ctx, lampX + starI * 18, 90, 6, '#ffd166');
          }
        }
      } else {
        K.fillRect(ctx, lampX - 28, 92, 56, 4, 'rgba(255,220,150,0.8)');
      }
      K.ellipse(ctx, lampX, 104, 34, 7, '#ffe9a8');
      K.circle(ctx, lampX, 108, 7, '#fff6dd');
    });

    /* rug with medallion (difference 12: diamond vs round) */
    K.ellipse(ctx, 310, 536, 196, 44, '#7a2e3e');
    K.ellipse(ctx, 310, 536, 178, 38, '#8c3a4a');
    ctx.strokeStyle = 'rgba(255,220,150,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(310, 536, 162, 33, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(310, 536, 120, 24, 0, 0, Math.PI * 2); ctx.stroke();
    for (var motif = 0; motif < 12; motif++) {
      var ma = (motif / 12) * Math.PI * 2;
      K.drawStar(ctx, 310 + Math.cos(ma) * 141, 536 + Math.sin(ma) * 28.5, 5.4, '#ffd166');
    }
    if (alt.has('rug-medallion')) {
      K.ellipse(ctx, 310, 536, 52, 17, '#c9853d');
      K.ellipse(ctx, 310, 536, 38, 12, '#8c3a4a');
      K.drawStar(ctx, 310, 536, 9, '#ffd166');
    } else {
      K.poly(ctx, [[310, 516], [366, 536], [310, 556], [254, 536]], '#c9853d');
      K.poly(ctx, [[310, 524], [346, 536], [310, 548], [274, 536]], '#8c3a4a');
      K.drawStar(ctx, 310, 536, 9, '#ffd166');
    }

    /* armchairs + readers */
    armchair(ctx, 214, 556, 1.0, { fabric: '#7a2e3e', cushion: '#c9853d', cushionSide: 18 });
    armchair(ctx, 420, 556, 1.0, { fabric: '#2e5a63', cushion: '#ff9db0', cushionSide: -18 });
    /* librarian in the left chair (difference 9: pencil in bun) */
    K.drawPerson(ctx, 214, 540, 0.98, {
      coat: '#5e3a63', skin: '#f2c49b', hairStyle: 'bun', hair: '#d8d2e8',
      glasses: true, carry: 'book', bookColor: '#2e6e6a', arms: 'hold', scarf: '#ffd166'
    });
    if (!alt.has('bun-pencil')) {
      ctx.save();
      ctx.translate(205, 466);
      ctx.rotate(0.7);
      K.fillRect(ctx, -2.4, -17, 4.8, 26, '#ffd166');
      K.poly(ctx, [[-2.4, -17], [2.4, -17], [0, -24]], '#f2c49b');
      K.poly(ctx, [[-1.2, -21], [1.2, -21], [0, -24]], '#2b2135');
      K.fillRect(ctx, -2.4, 7, 4.8, 4, '#ff7d9c');
      ctx.restore();
    }
    /* kid reading upside-down in the right chair */
    K.drawPerson(ctx, 420, 544, 0.8, {
      coat: '#e4572e', skin: '#8a5a3a', hat: 'beanie', hatColor: '#ffd166',
      pomColor: '#c9372c', carry: 'book', bookColor: '#4b3a8c', arms: 'hold'
    });

    /* side table: teapot + cups (difference 8: cup count) */
    K.ellipse(ctx, 317, 486, 44, 10, '#5d3a20');
    K.fillRect(ctx, 312, 486, 10, 58, '#4a2e18');
    K.ellipse(ctx, 317, 548, 26, 6, '#3d2a1a');
    var potX = 300, potY = 470;
    K.ellipse(ctx, potX, potY, 19, 14, K.verticalGradient(ctx, potY - 14, potY + 14,
      [[0, '#a8e0f5'], [1, '#2e8bc9']]));
    K.circle(ctx, potX, potY - 15, 5, '#1f6ea8');
    K.poly(ctx, [[potX - 16, potY - 4], [potX - 30, potY - 14], [potX - 15, potY + 6]], '#2e8bc9');
    ctx.strokeStyle = '#1f6ea8'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(potX + 20, potY - 1, 9, -Math.PI * 0.45, Math.PI * 0.45); ctx.stroke();
    K.drawHeart(ctx, potX, potY, 5.4, '#fff6dd');
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(potX - 28, potY - 16);
    ctx.quadraticCurveTo(potX - 34, potY - 28, potX - 27, potY - 38); ctx.stroke();
    var cups = alt.has('teacup-count') ? 3 : 2;
    for (var cup = 0; cup < cups; cup++) {
      var cupX = 330 + cup * 17 - (cups === 3 ? 8 : 0);
      K.ellipse(ctx, cupX, 484, 9, 3, '#d8c9a3');
      K.roundRect(ctx, cupX - 7, 472, 14, 11, 3, '#fff6dd');
      K.ellipse(ctx, cupX, 473, 6.4, 2.6, '#8a5a30');
      ctx.strokeStyle = '#d8c9a3'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(cupX + 8.4, 477, 4, -Math.PI * 0.4, Math.PI * 0.4); ctx.stroke();
    }
    /* chess table (difference 7: a queen vs a pawn) */
    K.plankTexture(ctx, rng, 478, 500, 118, 14, '#7a5230', true);
    K.fillRect(ctx, 490, 514, 11, 48, '#4a3220');
    K.fillRect(ctx, 572, 514, 11, 48, '#4a3220');
    var boardX = 492, boardY = 466;
    ctx.save();
    ctx.translate(boardX, boardY);
    ctx.transform(1, 0, -0.18, 0.62, 0, 0);
    for (var sqX = 0; sqX < 8; sqX++) {
      for (var sqY = 0; sqY < 8; sqY++) {
        K.fillRect(ctx, sqX * 11.5, sqY * 11.5, 11.5, 11.5,
          (sqX + sqY) % 2 ? '#8a5a30' : '#f0dcb8');
      }
    }
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, 92, 92);
    ctx.restore();
    function chessPiece(x, y, s, color, kind) {
      K.ellipse(ctx, x, y, 8 * s, 3.4 * s, K.shade(color, -30));
      K.poly(ctx, [[x - 5.4 * s, y - 2 * s], [x + 5.4 * s, y - 2 * s],
        [x + 3.4 * s, y - 15 * s], [x - 3.4 * s, y - 15 * s]], color);
      if (kind === 'queen') {
        for (var spike = -2; spike <= 2; spike++) {
          K.poly(ctx, [[x + spike * 4.4 * s - 2.2 * s, y - 15 * s],
            [x + spike * 4.4 * s + 2.2 * s, y - 15 * s],
            [x + spike * 4.4 * s, y - 25 * s]], color);
          K.circle(ctx, x + spike * 4.4 * s, y - 26.4 * s, 2 * s, '#ffd166');
        }
        K.circle(ctx, x, y - 19 * s, 3 * s, '#ff5e7d');
      } else if (kind === 'king') {
        K.circle(ctx, x, y - 19 * s, 5.4 * s, color);
        K.fillRect(ctx, x - 1.6 * s, y - 31 * s, 3.2 * s, 9 * s, '#ffd166');
        K.fillRect(ctx, x - 4 * s, y - 28 * s, 8 * s, 3.2 * s, '#ffd166');
      } else if (kind === 'knight') {
        K.poly(ctx, [[x - 5 * s, y - 14 * s], [x + 6 * s, y - 14 * s],
          [x + 7 * s, y - 22 * s], [x + 1 * s, y - 28 * s], [x - 4 * s, y - 24 * s]], color);
        K.circle(ctx, x + 3.4 * s, y - 22 * s, 1.7 * s, '#2b2135');
      } else if (kind === 'rook') {
        K.fillRect(ctx, x - 6 * s, y - 23 * s, 12 * s, 9 * s, color);
        K.fillRect(ctx, x - 6 * s, y - 27 * s, 3.6 * s, 5 * s, color);
        K.fillRect(ctx, x - 1.8 * s, y - 27 * s, 3.6 * s, 5 * s, color);
        K.fillRect(ctx, x + 2.4 * s, y - 27 * s, 3.6 * s, 5 * s, color);
      } else {
        K.circle(ctx, x, y - 19 * s, 5 * s, color);
      }
    }
    chessPiece(512, 486, 1.0, '#f4ead8', 'king');
    chessPiece(536, 492, 1.05, '#f4ead8', alt.has('chess-queen') ? 'pawn' : 'queen');
    chessPiece(560, 484, 0.95, '#3a2c3e', 'knight');
    chessPiece(522, 504, 0.9, '#3a2c3e', 'rook');
    chessPiece(552, 506, 0.85, '#f4ead8', 'pawn');
    chessPiece(576, 498, 0.9, '#3a2c3e', 'pawn');

    /* cat + yarn on the rug (difference 10: yarn stripes) */
    K.drawCat(ctx, 128, 568, 0.94, {
      fur: '#c96f4a', stripes: true, collar: '#2e6e6a', tail: 'curl', tailTip: '#fff6dd'
    });
    var yarnX = 176, yarnY = 560;
    K.softShadow(ctx, yarnX, yarnY + 13, 17, 4.6, 0.3);
    K.circle(ctx, yarnX, yarnY, 15, K.verticalGradient(ctx, yarnY - 15, yarnY + 15,
      [[0, '#ff9db0'], [1, '#e4577d']]));
    ctx.strokeStyle = 'rgba(150,40,70,0.55)'; ctx.lineWidth = 2;
    for (var wrap = 0; wrap < 5; wrap++) {
      ctx.beginPath();
      ctx.ellipse(yarnX, yarnY, 15 - wrap * 1.6, 6 + wrap * 2.2, wrap * 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (!alt.has('yarn-stripes')) {
      ctx.strokeStyle = '#fff6dd'; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.ellipse(yarnX, yarnY, 14.6, 9, 0.5, 0.2, Math.PI * 1.15); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(yarnX, yarnY, 14.6, 9, 0.5, Math.PI * 1.25, Math.PI * 1.95); ctx.stroke();
    }
    ctx.strokeStyle = '#e4577d'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(yarnX - 13, yarnY + 8);
    ctx.quadraticCurveTo(yarnX - 34, yarnY + 16, yarnX - 48, yarnY + 6);
    ctx.stroke();
    /* dust motes in the lamplight */
    for (var mote = 0; mote < 36; mote++) {
      K.circle(ctx, rng() * W, 60 + rng() * 420, 1.5 + rng() * 1.7,
        'rgba(255,230,180,' + (0.25 + rng() * 0.4) + ')');
    }
    K.applyGrainAndVignette(ctx);
  }

  window.__DL_SCENE_LIST = window.__DL_SCENE_LIST || [];
  window.__DL_SCENE_LIST.push({
    id: 'library',
    title: 'The Old Library',
    subtitle: 'Scene 5 · twelve in lamplight',
    minutes: 6,
    accent: '#ffb45e',
    paint: paint,
    diffs: [
      { id: 'clock-pendulum', x: 404, y: 352, r: 42, label: 'the clock pendulum swung over' },
      { id: 'ladder-position', x: 248, y: 280, r: 62, label: 'the rolling ladder moved along' },
      { id: 'leaning-book', x: 96, y: 168, r: 40, label: 'a book leans the other way' },
      { id: 'fireplace-logs', x: 118, y: 430, r: 42, label: 'a log burned away' },
      { id: 'mantel-portrait', x: 78, y: 236, r: 44, label: 'the mantel portrait became a seascape' },
      { id: 'window-cat', x: 276, y: 282, r: 38, label: 'the window cat slipped away' },
      { id: 'chess-queen', x: 536, y: 470, r: 36, label: 'the chess queen became a pawn' },
      { id: 'teacup-count', x: 340, y: 478, r: 34, label: 'a third teacup appeared' },
      { id: 'bun-pencil', x: 205, y: 458, r: 34, label: 'her bun lost its pencil' },
      { id: 'yarn-stripes', x: 176, y: 560, r: 34, label: 'the yarn ball lost its white stripe' },
      { id: 'lamp-shade-pattern', x: 150, y: 88, r: 42, label: 'the lamp shade traded stars for dots' },
      { id: 'rug-medallion', x: 310, y: 536, r: 50, label: 'the rug medallion rounded off' }
    ]
  });
})();
