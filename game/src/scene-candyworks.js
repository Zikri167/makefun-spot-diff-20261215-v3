/* Scene 6 — The Candyworks. The final hunt: fourteen small changes
   on the factory floor — gears, valves, conveyor sweets, a swirl
   direction, a cherry, bubbles and drips. */
(function () {
  'use strict';
  var K = window.DoublelightKit;
  var W = K.PANEL_W, H = K.PANEL_H;

  function gear(ctx, x, y, r, teeth, color, hubColor) {
    ctx.fillStyle = color;
    for (var i = 0; i < teeth; i++) {
      var a = (i / teeth) * Math.PI * 2;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      K.roundRect(ctx, r - 4, -r * 0.17, r * 0.34, r * 0.34, 3, color);
      ctx.restore();
    }
    K.circle(ctx, x, y, r, K.verticalGradient(ctx, y - r, y + r,
      [[0, K.shade(color, 34)], [1, K.shade(color, -34)]]));
    K.circle(ctx, x, y, r * 0.62, K.shade(color, -18));
    for (var hole = 0; hole < 5; hole++) {
      var ha = (hole / 5) * Math.PI * 2 + 0.4;
      K.circle(ctx, x + Math.cos(ha) * r * 0.42, y + Math.sin(ha) * r * 0.42,
        r * 0.15, 'rgba(40,24,40,0.55)');
    }
    K.circle(ctx, x, y, r * 0.26, hubColor || '#ffd166');
    K.circle(ctx, x - r * 0.08, y - r * 0.08, r * 0.09, 'rgba(255,255,255,0.75)');
  }

  function lollipop(ctx, x, y, r, colors, swirlDir) {
    K.softShadow(ctx, x, y + r + 34, r * 0.7, 5, 0.25);
    K.fillRect(ctx, x - 3.4, y + r - 6, 6.8, 42, '#fff6dd');
    K.circle(ctx, x, y, r, '#fff6dd');
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r - 3, 0, Math.PI * 2); ctx.clip();
    for (var arm = 0; arm < 6; arm++) {
      ctx.fillStyle = colors[arm % colors.length];
      ctx.beginPath();
      ctx.moveTo(x, y);
      var a0 = (arm / 6) * Math.PI * 2;
      ctx.arc(x, y, r, a0, a0 + Math.PI / 3.4);
      ctx.closePath(); ctx.fill();
    }
    /* spiral overlay gives the swirl its handedness */
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = r * 0.16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (var t = 0; t <= 1.001; t += 0.04) {
      var ang = swirlDir * t * Math.PI * 4.4 + 0.6;
      var rad = 3 + t * (r - 9);
      var px = x + Math.cos(ang) * rad;
      var py = y + Math.sin(ang) * rad;
      if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(140,60,90,0.45)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, r - 1.5, 0, Math.PI * 2); ctx.stroke();
    K.ellipse(ctx, x - r * 0.36, y - r * 0.42, r * 0.34, r * 0.2, 'rgba(255,255,255,0.55)', -0.5);
  }

  function wrappedCandy(ctx, x, y, s, color, pattern) {
    K.poly(ctx, [[x - 12 * s, y], [x - 25 * s, y - 10 * s], [x - 21 * s, y],
      [x - 25 * s, y + 10 * s]], K.shade(color, -18));
    K.poly(ctx, [[x + 12 * s, y], [x + 25 * s, y - 10 * s], [x + 21 * s, y],
      [x + 25 * s, y + 10 * s]], K.shade(color, -18));
    K.ellipse(ctx, x, y, 15 * s, 11 * s,
      K.verticalGradient(ctx, y - 11 * s, y + 11 * s,
        [[0, K.shade(color, 44)], [1, K.shade(color, -30)]]));
    if (pattern === 'stripes') {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(x, y, 15 * s, 11 * s, 0, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      [-8, 0, 8].forEach(function (off) {
        ctx.save();
        ctx.translate(x + off * s, y);
        ctx.rotate(0.5);
        ctx.fillRect(-2.4 * s, -13 * s, 4.8 * s, 26 * s);
        ctx.restore();
      });
      ctx.restore();
    } else if (pattern === 'dots') {
      K.circle(ctx, x - 6 * s, y - 3 * s, 2.6 * s, 'rgba(255,255,255,0.85)');
      K.circle(ctx, x + 4 * s, y + 4 * s, 2.6 * s, 'rgba(255,255,255,0.85)');
      K.circle(ctx, x + 7 * s, y - 5 * s, 2 * s, 'rgba(255,255,255,0.85)');
    } else if (pattern === 'star') {
      K.drawStar(ctx, x, y, 6.4 * s, '#fff6dd');
    }
    K.ellipse(ctx, x - 5 * s, y - 5 * s, 5 * s, 3 * s, 'rgba(255,255,255,0.6)', -0.4);
  }

  function cupcake(ctx, x, y, s, o) {
    o = o || {};
    K.softShadow(ctx, x, y + 3, 30 * s, 6 * s, 0.28);
    /* wrapper with pleats */
    K.poly(ctx, [[x - 26 * s, y - 30 * s], [x + 26 * s, y - 30 * s],
      [x + 19 * s, y], [x - 19 * s, y]], o.wrapper || '#ff7d9c');
    ctx.strokeStyle = 'rgba(140,40,70,0.45)'; ctx.lineWidth = 2.4 * s;
    for (var pleat = -3; pleat <= 3; pleat++) {
      ctx.beginPath();
      ctx.moveTo(x + pleat * 7 * s, y - 29 * s);
      ctx.lineTo(x + pleat * 5.4 * s, y - 2 * s);
      ctx.stroke();
    }
    /* frosting swirls */
    var frost = o.frosting || '#fff1f6';
    K.ellipse(ctx, x, y - 34 * s, 30 * s, 13 * s, frost);
    K.ellipse(ctx, x - 4 * s, y - 47 * s, 23 * s, 12 * s, K.shade(frost, 6));
    K.ellipse(ctx, x + 2 * s, y - 59 * s, 15 * s, 10 * s, frost);
    K.ellipse(ctx, x + 5 * s, y - 69 * s, 8 * s, 7 * s, K.shade(frost, 8));
    ctx.strokeStyle = 'rgba(220,150,180,0.55)'; ctx.lineWidth = 2.6 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y - 40 * s, 24 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(x - 2 * s, y - 53 * s, 17 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    /* sprinkles */
    var rng = K.makeRng(o.seed || 7);
    var sprinkleColors = ['#ff5e7d', '#ffd166', '#7dd3fc', '#9be15d', '#c792ff'];
    for (var sp = 0; sp < (o.sprinkles == null ? 16 : o.sprinkles); sp++) {
      var sx = x + (rng() - 0.5) * 44 * s;
      var sy = y - (36 + rng() * 34) * s;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(rng() * Math.PI);
      K.roundRect(ctx, -4 * s, -1.6 * s, 8 * s, 3.2 * s, 1.6 * s,
        sprinkleColors[sp % sprinkleColors.length]);
      ctx.restore();
    }
    if (o.cherry) {
      K.circle(ctx, x + 6 * s, y - 79 * s, 8.4 * s,
        K.verticalGradient(ctx, y - 87 * s, y - 71 * s, [[0, '#ff8fa8'], [1, '#c9184a']]));
      K.ellipse(ctx, x + 3 * s, y - 83 * s, 3 * s, 2.2 * s, 'rgba(255,255,255,0.8)', -0.5);
      ctx.strokeStyle = '#4a6e2e'; ctx.lineWidth = 2.6 * s;
      ctx.beginPath(); ctx.moveTo(x + 6 * s, y - 86 * s);
      ctx.quadraticCurveTo(x + 12 * s, y - 96 * s, x + 19 * s, y - 94 * s); ctx.stroke();
      K.ellipse(ctx, x + 20 * s, y - 93 * s, 6 * s, 3.2 * s, '#46a86b', 0.4);
    }
  }

  function candyJar(ctx, x, y, w, h, o) {
    o = o || {};
    K.softShadow(ctx, x + w / 2, y + h + 3, w * 0.54, 5, 0.28);
    K.roundRect(ctx, x, y, w, h, 12, 'rgba(220,240,250,0.34)');
    var rng = K.makeRng(o.seed || 5);
    var colors = o.colors || ['#ff7d9c', '#ffd166', '#7dd3fc', '#9be15d'];
    for (var i = 0; i < 26; i++) {
      var cx = x + 9 + rng() * (w - 18);
      var cy = y + h - 10 - rng() * (h - 34);
      K.circle(ctx, cx, cy, 7.4, colors[i % colors.length]);
      K.ellipse(ctx, cx - 2.4, cy - 2.8, 2.8, 1.9, 'rgba(255,255,255,0.65)', -0.5);
    }
    ctx.strokeStyle = 'rgba(120,160,190,0.75)'; ctx.lineWidth = 3;
    K.roundRectPath(ctx, x, y, w, h, 12); ctx.stroke();
    K.fillRect(ctx, x + 7, y + 8, 7, h - 22, 'rgba(255,255,255,0.4)');
    K.roundRect(ctx, x - 3, y - 13, w + 6, 15, 6, o.lid || '#c9372c');
    K.circle(ctx, x + w / 2, y - 17, 6.4, K.shade(o.lid || '#c9372c', 30));
    /* label */
    K.roundRect(ctx, x + w / 2 - 17, y + h / 2 - 15, 34, 30, 6, '#fff6dd');
    ctx.strokeStyle = '#d8b878'; ctx.lineWidth = 2.2;
    K.roundRectPath(ctx, x + w / 2 - 17, y + h / 2 - 15, 34, 30, 6); ctx.stroke();
    if (o.label === 'heart') K.drawHeart(ctx, x + w / 2, y + h / 2, 8, '#ff5e7d');
    else if (o.label === 'star') K.drawStar(ctx, x + w / 2, y + h / 2, 10, '#f0a13c');
    else if (o.label === 'moon') {
      K.circle(ctx, x + w / 2, y + h / 2, 9, '#f0dca8');
      K.circle(ctx, x + w / 2 + 5, y + h / 2 - 3, 7.4, '#fff6dd');
    }
  }

  function paint(ctx, alt) {
    var rng = K.makeRng(6067);
    /* mint-tiled factory wall */
    K.fillRect(ctx, 0, 0, W, 452, K.verticalGradient(ctx, 0, 452, [
      [0, '#f3cfe0'], [0.5, '#eab4cf'], [1, '#dd94ba']]));
    ctx.strokeStyle = 'rgba(190,120,160,0.35)'; ctx.lineWidth = 2;
    for (var tileY = 34; tileY < 452; tileY += 42) {
      ctx.beginPath(); ctx.moveTo(0, tileY); ctx.lineTo(W, tileY); ctx.stroke();
    }
    for (var tileX = 40; tileX < W; tileX += 62) {
      ctx.beginPath(); ctx.moveTo(tileX, 0); ctx.lineTo(tileX, 452); ctx.stroke();
    }
    K.brushBand(ctx, rng, 0, 0, W, 440, ['#ffffff', '#e8a8c8'], 40, 50, 0.10);
    /* checker floor */
    K.fillRect(ctx, 0, 452, W, 134, '#f9eef4');
    for (var fx = 0; fx < 10; fx++) {
      for (var fy = 0; fy < 4; fy++) {
        if ((fx + fy) % 2 === 0) {
          K.poly(ctx, [
            [fx * 66 - fy * 12, 452 + fy * 34], [(fx + 1) * 66 - fy * 12, 452 + fy * 34],
            [(fx + 1) * 66 - (fy + 1) * 12, 452 + (fy + 1) * 34],
            [fx * 66 - (fy + 1) * 12, 452 + (fy + 1) * 34]], '#d98cb3');
        }
      }
    }
    K.fillRect(ctx, 0, 452, W, 5, 'rgba(160,80,120,0.5)');

    /* arched window to the gumdrop hills (difference 8: hill count) */
    var winX = 492, winY = 128;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(winX - 74, winY + 84);
    ctx.lineTo(winX - 74, winY - 34);
    ctx.arc(winX, winY - 34, 74, Math.PI, 0);
    ctx.lineTo(winX + 74, winY + 84);
    ctx.closePath(); ctx.clip();
    K.fillRect(ctx, winX - 74, winY - 108, 148, 192,
      K.verticalGradient(ctx, winY - 108, winY + 84, [[0, '#a8e0f5'], [1, '#fdf3d0']]));
    K.circle(ctx, winX + 40, winY - 66, 19, '#fff3c4');
    K.cloudPuff(ctx, winX - 34, winY - 58, 0.55, 'rgba(255,255,255,0.92)', 'rgba(160,190,220,0.4)');
    var hills = [
      [-52, 30, '#ff9db0'], [6, 44, '#9be15d'], [56, 30, '#c792ff']
    ];
    if (alt.has('gumdrop-hills')) hills = hills.slice(0, 2);
    hills.forEach(function (hill, i) {
      var hx = winX + hill[0], hr = hill[1];
      ctx.fillStyle = hill[2];
      ctx.beginPath();
      ctx.arc(hx, winY + 84, hr, Math.PI, 0);
      ctx.closePath(); ctx.fill();
      var hillRng = K.makeRng(200 + i);
      for (var sugar = 0; sugar < 16; sugar++) {
        K.circle(ctx, hx + (hillRng() - 0.5) * hr * 1.5,
          winY + 84 - hillRng() * hr * 0.82, 2.2, 'rgba(255,255,255,0.85)');
      }
      K.circle(ctx, hx, winY + 84 - hr - 4, 5.4, '#ff5e7d');
    });
    lollipop(ctx, winX - 56, winY + 30, 17, ['#ff5e7d', '#ffffff'], 1);
    ctx.restore();
    ctx.strokeStyle = '#a85a80'; ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(winX - 74, winY + 84);
    ctx.lineTo(winX - 74, winY - 34);
    ctx.arc(winX, winY - 34, 74, Math.PI, 0);
    ctx.lineTo(winX + 74, winY + 84);
    ctx.stroke();
    ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.moveTo(winX, winY - 108); ctx.lineTo(winX, winY + 84); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(winX - 74, winY + 18); ctx.lineTo(winX + 74, winY + 18); ctx.stroke();
    K.fillRect(ctx, winX - 84, winY + 84, 168, 10, '#a85a80');

    /* overhead pipes + valve (difference 6: valve spokes) */
    function pipe(x0, y0, x1, y1, color) {
      ctx.strokeStyle = K.shade(color, -36); ctx.lineWidth = 21; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = color; ctx.lineWidth = 16;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 4.4;
      ctx.beginPath(); ctx.moveTo(x0, y0 - 4); ctx.lineTo(x1, y1 - 4); ctx.stroke();
    }
    pipe(-8, 44, 628, 44, '#7dd3fc');
    pipe(120, 44, 120, 150, '#ff9db0');
    pipe(310, 44, 310, 118, '#ffd166');
    pipe(310, 118, 428, 118, '#ffd166');
    [120, 310].forEach(function (jx) {
      K.circle(ctx, jx, 44, 15, '#5e7ea6');
      K.circle(ctx, jx, 44, 8, '#8fb8d8');
    });
    var valveX = 310, valveY = 84;
    K.circle(ctx, valveX, valveY, 30, K.radialGlow(ctx, valveX, valveY, 30,
      'rgba(255,120,140,0.3)', 'rgba(255,120,140,0)'));
    ctx.strokeStyle = '#c9184a'; ctx.lineWidth = 6.4;
    ctx.beginPath(); ctx.arc(valveX, valveY, 21, 0, Math.PI * 2); ctx.stroke();
    var spokes = alt.has('valve-spokes') ? 4 : 6;
    for (var spoke = 0; spoke < spokes; spoke++) {
      var sa = (spoke / spokes) * Math.PI * 2 + 0.3;
      K.strokeLine(ctx, valveX, valveY,
        valveX + Math.cos(sa) * 20, valveY + Math.sin(sa) * 20, '#c9184a', 4.6);
      K.circle(ctx, valveX + Math.cos(sa) * 21, valveY + Math.sin(sa) * 21, 4, '#ff5e7d');
    }
    K.circle(ctx, valveX, valveY, 6.4, '#8c1038');
    /* chocolate drips from the pink pipe (difference 11: drip count) */
    var drips = alt.has('chocolate-drips') ? 2 : 4;
    for (var drip = 0; drip < drips; drip++) {
      var dx = 104 + drip * 11;
      var dlen = 16 + (drip % 3) * 9;
      K.roundRect(ctx, dx - 3.4, 148, 6.8, dlen, 3.4, '#6d3a1e');
      K.circle(ctx, dx, 150 + dlen, 4.6, '#7a4526');
      K.ellipse(ctx, dx - 1.4, 146 + dlen, 1.6, 2.6, 'rgba(255,220,190,0.7)');
    }

    /* gear wall (difference 1: teeth on the big gear) */
    gear(ctx, 196, 128, 44, alt.has('gear-teeth') ? 9 : 12, '#c9853d', '#8a2f4b');
    gear(ctx, 262, 96, 27, 10, '#7a9ec9', '#ffd166');
    gear(ctx, 140, 196, 24, 9, '#9be15d', '#2e6e6a');
    gear(ctx, 392, 176, 30, 11, '#c792ff', '#4b3a8c');

    /* SWEET sign (difference 12: arrow direction) */
    K.roundRect(ctx, 196, 166, 150, 44, 12, '#fff6dd');
    ctx.strokeStyle = '#e4577d'; ctx.lineWidth = 4;
    K.roundRectPath(ctx, 196, 166, 150, 44, 12); ctx.stroke();
    ctx.fillStyle = '#c9184a';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('SWEET', 262, 189);
    var arrowDir = alt.has('sign-arrow') ? -1 : 1;
    var arrowX = arrowDir > 0 ? 322 : 212;
    ctx.fillStyle = '#2e8bc9';
    ctx.beginPath();
    ctx.moveTo(arrowX - 9 * arrowDir, 182);
    ctx.lineTo(arrowX + 4 * arrowDir, 182);
    ctx.lineTo(arrowX + 4 * arrowDir, 176);
    ctx.lineTo(arrowX + 13 * arrowDir, 189);
    ctx.lineTo(arrowX + 4 * arrowDir, 202);
    ctx.lineTo(arrowX + 4 * arrowDir, 196);
    ctx.lineTo(arrowX - 9 * arrowDir, 196);
    ctx.closePath(); ctx.fill();

    /* candy clock (difference 7: hands) */
    var clockX = 76, clockY = 96;
    K.circle(ctx, clockX, clockY, 40, '#fff6dd');
    for (var gum = 0; gum < 12; gum++) {
      var ga = (gum / 12) * Math.PI * 2;
      K.circle(ctx, clockX + Math.cos(ga) * 40, clockY + Math.sin(ga) * 40, 7.4,
        ['#ff5e7d', '#ffd166', '#7dd3fc', '#9be15d'][gum % 4]);
    }
    var hourA = alt.has('candy-clock') ? -Math.PI / 2 + (3.5 / 12) * Math.PI * 2
      : -Math.PI / 2 + (10.15 / 12) * Math.PI * 2;
    var minA = alt.has('candy-clock') ? -Math.PI / 2 + (30 / 60) * Math.PI * 2
      : -Math.PI / 2 + (9 / 60) * Math.PI * 2;
    K.strokeLine(ctx, clockX, clockY, clockX + Math.cos(hourA) * 19,
      clockY + Math.sin(hourA) * 19, '#8c1038', 5);
    K.strokeLine(ctx, clockX, clockY, clockX + Math.cos(minA) * 28,
      clockY + Math.sin(minA) * 28, '#8c1038', 3.6);
    K.circle(ctx, clockX, clockY, 5, '#ff5e7d');

    /* syrup tank (difference 14: bubble count / level) */
    var tankX = 40, tankY = 238, tankW = 104, tankH = 176;
    K.softShadow(ctx, tankX + tankW / 2, tankY + tankH + 26, 62, 9, 0.3);
    K.roundRect(ctx, tankX, tankY, tankW, tankH, 26, 'rgba(220,240,250,0.4)');
    var level = alt.has('tank-bubbles') ? 0.52 : 0.74;
    ctx.save();
    K.roundRectPath(ctx, tankX, tankY, tankW, tankH, 26);
    ctx.clip();
    var syrupTop = tankY + tankH * (1 - level);
    K.fillRect(ctx, tankX, syrupTop, tankW, tankH * level,
      K.verticalGradient(ctx, syrupTop, tankY + tankH, [[0, '#ff8fb3'], [1, '#d92c6e']]));
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(tankX + tankW / 2, syrupTop, tankW / 2, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    var bubbleRng = K.makeRng(300);
    var bubbles = alt.has('tank-bubbles') ? 7 : 16;
    for (var bubble = 0; bubble < bubbles; bubble++) {
      var bubX = tankX + 12 + bubbleRng() * (tankW - 24);
      var bubY = syrupTop + 14 + bubbleRng() * (tankH * level - 26);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(bubX, bubY, 3.4 + bubbleRng() * 4.6, 0, Math.PI * 2); ctx.stroke();
      K.circle(ctx, bubX - 2, bubY - 2.4, 1.4, 'rgba(255,255,255,0.9)');
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(140,90,130,0.8)'; ctx.lineWidth = 4;
    K.roundRectPath(ctx, tankX, tankY, tankW, tankH, 26); ctx.stroke();
    K.fillRect(ctx, tankX + 10, tankY + 12, 10, tankH - 30, 'rgba(255,255,255,0.45)');
    K.ellipse(ctx, tankX + tankW / 2, tankY - 4, 30, 10, '#a85a80');
    K.fillRect(ctx, tankX + 16, tankY + tankH, 12, 24, '#8c5a74');
    K.fillRect(ctx, tankX + tankW - 28, tankY + tankH, 12, 24, '#8c5a74');
    K.drawHeart(ctx, tankX + tankW / 2, tankY + tankH * 0.62, 13, 'rgba(255,246,221,0.9)');

    /* jars shelf (difference 4: middle jar label) */
    K.plankTexture(ctx, rng, 168, 330, 252, 13, '#a87a9e', true);
    candyJar(ctx, 178, 242, 72, 88, { seed: 401, label: 'star', lid: '#2e8bc9' });
    candyJar(ctx, 262, 232, 80, 98, {
      seed: 409, lid: '#c9184a',
      label: alt.has('jar-label') ? 'moon' : 'heart',
      colors: ['#ff9db0', '#ff5e7d', '#ffd166', '#ffb7cd']
    });
    candyJar(ctx, 354, 246, 66, 84, { seed: 419, label: 'moon', lid: '#2e7d4f',
      colors: ['#9be15d', '#7dd3fc', '#c9e88c', '#a8e6cf'] });

    /* giant lollipop stand (difference 3: swirl handedness) */
    K.ellipse(ctx, 486, 446, 40, 9, '#a85a80');
    K.fillRect(ctx, 480, 404, 12, 42, '#8c5a74');
    lollipop(ctx, 486, 348, 52, ['#ff5e7d', '#ffd166', '#7dd3fc'],
      alt.has('lollipop-swirl') ? -1 : 1);
    lollipop(ctx, 560, 386, 36, ['#9be15d', '#ffffff', '#ff9db0'], -1);
    lollipop(ctx, 420, 398, 30, ['#c792ff', '#ffffff', '#ffd166'], 1);

    /* conveyor belt (difference 2: a sweet missing) */
    var beltY = 486;
    K.softShadow(ctx, 300, beltY + 66, 270, 13, 0.3);
    K.roundRect(ctx, 36, beltY, 528, 34, 17, '#4a3a52');
    K.roundRect(ctx, 36, beltY, 528, 12, 6, '#6d5a7d');
    for (var roller = 0; roller < 11; roller++) {
      var rollerX = 66 + roller * 47;
      K.circle(ctx, rollerX, beltY + 24, 9, '#8c7a9e');
      K.circle(ctx, rollerX, beltY + 24, 3.6, '#4a3a52');
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
    ctx.setLineDash([16, 12]);
    ctx.beginPath(); ctx.moveTo(52, beltY + 6); ctx.lineTo(548, beltY + 6); ctx.stroke();
    ctx.setLineDash([]);
    K.fillRect(ctx, 66, beltY + 34, 14, 40, '#6d5a7d');
    K.fillRect(ctx, 520, beltY + 34, 14, 40, '#6d5a7d');
    var beltSweets = [
      [86, '#ff5e7d', 'stripes'], [150, '#7dd3fc', 'dots'], [214, '#ffd166', 'star'],
      [278, '#9be15d', 'stripes'], [342, '#c792ff', 'dots'], [406, '#ff9e5e', 'star'],
      [470, '#ff7d9c', 'stripes'], [528, '#5ec9c9', 'dots']
    ];
    beltSweets.forEach(function (sweet, i) {
      if (alt.has('conveyor-sweet') && i === 3) return;
      wrappedCandy(ctx, sweet[0], beltY - 13, 1.06, sweet[1], sweet[2]);
    });
    /* cupcake tower at the belt's end (differences 5 cherry, 13 sprinkles) */
    K.ellipse(ctx, 578, beltY + 4, 42, 9, '#d8b878');
    K.fillRect(ctx, 574, beltY - 8, 8, 14, '#b08948');
    cupcake(ctx, 578, beltY - 8, 0.92, {
      seed: 503, wrapper: '#7dd3fc', frosting: '#fff1f6',
      cherry: !alt.has('cupcake-cherry'),
      sprinkles: alt.has('cupcake-sprinkles') ? 5 : 17
    });

    /* workers (differences 10 apron heart, 9 cat bow below) */
    K.drawPerson(ctx, 196, 580, 1.02, {
      coat: '#fff6dd', skin: '#c98a5e', hat: 'chef',
      apron: '#ff9db0', arms: 'hold', carry: 'cup', scarf: '#ff5e7d'
    });
    if (!alt.has('apron-heart')) {
      K.drawHeart(ctx, 196, 548, 6.4, '#c9184a');
    }
    K.drawPerson(ctx, 300, 582, 0.96, {
      coat: '#7dd3fc', skin: '#f2c49b', hairStyle: 'bun', hair: '#7a3b1e',
      apron: '#fff6dd', arms: 'wave', bow: '#ffd166'
    });
    K.drawPerson(ctx, 404, 580, 1.0, {
      coat: '#9be15d', skin: '#8a5a3a', hat: 'cap', hatColor: '#ff5e7d',
      apron: '#fff6dd', arms: 'point', facing: -1, glasses: true
    });
    /* crate of sweets + cat with bow (difference 9) */
    K.drawCrate(ctx, 452, 528, 62, 44, { contents: ['#ff7d9c', '#ffd166', '#7dd3fc'], seed: 601 });
    K.drawCat(ctx, 96, 578, 0.96, {
      fur: '#f4ead8', stripes: true, collar: '#ff5e7d', tail: 'up', tailTip: '#ff5e7d',
      patch: '#e8a35c'
    });
    if (!alt.has('cat-bow')) {
      var bowX = 112, bowY = 540;
      K.poly(ctx, [[bowX, bowY], [bowX + 13, bowY - 7], [bowX + 12, bowY + 6]], '#ff5e7d');
      K.poly(ctx, [[bowX, bowY], [bowX - 13, bowY - 7], [bowX - 12, bowY + 6]], '#ff7d9c');
      K.circle(ctx, bowX, bowY, 3.6, '#c9184a');
    }
    /* floating sugar sparkles */
    for (var spark = 0; spark < 40; spark++) {
      var sx3 = rng() * W, sy3 = rng() * 440;
      if (rng() > 0.6) K.drawStar(ctx, sx3, sy3, 3.4 + rng() * 2.6, 'rgba(255,180,210,0.75)');
      else K.circle(ctx, sx3, sy3, 2, 'rgba(255,255,255,0.7)');
    }
    K.applyGrainAndVignette(ctx);
  }

  window.__DL_SCENE_LIST = window.__DL_SCENE_LIST || [];
  window.__DL_SCENE_LIST.push({
    id: 'candyworks',
    title: 'The Candyworks',
    subtitle: 'Scene 6 · the final fourteen',
    minutes: 7,
    accent: '#ff5e7d',
    paint: paint,
    diffs: [
      { id: 'gear-teeth', x: 196, y: 128, r: 54, label: 'the big gear lost three teeth' },
      { id: 'conveyor-sweet', x: 278, y: 473, r: 38, label: 'a sweet vanished from the belt' },
      { id: 'lollipop-swirl', x: 486, y: 348, r: 56, label: 'the lollipop swirl reversed' },
      { id: 'jar-label', x: 302, y: 281, r: 36, label: 'the middle jar label changed' },
      { id: 'cupcake-cherry', x: 584, y: 404, r: 34, label: 'the cupcake cherry was eaten' },
      { id: 'valve-spokes', x: 310, y: 84, r: 36, label: 'the valve wheel lost two spokes' },
      { id: 'candy-clock', x: 76, y: 96, r: 50, label: 'the candy clock tells another time' },
      { id: 'gumdrop-hills', x: 548, y: 182, r: 44, label: 'a gumdrop hill melted away' },
      { id: 'cat-bow', x: 112, y: 540, r: 32, label: 'the factory cat lost its bow' },
      { id: 'apron-heart', x: 196, y: 548, r: 34, label: 'her apron heart faded' },
      { id: 'chocolate-drips', x: 132, y: 164, r: 36, label: 'two chocolate drips stopped' },
      { id: 'sign-arrow', x: 322, y: 189, r: 36, label: 'the SWEET sign arrow flipped' },
      { id: 'cupcake-sprinkles', x: 578, y: 438, r: 42, label: 'the cupcake lost its sprinkles' },
      { id: 'tank-bubbles', x: 92, y: 300, r: 52, label: 'the syrup tank drained a little' }
    ]
  });
})();
