/* Scene 4 — Observatory Under the Aurora. Eleven changes in the
   dark: a comet, a missing constellation star, telescope angle,
   dome shutter, an owl, a star chart, a globe and more. */
(function () {
  'use strict';
  var K = window.DoublelightKit;
  var W = K.PANEL_W, H = K.PANEL_H;

  function auroraBand(ctx, rng, baseY, amp, colors, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    for (var layer = 0; layer < 3; layer++) {
      var grad = K.verticalGradient(ctx, baseY - 70, baseY + 90, [
        [0, colors[layer % colors.length]],
        [1, 'rgba(0,0,0,0)']]);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-10, baseY + layer * 16);
      for (var x = -10; x <= W + 10; x += 31) {
        var y = baseY + layer * 16 + Math.sin(x / 118 + layer * 1.3) * amp
          + Math.sin(x / 47 + layer) * amp * 0.32;
        ctx.lineTo(x, y);
      }
      for (var x2 = W + 10; x2 >= -10; x2 -= 31) {
        var y2 = baseY + 74 + layer * 16 + Math.sin(x2 / 118 + layer * 1.3) * amp;
        ctx.lineTo(x2, y2);
      }
      ctx.closePath();
      ctx.fill();
    }
    /* vertical rays */
    ctx.globalAlpha = alpha * 0.28;
    for (var ray = 0; ray < 46; ray++) {
      var rx = rng() * W;
      var ry = baseY + Math.sin(rx / 118) * amp;
      ctx.strokeStyle = colors[ray % colors.length];
      ctx.lineWidth = 3 + rng() * 5;
      ctx.beginPath();
      ctx.moveTo(rx, ry - 8);
      ctx.lineTo(rx + 7, ry + 52 + rng() * 34);
      ctx.stroke();
    }
    ctx.restore();
  }

  function pineTree(ctx, x, y, s, o) {
    o = o || {};
    var greens = o.palette || ['#14352e', '#1d4a3e', '#276354'];
    K.fillRect(ctx, x - 4 * s, y - 26 * s, 8 * s, 26 * s, '#3a2a20');
    for (var tier = 0; tier < 4; tier++) {
      var tw = (52 - tier * 10) * s;
      var ty = y - 22 * s - tier * 30 * s;
      K.poly(ctx, [[x - tw / 2, ty], [x + tw / 2, ty], [x, ty - 44 * s]],
        greens[tier % greens.length]);
      K.poly(ctx, [[x, ty - 44 * s], [x + tw / 2, ty], [x, ty]], 'rgba(180,230,220,0.13)');
      /* snow dusting */
      K.ellipse(ctx, x - tw * 0.22, ty - 8 * s, tw * 0.2, 3.4 * s, 'rgba(235,245,255,0.75)');
      K.ellipse(ctx, x + tw * 0.18, ty - 20 * s, tw * 0.15, 2.8 * s, 'rgba(235,245,255,0.6)');
    }
    if (o.ornaments) {
      var rng = K.makeRng(o.seed || 3);
      for (var i = 0; i < 9; i++) {
        K.circle(ctx, x + (rng() - 0.5) * 44 * s, y - (36 + rng() * 96) * s, 3 * s,
          K.pick(rng, ['#ffd166', '#ff7d9c', '#7dd3fc']));
      }
    }
  }

  function paint(ctx, alt) {
    var rng = K.makeRng(4049);
    /* deep night sky */
    K.fillRect(ctx, 0, 0, W, 440, K.verticalGradient(ctx, 0, 440, [
      [0, '#070b26'], [0.45, '#101a42'], [0.8, '#1d2c5e'], [1, '#2a3a6e']]));
    K.starField(ctx, rng, 0, 0, W, 360, 240);
    /* milky way diagonal */
    ctx.save();
    ctx.translate(310, 170);
    ctx.rotate(-0.62);
    for (var mw = 0; mw < 150; mw++) {
      var mx = (rng() - 0.5) * 640;
      var my = (rng() - 0.5) * (64 - Math.abs(mx) / 9);
      K.circle(ctx, mx, my, 1 + rng() * 2.6,
        'rgba(220,232,255,' + (0.25 + rng() * 0.6) + ')');
    }
    ctx.restore();
    /* aurora (difference 11: a whole band missing) */
    auroraBand(ctx, rng, 96, 30, ['rgba(90,255,190,0.5)', 'rgba(80,200,255,0.4)', 'rgba(170,120,255,0.35)'], 0.85);
    if (!alt.has('aurora-band')) {
      auroraBand(ctx, rng, 196, 22, ['rgba(90,255,190,0.4)', 'rgba(120,160,255,0.35)'], 0.6);
    }
    /* crescent moon + halo */
    K.circle(ctx, 84, 76, 56, K.radialGlow(ctx, 84, 76, 56,
      'rgba(255,246,214,0.42)', 'rgba(255,246,214,0)'));
    K.circle(ctx, 84, 76, 27, '#fdf3d0');
    K.circle(ctx, 97, 67, 23, '#0d1436');
    K.circle(ctx, 72, 86, 4, 'rgba(210,195,160,0.7)');
    /* comet (difference 1: tail sweeps the other way) */
    var cometX = 452, cometY = 88;
    var tailDir = alt.has('comet-tail') ? 1 : -1;
    for (var streak = 0; streak < 7; streak++) {
      var spread = (streak - 3) * 7;
      var grad = ctx.createLinearGradient(cometX, cometY,
        cometX + tailDir * 128, cometY - 44 + spread * 2.4);
      grad.addColorStop(0, 'rgba(190,240,255,0.85)');
      grad.addColorStop(1, 'rgba(190,240,255,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 5.5 - Math.abs(streak - 3) * 0.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cometX, cometY + spread * 0.4);
      ctx.quadraticCurveTo(cometX + tailDir * 66, cometY - 22 + spread,
        cometX + tailDir * 128, cometY - 44 + spread * 2.4);
      ctx.stroke();
    }
    K.circle(ctx, cometX, cometY, 17, K.radialGlow(ctx, cometX, cometY, 17,
      'rgba(220,250,255,0.95)', 'rgba(220,250,255,0)'));
    K.circle(ctx, cometX, cometY, 7.5, '#ffffff');
    /* the Ladle constellation (difference 2: one star missing) */
    var ladle = [[196, 128], [228, 112], [262, 118], [290, 140], [322, 132], [330, 164], [298, 172]];
    ctx.strokeStyle = 'rgba(170,205,255,0.55)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ladle.forEach(function (p, i) {
      if (alt.has('constellation-star') && i === 4) return;
      if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    ladle.forEach(function (p, i) {
      if (alt.has('constellation-star') && i === 4) return;
      K.circle(ctx, p[0], p[1], 10, K.radialGlow(ctx, p[0], p[1], 10,
        'rgba(200,228,255,0.8)', 'rgba(200,228,255,0)'));
      K.drawStar(ctx, p[0], p[1], 6.4, '#ffffff');
    });
    /* distant ridge + pine forest */
    K.poly(ctx, [[0, 440], [0, 372], [130, 338], [280, 366], [430, 336], [620, 368], [620, 440]],
      '#16224a');
    for (var pine = 0; pine < 15; pine++) {
      var px = 8 + pine * 43 + rng() * 14;
      if (px > 196 && px < 440) continue;
      pineTree(ctx, px, 448, 0.62 + rng() * 0.3, { seed: pine * 3 + 1 });
    }
    /* snowy hill the observatory sits on */
    K.poly(ctx, [[0, 586], [0, 470], [170, 428], [360, 414], [520, 438], [620, 466], [620, 586]],
      K.verticalGradient(ctx, 414, 586, [[0, '#dfeaf5'], [0.4, '#b9cfe4'], [1, '#8aa8c8']]));
    K.brushBand(ctx, rng, 0, 440, W, 130, ['#ffffff', '#9db8d8'], 44, 54, 0.16);
    K.shimmerLines(ctx, rng, 0, 452, W, 116, ['#ffffff', '#cfe2f5'], 40);
    /* footprints up the path */
    ctx.fillStyle = 'rgba(110,140,180,0.55)';
    for (var step = 0; step < 9; step++) {
      var fx2 = 96 + step * 26;
      var fy2 = 566 - step * 11;
      K.ellipse(ctx, fx2, fy2, 7, 3.6, ctx.fillStyle, -0.4);
      K.ellipse(ctx, fx2 + 13, fy2 - 6, 7, 3.6, ctx.fillStyle, -0.4);
    }

    /* --- observatory building --- */
    var bx = 218, by = 428; /* base centre-ish */
    K.softShadow(ctx, 318, by + 8, 128, 14, 0.3);
    K.fillRect(ctx, bx, by - 108, 200, 108,
      K.verticalGradient(ctx, by - 108, by, [[0, '#8c7a9e'], [1, '#5e4e78']]));
    K.brickTexture(ctx, rng, bx, by - 108, 200, 108, 'rgba(30,20,50,0.3)', 16);
    K.fillRect(ctx, bx - 8, by - 118, 216, 13, '#463a63');
    /* warm windows + door */
    K.litWindow(ctx, bx + 22, by - 84, 30, 42, { panes: 2, curtain: true, silhouette: 'cat' });
    K.litWindow(ctx, bx + 148, by - 84, 30, 42, { panes: 2, silhouette: 'plant' });
    K.roundRect(ctx, bx + 84, by - 72, 34, 72, 15, '#3a2c50');
    K.ellipse(ctx, bx + 101, by - 54, 8, 10, '#ffe9a8');
    ctx.strokeStyle = '#2c2144'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(bx + 101, by - 54, 8, 10, 0, 0, Math.PI * 2); ctx.stroke();
    K.circle(ctx, bx + 111, by - 34, 3, '#ffd166');
    K.drawHeart(ctx, bx + 101, by - 84, 6, '#ff7d9c');
    /* wreath beside the door */
    ctx.strokeStyle = '#2e7d4f'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(bx + 66, by - 58, 11, 0, Math.PI * 2); ctx.stroke();
    for (var berry = 0; berry < 7; berry++) {
      var ba = (berry / 7) * Math.PI * 2;
      K.circle(ctx, bx + 66 + Math.cos(ba) * 11, by - 58 + Math.sin(ba) * 11, 2.6, '#ff5e7d');
    }
    /* dome with shutter slit (difference 4: slit width) */
    var domeCx = 318, domeCy = by - 116;
    var domeGrad = K.verticalGradient(ctx, domeCy - 118, domeCy, [
      [0, '#7d94b8'], [0.6, '#54688f'], [1, '#3c4c70']]);
    ctx.fillStyle = domeGrad;
    ctx.beginPath();
    ctx.arc(domeCx, domeCy, 104, Math.PI, 0);
    ctx.closePath(); ctx.fill();
    /* dome panel seams */
    ctx.strokeStyle = 'rgba(24,34,64,0.5)'; ctx.lineWidth = 2.4;
    [-64, -32, 32, 64].forEach(function (off) {
      ctx.beginPath();
      ctx.moveTo(domeCx + off, domeCy);
      ctx.quadraticCurveTo(domeCx + off * 0.86, domeCy - 74, domeCx + off * 0.4, domeCy - 100);
      ctx.stroke();
    });
    [36, 68].forEach(function (rise) {
      ctx.beginPath();
      ctx.ellipse(domeCx, domeCy, 104, rise + 36, 0, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    });
    /* snow cap */
    ctx.fillStyle = 'rgba(240,248,255,0.92)';
    ctx.beginPath();
    ctx.arc(domeCx - 34, domeCy - 82, 52, Math.PI * 1.02, Math.PI * 1.72);
    ctx.quadraticCurveTo(domeCx - 60, domeCy - 62, domeCx - 86, domeCy - 58);
    ctx.closePath(); ctx.fill();
    var slitW = alt.has('dome-slit') ? 30 : 52;
    ctx.fillStyle = '#0d1436';
    ctx.beginPath();
    ctx.moveTo(domeCx - slitW / 2, domeCy);
    ctx.lineTo(domeCx - slitW / 2 + 8, domeCy - 102);
    ctx.quadraticCurveTo(domeCx, domeCy - 114, domeCx + slitW / 2 - 8, domeCy - 102);
    ctx.lineTo(domeCx + slitW / 2, domeCy);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#2c3a5e'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(domeCx - slitW / 2, domeCy);
    ctx.lineTo(domeCx - slitW / 2 + 8, domeCy - 102);
    ctx.moveTo(domeCx + slitW / 2, domeCy);
    ctx.lineTo(domeCx + slitW / 2 - 8, domeCy - 102);
    ctx.stroke();
    /* telescope poking out (difference 3: aim angle) */
    ctx.save();
    ctx.translate(domeCx, domeCy - 44);
    ctx.rotate(alt.has('telescope-angle') ? -0.98 : -0.62);
    var tubeGrad = ctx.createLinearGradient(0, -15, 0, 15);
    tubeGrad.addColorStop(0, '#e8c877');
    tubeGrad.addColorStop(0.5, '#c9853d');
    tubeGrad.addColorStop(1, '#8a5a1e');
    K.roundRect(ctx, -16, -14, 148, 28, 12, tubeGrad);
    K.fillRect(ctx, 114, -16, 16, 32, '#5e4423');
    K.ellipse(ctx, 132, 0, 6, 13, '#a8e0f5');
    K.ellipse(ctx, 132, 0, 3.4, 8, '#dff6ff');
    K.fillRect(ctx, 18, -17, 8, 34, '#8a5a1e');
    K.fillRect(ctx, 52, -17, 8, 34, '#8a5a1e');
    /* finder scope */
    K.roundRect(ctx, 30, -27, 52, 10, 5, '#54688f');
    K.fillRect(ctx, -30, -9, 16, 18, '#3c4c70');
    K.circle(ctx, -32, 0, 6, '#2c3a5e');
    ctx.restore();
    K.circle(ctx, domeCx, domeCy - 44, 13, '#463a63');
    K.circle(ctx, domeCx, domeCy - 44, 6, '#ffd166');

    /* pine + owl (difference 5: owl present vs gone) */
    pineTree(ctx, 96, 486, 1.18, { ornaments: true, seed: 19 });
    pineTree(ctx, 552, 492, 1.08, { ornaments: true, seed: 23 });
    K.strokeLine(ctx, 118, 402, 168, 390, '#3a2a20', 7);
    if (!alt.has('owl-present')) {
      var ox = 150, oy = 366;
      K.ellipse(ctx, ox, oy + 8, 17, 21, '#8a6a4a');
      K.ellipse(ctx, ox, oy + 14, 11, 14, '#e8d8b8');
      for (var feather = 0; feather < 3; feather++) {
        ctx.strokeStyle = 'rgba(120,88,56,0.6)'; ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ox, oy + 8 + feather * 8, 7, 0.2, Math.PI - 0.2);
        ctx.stroke();
      }
      K.ellipse(ctx, ox - 15, oy + 6, 7, 15, '#6d5238', 0.3);
      K.ellipse(ctx, ox + 15, oy + 6, 7, 15, '#6d5238', -0.3);
      K.circle(ctx, ox, oy - 12, 14.5, '#9a7a56');
      K.poly(ctx, [[ox - 12, oy - 20], [ox - 8, oy - 31], [ox - 3, oy - 22]], '#6d5238');
      K.poly(ctx, [[ox + 12, oy - 20], [ox + 8, oy - 31], [ox + 3, oy - 22]], '#6d5238');
      K.circle(ctx, ox - 6, oy - 12, 6.4, '#fff6dd');
      K.circle(ctx, ox + 6, oy - 12, 6.4, '#fff6dd');
      K.circle(ctx, ox - 6, oy - 12, 3.2, '#2b2135');
      K.circle(ctx, ox + 6, oy - 12, 3.2, '#2b2135');
      K.circle(ctx, ox - 5, oy - 13.4, 1.2, '#ffffff');
      K.circle(ctx, ox + 7, oy - 13.4, 1.2, '#ffffff');
      K.poly(ctx, [[ox - 3.4, oy - 6], [ox + 3.4, oy - 6], [ox, oy - 1]], '#f0a13c');
      K.strokeLine(ctx, ox - 6, oy + 28, ox - 6, oy + 34, '#f0a13c', 3);
      K.strokeLine(ctx, ox + 6, oy + 28, ox + 6, oy + 34, '#f0a13c', 3);
    }

    /* --- foreground terrace: astronomer, chart, globe, cat --- */
    K.plankTexture(ctx, rng, 150, 520, 340, 66, '#5e4630', true);
    K.fillRect(ctx, 150, 520, 340, 6, '#46341f');
    /* star chart easel (difference 7: moon-phase count) */
    var chartX = 196, chartY = 452;
    K.strokeLine(ctx, chartX - 30, chartY + 74, chartX - 8, chartY - 6, '#4a3220', 6);
    K.strokeLine(ctx, chartX + 34, chartY + 74, chartX + 12, chartY - 6, '#4a3220', 6);
    K.roundRect(ctx, chartX - 40, chartY - 34, 84, 72, 5, '#fdf6e0');
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3.4;
    K.roundRectPath(ctx, chartX - 40, chartY - 34, 84, 72, 5); ctx.stroke();
    ctx.fillStyle = '#2c3a6e';
    ctx.fillRect(chartX - 34, chartY - 28, 72, 44);
    var chartRng = K.makeRng(55);
    K.starField(ctx, chartRng, chartX - 32, chartY - 26, 68, 40, 34);
    ctx.strokeStyle = 'rgba(170,205,255,0.8)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(chartX - 24, chartY - 8);
    ctx.lineTo(chartX - 8, chartY - 18);
    ctx.lineTo(chartX + 8, chartY - 12);
    ctx.lineTo(chartX + 22, chartY - 22);
    ctx.stroke();
    var phases = alt.has('chart-phases') ? 3 : 5;
    for (var ph = 0; ph < phases; ph++) {
      var phx = chartX - 26 + ph * (52 / Math.max(1, phases - 1));
      var phy = chartY + 27;
      K.circle(ctx, phx, phy, 7, '#f0dca8');
      ctx.strokeStyle = '#b08948'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(phx, phy, 7, 0, Math.PI * 2); ctx.stroke();
      if (ph > 0 && ph < phases - 1) {
        K.circle(ctx, phx + (ph - (phases - 1) / 2) * 2.6, phy - 1, 6, '#fdf6e0');
      }
    }
    /* astronomer (difference 6: scarf pattern) */
    K.drawPerson(ctx, 316, 578, 1.06, {
      coat: '#4b3a8c', skin: '#f2c49b', hat: 'pointy', hatColor: '#4b3a8c',
      scarf: '#ffd166', arms: 'point', facing: 1, glasses: true
    });
    if (!alt.has('scarf-stars')) {
      K.drawStar(ctx, 324, 540, 4.4, '#c9372c');
      K.drawStar(ctx, 322, 552, 3.8, '#c9372c');
    } else {
      K.fillRect(ctx, 319, 536, 8, 3.4, '#c9372c');
      K.fillRect(ctx, 319, 546, 8, 3.4, '#c9372c');
      K.fillRect(ctx, 319, 556, 8, 3.4, '#c9372c');
    }
    /* small tripod telescope beside her */
    ctx.save();
    ctx.translate(386, 512);
    ctx.rotate(-0.72);
    K.roundRect(ctx, -34, -9, 84, 18, 8, '#7d94b8');
    K.fillRect(ctx, 40, -11, 12, 22, '#54688f');
    K.ellipse(ctx, 53, 0, 4.4, 9, '#dff6ff');
    ctx.restore();
    ctx.strokeStyle = '#46341f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(386, 518); ctx.lineTo(362, 578); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(386, 518); ctx.lineTo(410, 578); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(386, 518); ctx.lineTo(386, 578); ctx.stroke();
    K.circle(ctx, 386, 514, 8, '#c9853d');
    /* globe (difference 10: axis tilt) */
    var globeX = 458, globeY = 512;
    K.ellipse(ctx, globeX, globeY + 44, 26, 7, '#46341f');
    K.fillRect(ctx, globeX - 4, globeY + 26, 8, 18, '#5d4423');
    ctx.save();
    ctx.translate(globeX, globeY);
    ctx.rotate(alt.has('globe-tilt') ? 0.42 : -0.1);
    K.circle(ctx, 0, 0, 30, K.verticalGradient(ctx, -30, 30, [[0, '#7dc4e8'], [1, '#2e7db5']]));
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.clip();
    K.ellipse(ctx, -12, -10, 13, 9, '#46a86b', 0.5);
    K.ellipse(ctx, -6, 12, 8, 12, '#6fbf7f', 0.3);
    K.ellipse(ctx, 14, -4, 11, 8, '#46a86b', -0.4);
    K.ellipse(ctx, 16, 16, 7, 5, '#e8c877');
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.6;
    [-18, 0, 18].forEach(function (lat) {
      ctx.beginPath(); ctx.ellipse(0, lat, 30, 7, 0, 0, Math.PI * 2); ctx.stroke();
    });
    K.ellipse(ctx, -11, -14, 12, 7, 'rgba(255,255,255,0.4)', -0.5);
    ctx.restore();
    ctx.strokeStyle = '#c9853d'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(0, 0, 34, -Math.PI * 0.42, Math.PI * 0.58); ctx.stroke();
    K.strokeLine(ctx, 0, -40, 0, 40, '#8a5a1e', 3);
    ctx.restore();
    /* stack of star atlases + cat (difference 9: tail) */
    var bookColors = ['#8a2f4b', '#2e6e6a', '#4b3a8c'];
    bookColors.forEach(function (c, i) {
      K.roundRect(ctx, 498 - i * 3, 552 - i * 17, 64 - i * 6, 16, 3, c);
      K.fillRect(ctx, 502 - i * 3, 556 - i * 17, 52 - i * 6, 3, 'rgba(255,246,221,0.75)');
      K.drawStar(ctx, 514 - i * 3, 560 - i * 17, 4.4, '#ffd166');
    });
    K.drawCat(ctx, 528, 520, 0.9, {
      fur: '#2e2a44', stripes: false, collar: '#ffd166',
      tail: alt.has('cat-tail') ? 'curl' : 'up', tailTip: '#ffd166',
      eyeColor: '#9be15d'
    });
    /* lantern on the terrace (difference 8: flame vs star bulb) */
    K.streetLamp(ctx, 132, 580, 0.92, { flame: alt.has('lamp-flame') ? 'none' : 'flame' });
    if (alt.has('lamp-flame')) {
      K.drawStar(ctx, 132, 580 - 116 * 0.92, 9, '#fff3c4');
    }
    /* mugs + thermos on the terrace rail */
    K.roundRect(ctx, 248, 502, 20, 24, 4, '#c9372c');
    K.fillRect(ctx, 248, 502, 20, 6, '#8c2434');
    K.ellipse(ctx, 258, 514, 5, 6, 'rgba(255,255,255,0.5)');
    K.roundRect(ctx, 274, 508, 16, 18, 4, '#2e7d8c');
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(282, 504);
    ctx.quadraticCurveTo(278, 494, 283, 486); ctx.stroke();
    /* snowman sentry */
    K.circle(ctx, 64, 548, 26, '#f2f8ff');
    K.circle(ctx, 64, 506, 18, '#f8fcff');
    K.circle(ctx, 58, 502, 2.6, '#2b2135');
    K.circle(ctx, 70, 502, 2.6, '#2b2135');
    K.poly(ctx, [[64, 506], [84, 510], [64, 513]], '#f07d2e');
    K.ellipse(ctx, 54, 512, 4.6, 3, 'rgba(255,150,160,0.7)');
    K.roundRect(ctx, 46, 520, 36, 9, 4.5, '#c9372c');
    K.roundRect(ctx, 70, 527, 9, 24, 4, '#a82c3e');
    K.circle(ctx, 64, 538, 3, '#2b2135');
    K.circle(ctx, 64, 552, 3, '#2b2135');
    ctx.strokeStyle = '#5d4423'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(42, 536); ctx.lineTo(18, 518); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(86, 536); ctx.lineTo(108, 522); ctx.stroke();
    /* falling snow */
    for (var flake = 0; flake < 70; flake++) {
      K.circle(ctx, rng() * W, rng() * H, 1.4 + rng() * 2.2,
        'rgba(255,255,255,' + (0.4 + rng() * 0.55) + ')');
    }
    K.applyGrainAndVignette(ctx);
  }

  window.__DL_SCENE_LIST = window.__DL_SCENE_LIST || [];
  window.__DL_SCENE_LIST.push({
    id: 'observatory',
    title: 'Observatory Aurora',
    subtitle: 'Scene 4 · eleven in the dark',
    minutes: 5,
    accent: '#7dd3fc',
    paint: paint,
    diffs: [
      { id: 'comet-tail', x: 392, y: 62, r: 52, label: 'the comet tail sweeps the other way' },
      { id: 'constellation-star', x: 322, y: 132, r: 34, label: 'a Ladle star went missing' },
      { id: 'telescope-angle', x: 366, y: 232, r: 52, label: 'the great telescope aims higher' },
      { id: 'dome-slit', x: 318, y: 262, r: 44, label: 'the dome shutter narrowed' },
      { id: 'owl-present', x: 150, y: 362, r: 42, label: 'the owl flew off its branch' },
      { id: 'scarf-stars', x: 323, y: 546, r: 32, label: 'her scarf traded stars for stripes' },
      { id: 'chart-phases', x: 196, y: 479, r: 40, label: 'the chart shows fewer moon phases' },
      { id: 'lamp-flame', x: 132, y: 473, r: 36, label: 'the lamp flame became a star bulb' },
      { id: 'cat-tail', x: 512, y: 492, r: 38, label: 'the atlas cat lowered its tail' },
      { id: 'globe-tilt', x: 458, y: 512, r: 44, label: 'the globe tilted on its axis' },
      { id: 'aurora-band', x: 120, y: 208, r: 54, label: 'an aurora band faded away' }
    ]
  });
})();
