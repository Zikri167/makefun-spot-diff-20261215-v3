/* Scene 2 — Lantern Night Market. Ten changes hidden in glow and
   crowd: a moon phase, a lantern pattern, awning stripes, a sign
   emblem, counts of pumpkins and balloons, a scarf, a cat patch,
   a price tag and an umbrella's tilt. */
(function () {
  'use strict';
  var K = window.DoublelightKit;
  var W = K.PANEL_W, H = K.PANEL_H;

  function stall(ctx, rng, x, topY, w, o) {
    var counterY = topY + 168;
    /* posts + back cloth */
    K.fillRect(ctx, x + 6, topY + 34, 9, 196, '#4a3220');
    K.fillRect(ctx, x + w - 15, topY + 34, 9, 196, '#4a3220');
    K.fillRect(ctx, x + 12, topY + 44, w - 24, 128,
      K.verticalGradient(ctx, topY + 44, topY + 172, [[0, o.backdrop], [1, K.shade(o.backdrop, -36)]]));
    /* hanging goods silhouettes on the back cloth */
    for (var gI = 0; gI < 5; gI++) {
      var gx = x + 30 + gI * ((w - 60) / 4);
      K.strokeLine(ctx, gx, topY + 48, gx, topY + 66, 'rgba(20,14,40,0.7)', 2);
      K.ellipse(ctx, gx, topY + 78, 7.5, 11, K.shade(o.backdrop, 44));
      K.ellipse(ctx, gx, topY + 98, 6, 8.5, K.shade(o.backdrop, 30));
      K.circle(ctx, gx, topY + 64, 3.4, 'rgba(255,220,170,0.8)');
    }
    /* scalloped awning; stripe count can be a planted difference */
    var stripes = o.stripes || 7;
    var awningH = 46;
    for (var s = 0; s < stripes; s++) {
      var sx = x - 8 + (s / stripes) * (w + 16);
      var sw = (w + 16) / stripes;
      K.fillRect(ctx, sx, topY, sw + 1, awningH - 12,
        s % 2 ? o.awningB : o.awningA);
      K.ellipse(ctx, sx + sw / 2, topY + awningH - 12, sw / 2, 11,
        s % 2 ? o.awningB : o.awningA);
      K.fillRect(ctx, sx, topY, 3, awningH - 12, 'rgba(0,0,0,0.14)');
    }
    K.fillRect(ctx, x - 8, topY - 5, w + 16, 7, K.shade(o.awningA, -42));
    /* counter with plank front + cloth runner */
    K.plankTexture(ctx, rng, x + 2, counterY, w - 4, 62, o.counter, true);
    K.fillRect(ctx, x - 4, counterY - 8, w + 8, 12, o.runner);
    for (var dot = 0; dot < 9; dot++) {
      K.circle(ctx, x + 14 + dot * ((w - 28) / 8), counterY - 2, 2.6, 'rgba(255,255,255,0.75)');
    }
    return counterY;
  }

  function fruitPile(ctx, rng, x, y, w, colors, rows) {
    for (var r = 0; r < rows; r++) {
      var n = Math.max(2, Math.floor(w / 21) - r);
      for (var i = 0; i < n; i++) {
        var fx = x + (i + 0.5) * (w / n) + (rng() - 0.5) * 4;
        var fy = y - r * 15;
        var c = colors[(i + r) % colors.length];
        K.circle(ctx, fx, fy, 10.5, K.verticalGradient(ctx, fy - 10, fy + 10,
          [[0, K.shade(c, 42)], [1, K.shade(c, -30)]]));
        K.ellipse(ctx, fx - 3.4, fy - 4, 3.6, 2.4, 'rgba(255,255,255,0.55)', -0.5);
        K.strokeLine(ctx, fx, fy - 10, fx + 2, fy - 14, '#4a6e2e', 2);
        K.ellipse(ctx, fx + 5, fy - 13, 4.6, 2.4, '#46a86b', 0.5);
      }
    }
  }

  function jarShelf(ctx, rng, x, y, w, rows) {
    var jarColors = ['#ff9e5e', '#ffd166', '#ff7d9c', '#9be15d', '#7dd3fc', '#c792ff', '#ff6b6b'];
    for (var r = 0; r < rows; r++) {
      var shelfY = y + r * 40;
      K.fillRect(ctx, x - 4, shelfY + 26, w + 8, 6, '#5d3c20');
      var n = Math.floor(w / 27);
      for (var i = 0; i < n; i++) {
        var jx = x + 4 + i * 27;
        var c = jarColors[(i * 3 + r * 2) % jarColors.length];
        K.roundRect(ctx, jx, shelfY + 2, 19, 25, 5,
          K.verticalGradient(ctx, shelfY, shelfY + 27, [[0, K.shade(c, 36)], [1, K.shade(c, -26)]]));
        K.fillRect(ctx, jx + 2, shelfY - 3, 15, 6, '#8a5a30');
        K.fillRect(ctx, jx + 3.4, shelfY + 6, 3.4, 15, 'rgba(255,255,255,0.5)');
        K.ellipse(ctx, jx + 9.5, shelfY + 17, 5.4, 4.4, 'rgba(255,246,221,0.85)');
      }
    }
  }

  function balloonBunch(ctx, x, y, o) {
    var balloons = o.balloons;
    balloons.forEach(function (b, i) {
      ctx.strokeStyle = 'rgba(240,230,255,0.65)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y + 118);
      ctx.quadraticCurveTo(x + b[0] * 0.4, y + 70, x + b[0], y + b[1] + 26);
      ctx.stroke();
    });
    balloons.forEach(function (b) {
      var bx = x + b[0], by = y + b[1];
      K.ellipse(ctx, bx, by, 21, 26,
        K.verticalGradient(ctx, by - 26, by + 26, [[0, K.shade(b[2], 52)], [1, K.shade(b[2], -34)]]));
      K.ellipse(ctx, bx - 7, by - 10, 6, 10, 'rgba(255,255,255,0.55)', -0.4);
      K.poly(ctx, [[bx - 4, by + 25], [bx + 4, by + 25], [bx, by + 32]], K.shade(b[2], -30));
      if (b[3] === 'star') K.drawStar(ctx, bx + 3, by + 2, 8, 'rgba(255,246,221,0.9)');
      if (b[3] === 'dots') {
        K.circle(ctx, bx + 6, by - 4, 3, 'rgba(255,255,255,0.8)');
        K.circle(ctx, bx - 2, by + 8, 3, 'rgba(255,255,255,0.8)');
        K.circle(ctx, bx + 9, by + 10, 2.4, 'rgba(255,255,255,0.8)');
      }
    });
  }

  function paint(ctx, alt) {
    var rng = K.makeRng(2027);
    /* night sky + rooftops */
    K.fillRect(ctx, 0, 0, W, 300, K.verticalGradient(ctx, 0, 300, [
      [0, '#141033'], [0.6, '#2a1c52'], [1, '#4a2a63']]));
    K.starField(ctx, rng, 0, 0, W, 210, 130);
    K.brushBand(ctx, rng, 0, 10, W, 190, ['#5a3a8c', '#1d1444'], 44, 50, 0.12);
    /* moon (difference 1: crescent vs full) */
    var moonX = 538, moonY = 74;
    K.circle(ctx, moonX, moonY, 64, K.radialGlow(ctx, moonX, moonY, 64,
      'rgba(255,240,200,0.4)', 'rgba(255,240,200,0)'));
    K.circle(ctx, moonX, moonY, 33, K.verticalGradient(ctx, moonY - 33, moonY + 33,
      [[0, '#fff8e2'], [1, '#f0dca8']]));
    if (!alt.has('moon-phase')) {
      K.circle(ctx, moonX + 17, moonY - 8, 29, '#1d1444');
      K.circle(ctx, moonX - 14, moonY + 8, 5, 'rgba(210,190,150,0.7)');
      K.circle(ctx, moonX - 20, moonY - 12, 3.6, 'rgba(210,190,150,0.7)');
    } else {
      K.circle(ctx, moonX - 12, moonY + 10, 6, 'rgba(210,190,150,0.65)');
      K.circle(ctx, moonX + 14, moonY - 8, 4.6, 'rgba(210,190,150,0.65)');
      K.circle(ctx, moonX + 4, moonY + 18, 3.6, 'rgba(210,190,150,0.65)');
      K.circle(ctx, moonX - 18, moonY - 14, 3.2, 'rgba(210,190,150,0.65)');
    }
    /* rooftops silhouette with chimneys + antennae */
    ctx.fillStyle = '#241a4a';
    ctx.beginPath();
    ctx.moveTo(0, 210);
    var roofs = [[0, 168], [70, 138], [140, 168], [205, 146], [285, 172], [350, 140],
      [430, 166], [495, 148], [560, 170], [620, 152], [620, 210]];
    roofs.forEach(function (p) { ctx.lineTo(p[0], p[1]); });
    ctx.closePath(); ctx.fill();
    [[96, 128], [318, 132], [462, 128]].forEach(function (c) {
      K.fillRect(ctx, c[0], c[1], 15, 30, '#1a1238');
      for (var s = 0; s < 3; s++) {
        K.ellipse(ctx, c[0] + 8 + s * 8, c[1] - 10 - s * 12, 7 + s * 3, 4.6 + s * 1.8,
          'rgba(200,190,230,' + (0.4 - s * 0.1) + ')');
      }
    });
    K.strokeLine(ctx, 238, 150, 238, 106, '#120c2c', 3);
    K.strokeLine(ctx, 222, 118, 254, 118, '#120c2c', 2.4);
    K.strokeLine(ctx, 226, 130, 250, 130, '#120c2c', 2.4);
    /* a few far windows */
    for (var fw = 0; fw < 16; fw++) {
      K.fillRect(ctx, 14 + rng() * 590, 162 + rng() * 36, 7, 10,
        rng() > 0.4 ? 'rgba(255,214,140,0.85)' : 'rgba(90,80,140,0.7)');
    }

    /* overhead lanterns + bulb strings (difference 2: lantern pattern) */
    K.bulbString(ctx, rng, -6, 96, 240, 66, 52, 12,
      ['rgb(255,209,102)', 'rgb(255,125,156)', 'rgb(125,211,252)'], 5);
    K.bulbString(ctx, rng, 240, 66, 470, 92, 48, 11,
      ['rgb(155,225,93)', 'rgb(255,158,94)', 'rgb(199,146,255)'], 5);
    K.bulbString(ctx, rng, 470, 92, 626, 70, 36, 8,
      ['rgb(255,209,102)', 'rgb(125,255,203)'], 5);
    K.paperLantern(ctx, 84, 128, 24, '#ff8a5c', 'stripes', 'rgba(255,246,221,0.7)');
    K.paperLantern(ctx, 168, 104, 20, '#ffd166', alt.has('lantern-pattern') ? 'dots' : 'star', '#c9372c');
    K.paperLantern(ctx, 318, 122, 26, '#ff7d9c', 'dots', 'rgba(255,255,255,0.85)');
    K.paperLantern(ctx, 428, 100, 19, '#7dd3fc', 'plain');
    K.paperLantern(ctx, 492, 140, 22, '#9be15d', 'stripes', 'rgba(255,246,221,0.65)');
    K.paperLantern(ctx, 52, 196, 17, '#c792ff', 'star', '#fff6dd');

    /* ground: cobbles with warm pools of light */
    K.fillRect(ctx, 0, 452, W, 134, K.verticalGradient(ctx, 452, 586,
      [[0, '#3d2c5e'], [1, '#241a42']]));
    var cobbleRng = K.makeRng(88);
    for (var row = 0; row < 5; row++) {
      var cy = 466 + row * 26;
      for (var cx = -10; cx < W + 20; cx += 46) {
        K.ellipse(ctx, cx + (row % 2) * 22 + cobbleRng() * 6, cy,
          21, 10, row % 2 ? 'rgba(110,88,160,0.20)' : 'rgba(88,68,140,0.20)');
        K.ellipse(ctx, cx + (row % 2) * 22, cy - 3, 15, 5, 'rgba(255,214,150,0.10)');
      }
    }
    [110, 310, 510].forEach(function (lx) {
      K.ellipse(ctx, lx, 492, 104, 26, K.radialGlow(ctx, lx, 492, 104,
        'rgba(255,190,100,0.20)', 'rgba(255,190,100,0)'));
    });

    /* --- three stalls --- */
    var leftCounter = stall(ctx, rng, 14, 222, 186, {
      awningA: '#c9372c', awningB: '#f4ead8', backdrop: '#5e2c44',
      counter: '#7a4a2e', runner: '#c9372c', stripes: 7
    });
    var midCounter = stall(ctx, rng, 216, 210, 190, {
      awningA: '#2e7d8c', awningB: '#f4ead8', backdrop: '#24405a',
      counter: '#6d4423', runner: '#2e7d8c',
      stripes: alt.has('awning-stripes') ? 9 : 7
    });
    var rightCounter = stall(ctx, rng, 422, 222, 186, {
      awningA: '#7a4a9e', awningB: '#ffd9ec', backdrop: '#3a2c63',
      counter: '#7a4a2e', runner: '#7a4a9e', stripes: 7
    });

    /* left stall: fruit + pumpkins (difference 5) + price tag (difference 9) */
    fruitPile(ctx, rng, 30, leftCounter - 16, 74, ['#ff8a3c', '#ffa53c', '#ff7d2e'], 3);
    fruitPile(ctx, rng, 112, leftCounter - 16, 70, ['#e83e5e', '#ff5e7d', '#d92c4b'], 3);
    var pumpkins = alt.has('pumpkin-count') ? 2 : 3;
    for (var pk = 0; pk < pumpkins; pk++) {
      var pkx = 52 + pk * 34, pky = leftCounter + 84;
      K.softShadow(ctx, pkx, pky + 14, 19, 5, 0.35);
      K.ellipse(ctx, pkx, pky, 18, 15,
        K.verticalGradient(ctx, pky - 15, pky + 15, [[0, '#ffa53c'], [1, '#d96a1e']]));
      ctx.strokeStyle = 'rgba(150,70,20,0.55)'; ctx.lineWidth = 2;
      [-9, 0, 9].forEach(function (off) {
        ctx.beginPath();
        ctx.ellipse(pkx + off * 0.4, pky, Math.abs(off) + 3, 14.4, 0, 0, Math.PI * 2);
        ctx.stroke();
      });
      K.fillRect(ctx, pkx - 3, pky - 20, 6, 8, '#4a6e2e');
    }
    K.drawCrate(ctx, 128, leftCounter + 52, 56, 40,
      { contents: ['#9be15d', '#ffd166', '#ff7d9c'], seed: 31 });
    /* price tag */
    K.roundRect(ctx, 58, leftCounter - 62, 34, 26, 4, '#fff6dd');
    ctx.strokeStyle = '#b08948'; ctx.lineWidth = 2;
    K.roundRectPath(ctx, 58, leftCounter - 62, 34, 26, 4); ctx.stroke();
    ctx.fillStyle = '#7a3b2e';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(alt.has('price-tag') ? '8' : '5', 75, leftCounter - 48);
    /* left vendor waving */
    K.drawPerson(ctx, 168, leftCounter + 6, 0.94, {
      coat: '#2e7d4f', skin: '#8a5a3a', hat: 'cap', hatColor: '#ffd166',
      apron: '#f4ead8', arms: 'wave'
    });

    /* middle stall: jars + spice cones + vendor scarf (difference 7) */
    jarShelf(ctx, rng, 234, midCounter - 118, 150, 2);
    var spiceColors = ['#e4572e', '#f0a13c', '#c9372c', '#8c5a1e', '#7a4a9e'];
    spiceColors.forEach(function (c, i) {
      var sx = 248 + i * 32;
      K.poly(ctx, [[sx - 15, midCounter - 8], [sx + 15, midCounter - 8], [sx, midCounter - 40]],
        K.verticalGradient(ctx, midCounter - 40, midCounter - 8,
          [[0, K.shade(c, 44)], [1, K.shade(c, -26)]]));
      K.ellipse(ctx, sx, midCounter - 8, 16, 5, '#a06a33');
      K.ellipse(ctx, sx - 3, midCounter - 26, 4, 8, 'rgba(255,255,255,0.35)', 0.4);
    });
    /* steam curls from a hot pot */
    K.ellipse(ctx, 382, midCounter - 18, 19, 8, '#3c3a55');
    K.roundRect(ctx, 364, midCounter - 22, 36, 16, 5, '#55527a');
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    [-8, 2, 11].forEach(function (off, i) {
      ctx.beginPath();
      ctx.moveTo(382 + off, midCounter - 30);
      ctx.quadraticCurveTo(382 + off - 7, midCounter - 46, 382 + off + 3, midCounter - 60 - i * 4);
      ctx.stroke();
    });
    K.drawPerson(ctx, 310, midCounter + 8, 0.98, {
      coat: '#8a2f4b', skin: '#f2c49b', hairStyle: 'bun', hair: '#1d1428',
      apron: '#ffd9ec', arms: 'hold', carry: 'cup',
      scarf: alt.has('vendor-scarf') ? null : '#ffd166'
    });

    /* right stall: toys + balloons (difference 6) + sign (difference 4) */
    jarShelf(ctx, rng, 438, rightCounter - 112, 108, 2);
    /* plush toys row */
    [452, 488, 524].forEach(function (tx, i) {
      var fur = ['#ff9db0', '#a8c8ff', '#ffe29d'][i];
      K.circle(ctx, tx - 9, rightCounter - 30, 6.4, fur);
      K.circle(ctx, tx + 9, rightCounter - 30, 6.4, fur);
      K.circle(ctx, tx, rightCounter - 22, 13, fur);
      K.ellipse(ctx, tx, rightCounter - 17, 6.4, 4.8, '#fff6dd');
      K.circle(ctx, tx - 4.6, rightCounter - 25, 1.9, '#2b2135');
      K.circle(ctx, tx + 4.6, rightCounter - 25, 1.9, '#2b2135');
      K.ellipse(ctx, tx, rightCounter - 19, 2.6, 1.9, '#c9372c');
      K.ellipse(ctx, tx, rightCounter - 4, 12, 9, fur);
      K.drawHeart(ctx, tx, rightCounter - 5, 4.4, '#ff5e7d');
    });
    var balloonSet = [
      [-26, 6, '#ff5e7d', 'dots'], [4, -16, '#ffd166', 'star'],
      [32, 4, '#7dd3fc', null], [-6, 30, '#9be15d', null],
      [26, 34, '#c792ff', 'dots']
    ];
    if (alt.has('balloon-count')) balloonSet = balloonSet.slice(0, 4);
    balloonBunch(ctx, 556, 268, { balloons: balloonSet });
    K.drawPerson(ctx, 470, rightCounter + 8, 0.94, {
      coat: '#4a3577', skin: '#c98a5e', hat: 'pointy', hatColor: '#4b3a8c',
      arms: 'point', facing: 1
    });
    /* hanging sign between middle and right stalls */
    K.strokeLine(ctx, 414, 196, 414, 214, '#241a3d', 3);
    K.roundRect(ctx, 386, 214, 56, 44, 8, '#f4ead8');
    ctx.strokeStyle = '#8a5a30'; ctx.lineWidth = 3.4;
    K.roundRectPath(ctx, 386, 214, 56, 44, 8); ctx.stroke();
    if (alt.has('sign-emblem')) {
      K.drawStar(ctx, 414, 236, 15, '#f0a13c');
    } else {
      K.ellipse(ctx, 410, 236, 17, 10.5, '#2e8bc9');
      K.poly(ctx, [[424, 236], [438, 226], [438, 246]], '#1f6ea8');
      K.circle(ctx, 400, 233, 2.6, '#ffffff');
      K.ellipse(ctx, 412, 232, 7, 4, 'rgba(255,255,255,0.45)', -0.3);
    }

    /* --- crowd foreground --- */
    K.drawPerson(ctx, 66, 578, 1.0, {
      coat: '#c9372c', skin: '#f2c49b', hairStyle: 'long', hair: '#3a2418',
      bow: '#ffd166', carry: 'basket', facing: 1
    });
    K.drawPerson(ctx, 150, 582, 0.78, {
      coat: '#ffd166', skin: '#8a5a3a', hat: 'beanie', hatColor: '#2e7d8c',
      pomColor: '#ff7d9c', arms: 'point', facing: 1
    });
    /* musician with guitar */
    K.drawPerson(ctx, 232, 580, 1.0, {
      coat: '#2e6e6a', skin: '#c98a5e', hat: 'wide', hatColor: '#e8c877',
      bandColor: '#c9372c', carry: 'guitar', arms: 'hold'
    });
    K.ellipse(ctx, 232, 584, 30, 5, 'rgba(255,209,102,0.16)');
    /* cat on crate (difference 8: face patch) */
    K.drawCrate(ctx, 288, 534, 54, 40, { seed: 41 });
    K.drawCat(ctx, 314, 536, 0.98, {
      fur: '#f4ead8', stripes: false, collar: '#2e7d8c',
      tail: 'up', tailTip: '#3a3450',
      patch: alt.has('cat-patch') ? null : '#3a3450'
    });
    K.drawPerson(ctx, 396, 580, 1.0, {
      coat: '#7a4a9e', skin: '#f2c49b', glasses: true, hair: '#d8d2e8',
      carry: 'book', bookColor: '#2e6e6a', scarf: '#ff9db0'
    });
    /* umbrella couple (difference 10: tilt direction) */
    var tilt = alt.has('umbrella-tilt') ? 1 : -1;
    K.drawPerson(ctx, 486, 580, 0.98, {
      coat: '#2e4a8c', skin: '#8a5a3a', hat: 'cap', hatColor: '#f4ead8', arms: 'hold'
    });
    K.drawPerson(ctx, 532, 580, 0.92, {
      coat: '#e4572e', skin: '#f2c49b', hairStyle: 'bun', hair: '#241428', carry: 'basket', facing: -1
    });
    ctx.save();
    ctx.translate(508, 486);
    ctx.rotate(tilt * 0.16);
    K.strokeLine(ctx, 0, 0, 0, 52, '#4a3220', 4);
    for (var seg = 0; seg < 6; seg++) {
      var a0 = Math.PI + (seg / 6) * Math.PI;
      var a1 = Math.PI + ((seg + 1) / 6) * Math.PI;
      ctx.fillStyle = seg % 2 ? '#ffd166' : '#ff7d9c';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 58, a0, a1);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(90,30,50,0.4)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 58, Math.PI, 0); ctx.stroke();
    K.circle(ctx, 0, -60, 4, '#c9372c');
    ctx.restore();
    /* potted plants + foreground lantern framing */
    K.drawPottedPlant(ctx, 196, 584, 0.86, { blooms: 5, bloomColor: '#ffd166', seed: 51 });
    K.drawPottedPlant(ctx, 590, 584, 0.9, { blooms: 6, bloomColor: '#ff7d9c', seed: 57 });
    K.paperLantern(ctx, 24, 84, 30, '#ff6b6b', 'star', '#fff6dd');
    K.paperLantern(ctx, 600, 168, 26, '#ffb45e', 'dots', '#fff6dd');
    K.applyGrainAndVignette(ctx);
  }

  window.__DL_SCENE_LIST = window.__DL_SCENE_LIST || [];
  window.__DL_SCENE_LIST.push({
    id: 'market',
    title: 'Lantern Night Market',
    subtitle: 'Scene 2 · glow and crowd',
    minutes: 4,
    accent: '#ff7d9c',
    paint: paint,
    diffs: [
      { id: 'moon-phase', x: 538, y: 74, r: 44, label: 'the moon filled in' },
      { id: 'lantern-pattern', x: 168, y: 104, r: 32, label: 'a lantern traded its star for dots' },
      { id: 'awning-stripes', x: 311, y: 232, r: 44, label: 'the middle awning gained stripes' },
      { id: 'sign-emblem', x: 414, y: 236, r: 38, label: 'the hanging sign changed its emblem' },
      { id: 'pumpkin-count', x: 120, y: 474, r: 36, label: 'one pumpkin rolled off' },
      { id: 'balloon-count', x: 582, y: 302, r: 40, label: 'a balloon slipped away' },
      { id: 'vendor-scarf', x: 310, y: 330, r: 34, label: 'the spice vendor lost her scarf' },
      { id: 'cat-patch', x: 327, y: 503, r: 34, label: 'the market cat lost its face patch' },
      { id: 'price-tag', x: 75, y: 342, r: 30, label: 'the price tag changed its number' },
      { id: 'umbrella-tilt', x: 508, y: 452, r: 52, label: 'the umbrella leans the other way' }
    ]
  });
})();
