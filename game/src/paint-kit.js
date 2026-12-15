/* Doublelight Atelier — shared painter's kit.
   Every scene is drawn in code on a 620x586 logical panel. This file
   holds the brushes: seeded randomness (so the two twins match pixel
   for pixel except where a difference is planted), gradients, glow,
   grain, and the little cast of people and animals that populate
   every picture. Scene files compose these into dense tableaux. */
(function () {
  'use strict';

  var PANEL_W = 620;
  var PANEL_H = 586;

  /* Deterministic PRNG: same seed -> same scatter in both twins. */
  function makeRng(seed) {
    var state = seed >>> 0;
    return function () {
      state = (state + 0x6d2b79f5) >>> 0;
      var t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pick(rng, list) { return list[Math.floor(rng() * list.length) % list.length]; }
  function range(rng, lo, hi) { return lo + rng() * (hi - lo); }

  function verticalGradient(ctx, y0, y1, stops) {
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    return g;
  }
  function radialGlow(ctx, x, y, r, inner, outer) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    return g;
  }
  function fillRect(ctx, x, y, w, h, style) {
    ctx.fillStyle = style;
    ctx.fillRect(x, y, w, h);
  }
  function ellipse(ctx, x, y, rx, ry, style, rotation) {
    ctx.fillStyle = style;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation || 0, 0, Math.PI * 2);
    ctx.fill();
  }
  function circle(ctx, x, y, r, style) { ellipse(ctx, x, y, r, r, style, 0); }
  function roundRectPath(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.arcTo(x + w, y, x + w, y + rr, rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
    ctx.lineTo(x + rr, y + h);
    ctx.arcTo(x, y + h, x, y + h - rr, rr);
    ctx.lineTo(x, y + rr);
    ctx.arcTo(x, y, x + rr, y, rr);
    ctx.closePath();
  }
  function roundRect(ctx, x, y, w, h, r, style) {
    ctx.fillStyle = style;
    roundRectPath(ctx, x, y, w, h, r);
    ctx.fill();
  }
  function poly(ctx, points, style) {
    ctx.fillStyle = style;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (var i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    ctx.fill();
  }
  function strokeLine(ctx, x0, y0, x1, y1, style, width, cap) {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.lineCap = cap || 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }
  function softShadow(ctx, x, y, rx, ry, alpha) {
    ellipse(ctx, x, y, rx, ry, 'rgba(12,8,32,' + (alpha == null ? 0.28 : alpha) + ')');
  }

  /* Painterly texture: short translucent strokes scattered in a band,
     so flat colour reads as brushed pigment instead of vector fill. */
  function brushBand(ctx, rng, x, y, w, h, colors, count, len, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.16 : alpha;
    ctx.lineCap = 'round';
    for (var i = 0; i < count; i++) {
      var bx = x + rng() * w;
      var by = y + rng() * h;
      var bl = (len || 26) * (0.5 + rng());
      var tilt = (rng() - 0.5) * 7;
      ctx.strokeStyle = pick(rng, colors);
      ctx.lineWidth = 2.5 + rng() * 4.5;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + bl, by + tilt);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* Film grain + vignette, applied identically to both twins. */
  var grainTile = null;
  function applyGrainAndVignette(ctx) {
    if (!grainTile) {
      grainTile = document.createElement('canvas');
      grainTile.width = 180; grainTile.height = 180;
      var g = grainTile.getContext('2d');
      var rng = makeRng(4242);
      var img = g.createImageData(180, 180);
      for (var i = 0; i < img.data.length; i += 4) {
        var v = Math.floor(rng() * 255);
        img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
    }
    ctx.save();
    ctx.globalAlpha = 0.055;
    ctx.globalCompositeOperation = 'overlay';
    var pattern = ctx.createPattern(grainTile, 'repeat');
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    var vig = ctx.createRadialGradient(
      PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.42,
      PANEL_W / 2, PANEL_H / 2, PANEL_H * 0.86);
    vig.addColorStop(0, 'rgba(10,6,28,0)');
    vig.addColorStop(1, 'rgba(10,6,28,0.30)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    ctx.restore();
  }

  /* A warm window with mullions, curtain hint and sill. */
  function litWindow(ctx, x, y, w, h, opts) {
    opts = opts || {};
    roundRect(ctx, x - 2, y - 2, w + 4, h + 4, 3, opts.frame || '#2c2144');
    var glow = verticalGradient(ctx, y, y + h, [
      [0, opts.top || '#ffe9a8'], [1, opts.bottom || '#ffb45e']]);
    fillRect(ctx, x, y, w, h, glow);
    if (opts.curtain) {
      poly(ctx, [[x, y], [x + w * 0.34, y], [x, y + h * 0.72]], 'rgba(150,44,74,0.75)');
      poly(ctx, [[x + w, y], [x + w * 0.66, y], [x + w, y + h * 0.72]], 'rgba(150,44,74,0.75)');
    }
    if (opts.silhouette === 'cat') drawCatSilhouette(ctx, x + w / 2, y + h - 2, Math.min(w, h) / 26, '#3a2440');
    if (opts.silhouette === 'plant') {
      fillRect(ctx, x + w / 2 - 4, y + h - 9, 8, 9, '#7a3b2e');
      for (var i = -2; i <= 2; i++) {
        ellipse(ctx, x + w / 2 + i * 4, y + h - 14 - Math.abs(2 - Math.abs(i)) * 2,
          3.4, 6.5, '#2e7d4f', i * 0.35);
      }
    }
    var panes = opts.panes || 2;
    ctx.strokeStyle = opts.frame || '#2c2144';
    ctx.lineWidth = 2;
    for (var p = 1; p < panes; p++) {
      ctx.beginPath();
      ctx.moveTo(x + (w / panes) * p, y);
      ctx.lineTo(x + (w / panes) * p, y + h);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
    fillRect(ctx, x - 4, y + h + 2, w + 8, 4, opts.sill || '#241a3d');
    if (opts.flowerBox) {
      roundRect(ctx, x - 3, y + h + 5, w + 6, 8, 3, '#5d3a24');
      var rng = makeRng(Math.floor(x * 7 + y * 13));
      for (var f = 0; f < 7; f++) {
        circle(ctx, x + 3 + rng() * (w - 6), y + h + 6 + rng() * 4, 3,
          pick(rng, ['#ff7d9c', '#ffd166', '#ff9e5e', '#c792ff']));
        ellipse(ctx, x + 3 + rng() * (w - 6), y + h + 9, 4, 2.4, '#2e7d4f');
      }
    }
  }

  /* String of festival bulbs sagging between two points. */
  function bulbString(ctx, rng, x0, y0, x1, y1, sag, count, palette, bulbR) {
    var pts = [];
    for (var i = 0; i <= count; i++) {
      var t = i / count;
      var x = x0 + (x1 - x0) * t;
      var y = y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag;
      pts.push([x, y]);
    }
    ctx.strokeStyle = 'rgba(16,12,34,0.8)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var j = 1; j < pts.length; j++) {
      var mx = (pts[j - 1][0] + pts[j][0]) / 2;
      var my = (pts[j - 1][1] + pts[j][1]) / 2 + 3;
      ctx.quadraticCurveTo(pts[j - 1][0], pts[j - 1][1] + 5, mx, my);
    }
    ctx.stroke();
    for (var b = 1; b < count; b++) {
      var bx = pts[b][0], by = pts[b][1] + 7;
      var color = palette[b % palette.length];
      circle(ctx, bx, by, (bulbR || 5) * 2.6, radialGlow(ctx, bx, by, (bulbR || 5) * 2.6,
        color.replace(')', ',0.34)').replace('rgb', 'rgba'), 'rgba(0,0,0,0)'));
      fillRect(ctx, bx - 2, by - (bulbR || 5) - 4, 4, 5, '#241a3d');
      circle(ctx, bx, by, bulbR || 5, color);
      circle(ctx, bx - 1.6, by - 1.8, (bulbR || 5) * 0.36, 'rgba(255,255,255,0.85)');
    }
  }

  /* Paper lantern with ribs, tassel and halo. Pattern: plain/stripes/dots/star. */
  function paperLantern(ctx, x, y, r, body, pattern, accent) {
    circle(ctx, x, y, r * 2.1, radialGlow(ctx, x, y, r * 2.1,
      'rgba(255,196,96,0.30)', 'rgba(255,196,96,0)'));
    strokeLine(ctx, x, y - r - 16, x, y - r + 2, 'rgba(16,12,34,0.85)', 2);
    ellipse(ctx, x, y, r, r * 0.86, body);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.86, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = 'rgba(90,30,20,0.35)';
    ctx.lineWidth = 1.6;
    for (var i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.ellipse(x, y, Math.abs(i) * r / 3.4 + 2, r * 0.86, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (pattern === 'stripes') {
      ctx.fillStyle = accent || 'rgba(255,255,255,0.55)';
      for (var s = -2; s <= 2; s++) fillRect(ctx, x + s * r * 0.42 - 2.5, y - r, 5, r * 2, ctx.fillStyle);
    } else if (pattern === 'dots') {
      var rng = makeRng(Math.floor(x + y));
      for (var d = 0; d < 9; d++) {
        circle(ctx, x + (rng() - 0.5) * r * 1.5, y + (rng() - 0.5) * r * 1.2, 2.6,
          accent || 'rgba(255,255,255,0.8)');
      }
    } else if (pattern === 'star') {
      drawStar(ctx, x, y, r * 0.42, accent || '#fff3c4');
    }
    ellipse(ctx, x - r * 0.34, y - r * 0.34, r * 0.4, r * 0.26, 'rgba(255,255,255,0.35)', -0.5);
    ctx.restore();
    fillRect(ctx, x - r * 0.34, y - r * 0.92, r * 0.68, 5, '#8a5a1e');
    fillRect(ctx, x - r * 0.34, y + r * 0.86 - 4, r * 0.68, 5, '#8a5a1e');
    strokeLine(ctx, x, y + r * 0.9, x, y + r * 0.9 + 12, '#c9372c', 2.4);
    poly(ctx, [[x - 4, y + r * 0.9 + 12], [x + 4, y + r * 0.9 + 12], [x, y + r * 0.9 + 24]], '#e0a32e');
  }

  function drawStar(ctx, x, y, r, style, rotation) {
    ctx.fillStyle = style;
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rad = i % 2 === 0 ? r : r * 0.45;
      var a = (rotation || -Math.PI / 2) + (i / 10) * Math.PI * 2;
      var px = x + Math.cos(a) * rad;
      var py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawHeart(ctx, x, y, s, style) {
    ctx.fillStyle = style;
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.9);
    ctx.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.7, y - s * 1.15, x, y - s * 0.35);
    ctx.bezierCurveTo(x + s * 0.7, y - s * 1.15, x + s * 1.5, y - s * 0.1, x, y + s * 0.9);
    ctx.fill();
  }

  /* One of the little townsfolk. Options steer coat, skin, hat, scarf,
     hair, facing, and what they carry — scene files plant differences
     in these details. Feet land at (x, y); s scales a ~64px figure. */
  function drawPerson(ctx, x, y, s, o) {
    o = o || {};
    var coat = o.coat || '#3f6fb5';
    var skin = o.skin || '#f2c49b';
    var dir = o.facing || 1;
    softShadow(ctx, x, y + 2, 17 * s, 4.5 * s, 0.3);
    /* legs + shoes */
    fillRect(ctx, x - 8 * s, y - 20 * s, 6.5 * s, 20 * s, o.trousers || '#33304f');
    fillRect(ctx, x + 2 * s, y - 20 * s, 6.5 * s, 20 * s, o.trousers || '#33304f');
    ellipse(ctx, x - 5 * s + dir * 2 * s, y - 1.5 * s, 6 * s, 3 * s, '#241a2e');
    ellipse(ctx, x + 6 * s + dir * 2 * s, y - 1.5 * s, 6 * s, 3 * s, '#241a2e');
    /* coat body with shading fold */
    var bodyGrad = verticalGradient(ctx, y - 52 * s, y - 14 * s, [
      [0, coat], [1, shade(coat, -34)]]);
    roundRect(ctx, x - 13 * s, y - 52 * s, 26 * s, 40 * s, 9 * s, bodyGrad);
    fillRect(ctx, x - 1 * s, y - 50 * s, 2 * s, 34 * s, 'rgba(0,0,0,0.22)');
    circle(ctx, x, y - 42 * s, 1.8 * s, '#ffe9a8');
    circle(ctx, x, y - 34 * s, 1.8 * s, '#ffe9a8');
    if (o.apron) {
      roundRect(ctx, x - 9 * s, y - 44 * s, 18 * s, 26 * s, 4 * s, o.apron);
      ctx.strokeStyle = 'rgba(90,50,60,0.4)'; ctx.lineWidth = 1.8 * s;
      ctx.beginPath(); ctx.moveTo(x - 9 * s, y - 44 * s); ctx.lineTo(x - 4 * s, y - 52 * s);
      ctx.moveTo(x + 9 * s, y - 44 * s); ctx.lineTo(x + 4 * s, y - 52 * s); ctx.stroke();
      roundRect(ctx, x - 6 * s, y - 30 * s, 12 * s, 9 * s, 2.4 * s, 'rgba(0,0,0,0.10)');
    }
    /* arms */
    var armPose = o.arms || 'down';
    ctx.strokeStyle = shade(coat, -18);
    ctx.lineCap = 'round';
    if (armPose === 'wave') {
      ctx.lineWidth = 7 * s;
      ctx.beginPath(); ctx.moveTo(x + 11 * s, y - 47 * s);
      ctx.lineTo(x + 22 * s, y - 64 * s); ctx.stroke();
      circle(ctx, x + 23 * s, y - 66 * s, 4 * s, skin);
      ctx.beginPath(); ctx.moveTo(x - 11 * s, y - 47 * s);
      ctx.lineTo(x - 17 * s, y - 28 * s); ctx.stroke();
      circle(ctx, x - 17 * s, y - 26 * s, 4 * s, skin);
    } else if (armPose === 'hold') {
      ctx.lineWidth = 7 * s;
      ctx.beginPath(); ctx.moveTo(x - 11 * s, y - 46 * s);
      ctx.quadraticCurveTo(x - 16 * s, y - 34 * s, x - 6 * s, y - 30 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 11 * s, y - 46 * s);
      ctx.quadraticCurveTo(x + 16 * s, y - 34 * s, x + 6 * s, y - 30 * s); ctx.stroke();
      circle(ctx, x - 6 * s, y - 29 * s, 3.6 * s, skin);
      circle(ctx, x + 6 * s, y - 29 * s, 3.6 * s, skin);
    } else if (armPose === 'point') {
      ctx.lineWidth = 7 * s;
      ctx.beginPath(); ctx.moveTo(x + 11 * s * dir, y - 47 * s);
      ctx.lineTo(x + 26 * s * dir, y - 50 * s); ctx.stroke();
      circle(ctx, x + 27 * s * dir, y - 50 * s, 3.8 * s, skin);
      ctx.beginPath(); ctx.moveTo(x - 11 * s * dir, y - 47 * s);
      ctx.lineTo(x - 16 * s * dir, y - 29 * s); ctx.stroke();
      circle(ctx, x - 16 * s * dir, y - 27 * s, 3.8 * s, skin);
    } else {
      ctx.lineWidth = 7 * s;
      ctx.beginPath(); ctx.moveTo(x - 11 * s, y - 47 * s);
      ctx.lineTo(x - 16 * s, y - 28 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 11 * s, y - 47 * s);
      ctx.lineTo(x + 16 * s, y - 28 * s); ctx.stroke();
      circle(ctx, x - 16 * s, y - 26 * s, 3.8 * s, skin);
      circle(ctx, x + 16 * s, y - 26 * s, 3.8 * s, skin);
    }
    if (o.carry === 'basket') {
      var bx = x + 20 * s * dir, by = y - 26 * s;
      ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 2.4 * s;
      ctx.beginPath(); ctx.arc(bx, by - 4 * s, 9 * s, Math.PI, 0); ctx.stroke();
      poly(ctx, [[bx - 12 * s, by - 4 * s], [bx + 12 * s, by - 4 * s],
        [bx + 8 * s, by + 11 * s], [bx - 8 * s, by + 11 * s]], '#a06a33');
      circle(ctx, bx - 5 * s, by - 6 * s, 4.4 * s, '#ff8a5c');
      circle(ctx, bx + 3 * s, by - 7 * s, 4.4 * s, '#ffd166');
      circle(ctx, bx + 8 * s, by - 5 * s, 4 * s, '#9be15d');
    } else if (o.carry === 'book') {
      ctx.save();
      ctx.translate(x, y - 33 * s);
      ctx.rotate(-0.06);
      roundRect(ctx, -11 * s, -8 * s, 22 * s, 16 * s, 2 * s, o.bookColor || '#8a2f4b');
      fillRect(ctx, -9 * s, -6 * s, 18 * s, 12 * s, '#fff6dd');
      fillRect(ctx, -1 * s, -6 * s, 2 * s, 12 * s, '#d8c9a3');
      ctx.restore();
    } else if (o.carry === 'lantern') {
      var lx = x + 19 * s * dir, ly = y - 30 * s;
      strokeLine(ctx, x + 16 * s * dir, y - 27 * s, lx, ly - 12 * s, '#241a3d', 2 * s);
      paperLantern(ctx, lx, ly, 10 * s, '#ffb45e', 'plain');
    } else if (o.carry === 'cup') {
      roundRect(ctx, x - 5 * s, y - 36 * s, 10 * s, 9 * s, 2 * s, '#fff6dd');
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.moveTo(x - 2 * s, y - 39 * s);
      ctx.quadraticCurveTo(x - 4 * s, y - 45 * s, x - 1 * s, y - 49 * s);
      ctx.stroke();
    } else if (o.carry === 'guitar') {
      ctx.save();
      ctx.translate(x + 4 * s, y - 32 * s);
      ctx.rotate(0.5 * dir);
      ellipse(ctx, 0, 4 * s, 11 * s, 13 * s, '#b5722f');
      ellipse(ctx, 0, -6 * s, 8.5 * s, 9 * s, '#c9853d');
      circle(ctx, 0, 0, 4.4 * s, '#3a2413');
      fillRect(ctx, -2.4 * s, -30 * s, 4.8 * s, 20 * s, '#6d4423');
      ctx.restore();
    }
    /* scarf */
    if (o.scarf) {
      roundRect(ctx, x - 10 * s, y - 57 * s, 20 * s, 8 * s, 4 * s, o.scarf);
      roundRect(ctx, x + (o.scarfSide || 5) * s, y - 51 * s, 7 * s, 17 * s, 3 * s, shade(o.scarf, -16));
      fillRect(ctx, x + (o.scarfSide || 5) * s, y - 38 * s, 7 * s, 3 * s, 'rgba(255,255,255,0.5)');
    }
    /* head */
    circle(ctx, x, y - 62 * s, 11.5 * s, skin);
    ellipse(ctx, x - 6.5 * s, y - 58 * s, 3.4 * s, 2.4 * s, 'rgba(255,130,130,0.55)');
    ellipse(ctx, x + 6.5 * s, y - 58 * s, 3.4 * s, 2.4 * s, 'rgba(255,130,130,0.55)');
    circle(ctx, x - 4 * s + dir * 1.6 * s, y - 63 * s, 1.7 * s, '#2b2135');
    circle(ctx, x + 4 * s + dir * 1.6 * s, y - 63 * s, 1.7 * s, '#2b2135');
    ctx.strokeStyle = '#8a4b3a'; ctx.lineWidth = 1.7 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(x + dir * 1.6 * s, y - 58.5 * s, 3.6 * s, 0.25, Math.PI - 0.25);
    ctx.stroke();
    if (o.beard) {
      ctx.fillStyle = o.beard;
      ctx.beginPath();
      ctx.arc(x, y - 60 * s, 10.5 * s, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.quadraticCurveTo(x, y - 42 * s, x - 10 * s, y - 57 * s);
      ctx.fill();
      ellipse(ctx, x, y - 56.5 * s, 4.6 * s, 2.2 * s, o.beard);
    }
    if (o.glasses) {
      ctx.strokeStyle = '#2b2135'; ctx.lineWidth = 1.6 * s;
      ctx.beginPath(); ctx.arc(x - 4.4 * s, y - 63 * s, 4 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 4.4 * s, y - 63 * s, 4 * s, 0, Math.PI * 2); ctx.stroke();
      strokeLine(ctx, x - 0.6 * s, y - 63 * s, x + 0.6 * s, y - 63 * s, '#2b2135', 1.6 * s);
    }
    /* hair + hats */
    var hair = o.hair || '#4a2f22';
    if (o.hat === 'cap') {
      ctx.fillStyle = o.hatColor || '#c9372c';
      ctx.beginPath(); ctx.arc(x, y - 65 * s, 11.5 * s, Math.PI, 0); ctx.fill();
      ellipse(ctx, x + dir * 12 * s, y - 65 * s, 8 * s, 2.8 * s, shade(o.hatColor || '#c9372c', -24));
      circle(ctx, x, y - 77 * s, 2.6 * s, '#ffe9a8');
    } else if (o.hat === 'wide') {
      ellipse(ctx, x, y - 70 * s, 19 * s, 4.6 * s, o.hatColor || '#e8c877');
      ctx.fillStyle = o.hatColor || '#e8c877';
      ctx.beginPath(); ctx.arc(x, y - 70 * s, 11 * s, Math.PI, 0); ctx.fill();
      fillRect(ctx, x - 11 * s, y - 73 * s, 22 * s, 4 * s, o.bandColor || '#8a2f4b');
    } else if (o.hat === 'beanie') {
      ctx.fillStyle = o.hatColor || '#2e7d8c';
      ctx.beginPath(); ctx.arc(x, y - 64 * s, 12 * s, Math.PI, 0); ctx.fill();
      roundRect(ctx, x - 12 * s, y - 67 * s, 24 * s, 6 * s, 3 * s, shade(o.hatColor || '#2e7d8c', -26));
      circle(ctx, x, y - 78 * s, 4 * s, o.pomColor || '#fff6dd');
    } else if (o.hat === 'chef') {
      roundRect(ctx, x - 10 * s, y - 74 * s, 20 * s, 8 * s, 3 * s, '#fffaf0');
      circle(ctx, x - 7 * s, y - 76 * s, 7.5 * s, '#fffaf0');
      circle(ctx, x + 7 * s, y - 76 * s, 7.5 * s, '#fffaf0');
      circle(ctx, x, y - 80 * s, 8.5 * s, '#fffaf0');
    } else if (o.hat === 'pointy') {
      poly(ctx, [[x - 12 * s, y - 68 * s], [x + 12 * s, y - 68 * s],
        [x + 4 * s * dir, y - 96 * s]], o.hatColor || '#4b3a8c');
      ellipse(ctx, x, y - 68 * s, 15 * s, 3.6 * s, shade(o.hatColor || '#4b3a8c', -22));
      drawStar(ctx, x + 1 * s, y - 80 * s, 4 * s, '#ffd166');
    } else if (o.hairStyle === 'bun') {
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.arc(x, y - 64 * s, 11.8 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
      circle(ctx, x - 9 * s, y - 74 * s, 5.5 * s, hair);
    } else if (o.hairStyle === 'long') {
      roundRect(ctx, x - 13 * s, y - 72 * s, 26 * s, 34 * s, 11 * s, hair);
      circle(ctx, x, y - 62 * s, 10.5 * s, skin);
      ellipse(ctx, x - 6 * s, y - 58 * s, 3 * s, 2.2 * s, 'rgba(255,130,130,0.55)');
      ellipse(ctx, x + 6 * s, y - 58 * s, 3 * s, 2.2 * s, 'rgba(255,130,130,0.55)');
      circle(ctx, x - 3.8 * s, y - 63 * s, 1.6 * s, '#2b2135');
      circle(ctx, x + 3.8 * s, y - 63 * s, 1.6 * s, '#2b2135');
      ctx.strokeStyle = '#8a4b3a'; ctx.lineWidth = 1.6 * s;
      ctx.beginPath(); ctx.arc(x, y - 58.5 * s, 3.4 * s, 0.25, Math.PI - 0.25); ctx.stroke();
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.arc(x, y - 65 * s, 11 * s, Math.PI, 0); ctx.fill();
      if (o.bow) {
        poly(ctx, [[x + 8 * s, y - 74 * s], [x + 17 * s, y - 79 * s], [x + 16 * s, y - 69 * s]], o.bow);
        poly(ctx, [[x + 8 * s, y - 74 * s], [x + 1 * s, y - 80 * s], [x + 1 * s, y - 68 * s]], o.bow);
        circle(ctx, x + 8 * s, y - 74 * s, 2.6 * s, shade(o.bow, -20));
      }
    } else if (o.hairStyle !== 'bald') {
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.arc(x, y - 64.5 * s, 11.8 * s, Math.PI * 0.98, Math.PI * 2.02); ctx.fill();
      ellipse(ctx, x + dir * 6 * s, y - 72 * s, 6 * s, 3.4 * s, hair, dir * 0.4);
    }
  }

  function drawCatSilhouette(ctx, x, y, s, color) {
    ctx.fillStyle = color;
    ellipse(ctx, x, y - 7 * s, 8 * s, 7 * s, color);
    circle(ctx, x + 6 * s, y - 15 * s, 5.4 * s, color);
    poly(ctx, [[x + 2 * s, y - 19 * s], [x + 4 * s, y - 25 * s], [x + 7 * s, y - 19.5 * s]], color);
    poly(ctx, [[x + 7 * s, y - 19.5 * s], [x + 10 * s, y - 25 * s], [x + 11 * s, y - 18.5 * s]], color);
    ctx.strokeStyle = color; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 7 * s, y - 4 * s);
    ctx.quadraticCurveTo(x - 15 * s, y - 8 * s, x - 13 * s, y - 18 * s);
    ctx.stroke();
  }

  /* Sitting cat with stripes, tail curl direction is a classic plant. */
  function drawCat(ctx, x, y, s, o) {
    o = o || {};
    var fur = o.fur || '#3a3450';
    var dir = o.facing || 1;
    softShadow(ctx, x, y + 2, 16 * s, 4 * s, 0.3);
    ctx.strokeStyle = fur; ctx.lineWidth = 5.5 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 10 * s * dir, y - 4 * s);
    if (o.tail === 'up') {
      ctx.quadraticCurveTo(x - 20 * s * dir, y - 16 * s, x - 16 * s * dir, y - 30 * s);
    } else {
      ctx.quadraticCurveTo(x - 22 * s * dir, y - 2 * s, x - 24 * s * dir, y - 12 * s);
    }
    ctx.stroke();
    if (o.tailTip) {
      circle(ctx, x - (o.tail === 'up' ? 16 : 24) * s * dir,
        y - (o.tail === 'up' ? 30 : 12) * s, 3.4 * s, o.tailTip);
    }
    ellipse(ctx, x, y - 13 * s, 14 * s, 13 * s, fur);
    ellipse(ctx, x + 3 * s * dir, y - 9 * s, 8 * s, 9 * s, shade(fur, 26));
    if (o.stripes) {
      ctx.strokeStyle = shade(fur, -30); ctx.lineWidth = 2.4 * s;
      for (var i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(x - 2 * s, y - 15 * s, (7 + i * 3.4) * s, -0.7, 0.9);
        ctx.stroke();
      }
    }
    fillRect(ctx, x + 4 * s * dir - 3 * s, y - 12 * s, 5.5 * s, 12 * s, fur);
    fillRect(ctx, x + 11 * s * dir - 3 * s, y - 12 * s, 5.5 * s, 12 * s, fur);
    ellipse(ctx, x + 6 * s * dir, y - 1.5 * s, 5 * s, 2.6 * s, fur);
    ellipse(ctx, x + 13 * s * dir, y - 1.5 * s, 5 * s, 2.6 * s, fur);
    var hx = x + 8 * s * dir, hy = y - 30 * s;
    circle(ctx, hx, hy, 10.5 * s, fur);
    poly(ctx, [[hx - 9 * s, hy - 6 * s], [hx - 7 * s, hy - 16 * s], [hx - 2 * s, hy - 9 * s]], fur);
    poly(ctx, [[hx + 2 * s, hy - 9 * s], [hx + 7 * s, hy - 16 * s], [hx + 9 * s, hy - 6 * s]], fur);
    poly(ctx, [[hx - 7 * s, hy - 8 * s], [hx - 6.4 * s, hy - 13 * s], [hx - 3.6 * s, hy - 9 * s]], '#ff9db0');
    poly(ctx, [[hx + 3.6 * s, hy - 9 * s], [hx + 6.4 * s, hy - 13 * s], [hx + 7 * s, hy - 8 * s]], '#ff9db0');
    if (o.patch) ellipse(ctx, hx + 5 * s * dir, hy - 3 * s, 5 * s, 6 * s, o.patch);
    if (o.eyesClosed) {
      ctx.strokeStyle = '#1d1830'; ctx.lineWidth = 1.8 * s;
      ctx.beginPath(); ctx.arc(hx - 4 * s, hy - 1 * s, 2.6 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.beginPath(); ctx.arc(hx + 4.4 * s, hy - 1 * s, 2.6 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    } else {
      ellipse(ctx, hx - 4 * s, hy - 1 * s, 2.4 * s, 3 * s, o.eyeColor || '#ffd166');
      ellipse(ctx, hx + 4.4 * s, hy - 1 * s, 2.4 * s, 3 * s, o.eyeColor || '#ffd166');
      ellipse(ctx, hx - 4 * s, hy - 1 * s, 0.9 * s, 2.2 * s, '#1d1830');
      ellipse(ctx, hx + 4.4 * s, hy - 1 * s, 0.9 * s, 2.2 * s, '#1d1830');
    }
    poly(ctx, [[hx - 1.6 * s, hy + 2.6 * s], [hx + 1.6 * s, hy + 2.6 * s], [hx, hy + 4.6 * s]], '#ff7d9c');
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.1 * s;
    for (var wI = -1; wI <= 1; wI++) {
      ctx.beginPath();
      ctx.moveTo(hx + 5 * s, hy + 3 * s + wI * 2 * s);
      ctx.lineTo(hx + 13 * s, hy + 2 * s + wI * 3 * s);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(hx - 5 * s, hy + 3 * s + wI * 2 * s);
      ctx.lineTo(hx - 13 * s, hy + 2 * s + wI * 3 * s);
      ctx.stroke();
    }
    if (o.collar) {
      ctx.strokeStyle = o.collar; ctx.lineWidth = 3.4 * s;
      ctx.beginPath(); ctx.arc(hx, hy + 6 * s, 8.6 * s, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke();
      circle(ctx, hx, hy + 14.6 * s, 2.8 * s, '#ffd166');
    }
  }

  function drawDog(ctx, x, y, s, o) {
    o = o || {};
    var fur = o.fur || '#c98d54';
    var dir = o.facing || 1;
    softShadow(ctx, x, y + 2, 20 * s, 4.5 * s, 0.3);
    ctx.strokeStyle = fur; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 18 * s * dir, y - 20 * s);
    ctx.quadraticCurveTo(x - 28 * s * dir, y - 30 * s, x - 24 * s * dir, y - 38 * s);
    ctx.stroke();
    ellipse(ctx, x, y - 18 * s, 21 * s, 12.5 * s, fur);
    if (o.patch) ellipse(ctx, x - 6 * s * dir, y - 22 * s, 9 * s, 7 * s, o.patch);
    fillRect(ctx, x - 16 * s, y - 14 * s, 6 * s, 14 * s, shade(fur, -14));
    fillRect(ctx, x + 10 * s, y - 14 * s, 6 * s, 14 * s, shade(fur, -14));
    ellipse(ctx, x - 13 * s, y - 1.5 * s, 5.5 * s, 2.8 * s, shade(fur, -20));
    ellipse(ctx, x + 13 * s, y - 1.5 * s, 5.5 * s, 2.8 * s, shade(fur, -20));
    var hx = x + 20 * s * dir, hy = y - 30 * s;
    circle(ctx, hx, hy, 11 * s, fur);
    ellipse(ctx, hx + 9 * s * dir, hy + 4 * s, 8 * s, 5.6 * s, shade(fur, 24));
    circle(ctx, hx + 15.5 * s * dir, hy + 2 * s, 3 * s, '#2b2135');
    ellipse(ctx, hx - 3 * s * dir, hy - 4 * s, 5 * s, 10 * s, shade(fur, -34), dir * 0.35);
    circle(ctx, hx + 3 * s * dir, hy - 3 * s, 2.2 * s, '#2b2135');
    circle(ctx, hx + 3.8 * s * dir, hy - 3.8 * s, 0.8 * s, '#ffffff');
    if (o.tongue) {
      roundRect(ctx, hx + 8 * s * dir - 2.6 * s, hy + 7 * s, 5.2 * s, 9 * s, 2.6 * s, '#ff8fa8');
    }
    if (o.collar) {
      ctx.strokeStyle = o.collar; ctx.lineWidth = 4 * s;
      ctx.beginPath(); ctx.arc(hx - 4 * s * dir, hy + 7 * s, 9 * s, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
    }
  }

  function drawBird(ctx, x, y, s, o) {
    o = o || {};
    var body = o.body || '#7fb6d9';
    var dir = o.facing || 1;
    ctx.strokeStyle = '#4a3a2a'; ctx.lineWidth = 1.8 * s;
    ctx.beginPath(); ctx.moveTo(x - 2 * s, y); ctx.lineTo(x - 2 * s, y + 7 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 4 * s, y); ctx.lineTo(x + 4 * s, y + 7 * s); ctx.stroke();
    poly(ctx, [[x - 12 * s * dir, y - 10 * s], [x - 24 * s * dir, y - 16 * s],
      [x - 20 * s * dir, y - 5 * s]], shade(body, -30));
    ellipse(ctx, x, y - 10 * s, 14 * s, 10 * s, body, dir * -0.15);
    ellipse(ctx, x + 3 * s * dir, y - 7 * s, 8.5 * s, 6.5 * s, o.belly || '#f4f8fb');
    ellipse(ctx, x - 2 * s * dir, y - 12 * s, 9 * s, 5.6 * s, shade(body, -26), dir * -0.35);
    circle(ctx, x + 11 * s * dir, y - 17 * s, 7.4 * s, body);
    if (o.crest) {
      ctx.strokeStyle = shade(body, -34); ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + 9 * s * dir, y - 23 * s);
      ctx.quadraticCurveTo(x + 6 * s * dir, y - 30 * s, x + 11 * s * dir, y - 32 * s); ctx.stroke();
    }
    poly(ctx, [[x + 17 * s * dir, y - 18 * s], [x + 25 * s * dir, y - 15.5 * s],
      [x + 17 * s * dir, y - 13.5 * s]], '#f0a13c');
    circle(ctx, x + 12.5 * s * dir, y - 18.5 * s, 1.9 * s, '#2b2135');
    ellipse(ctx, x + 9 * s * dir, y - 14 * s, 3 * s, 2 * s, 'rgba(255,140,140,0.6)');
  }

  /* Leafy tree / bush cluster with layered canopy blobs + fruit dots. */
  function drawTree(ctx, x, y, s, o) {
    o = o || {};
    var greens = o.palette || ['#1f6b45', '#2e8b57', '#46a86b', '#6fbf7f'];
    var rng = makeRng(o.seed || 7);
    softShadow(ctx, x, y + 3, 30 * s, 6 * s, 0.3);
    poly(ctx, [[x - 6 * s, y], [x + 6 * s, y], [x + 3 * s, y - 52 * s], [x - 3 * s, y - 52 * s]],
      o.trunk || '#5d3a24');
    ctx.strokeStyle = o.trunk || '#5d3a24'; ctx.lineCap = 'round';
    ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.moveTo(x, y - 44 * s);
    ctx.quadraticCurveTo(x - 18 * s, y - 58 * s, x - 26 * s, y - 74 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 48 * s);
    ctx.quadraticCurveTo(x + 18 * s, y - 62 * s, x + 27 * s, y - 78 * s); ctx.stroke();
    var blobs = o.blobs || 13;
    for (var i = 0; i < blobs; i++) {
      var a = rng() * Math.PI * 2;
      var d = rng() * 34 * s;
      var bx = x + Math.cos(a) * d;
      var by = y - 86 * s + Math.sin(a) * d * 0.72;
      var br = (17 + rng() * 17) * s;
      circle(ctx, bx, by, br, greens[i % greens.length]);
    }
    for (var j = 0; j < 16; j++) {
      var a2 = rng() * Math.PI * 2;
      var d2 = rng() * 40 * s;
      ellipse(ctx, x + Math.cos(a2) * d2 - 6 * s, y - 92 * s + Math.sin(a2) * d2 * 0.7,
        6 * s, 3.6 * s, 'rgba(255,255,220,0.20)', rng());
    }
    if (o.fruit) {
      for (var f = 0; f < (o.fruitCount || 9); f++) {
        var a3 = rng() * Math.PI * 2;
        var d3 = 12 * s + rng() * 34 * s;
        circle(ctx, x + Math.cos(a3) * d3, y - 84 * s + Math.sin(a3) * d3 * 0.72,
          3.4 * s, o.fruit);
      }
    }
    if (o.blossom) {
      for (var b = 0; b < 22; b++) {
        var a4 = rng() * Math.PI * 2;
        var d4 = rng() * 44 * s;
        circle(ctx, x + Math.cos(a4) * d4, y - 86 * s + Math.sin(a4) * d4 * 0.72,
          2.6 * s, pick(rng, ['#ffb7cd', '#ffd3e2', '#ff8fb3']));
      }
    }
  }

  function drawBush(ctx, x, y, w, o) {
    o = o || {};
    var greens = o.palette || ['#1f6b45', '#2e8b57', '#46a86b'];
    var rng = makeRng(o.seed || 11);
    softShadow(ctx, x, y + 2, w * 0.52, 5, 0.28);
    var n = Math.max(4, Math.floor(w / 17));
    for (var i = 0; i < n; i++) {
      var bx = x - w / 2 + (i / (n - 1)) * w + (rng() - 0.5) * 8;
      var br = 13 + rng() * 10;
      circle(ctx, bx, y - br * 0.62, br, greens[i % greens.length]);
    }
    if (o.flowers) {
      for (var f = 0; f < (o.flowerCount || 12); f++) {
        circle(ctx, x - w / 2 + rng() * w, y - 6 - rng() * 20, 2.7,
          pick(rng, o.flowers));
      }
    }
  }

  /* Potted plant with arching leaves. */
  function drawPottedPlant(ctx, x, y, s, o) {
    o = o || {};
    softShadow(ctx, x, y + 2, 15 * s, 4 * s, 0.3);
    poly(ctx, [[x - 13 * s, y - 20 * s], [x + 13 * s, y - 20 * s],
      [x + 9 * s, y], [x - 9 * s, y]], o.pot || '#b0562f');
    fillRect(ctx, x - 14.5 * s, y - 25 * s, 29 * s, 6 * s, shade(o.pot || '#b0562f', -22));
    var leaves = o.leaves || 9;
    var rng = makeRng(o.seed || 5);
    for (var i = 0; i < leaves; i++) {
      var t = leaves === 1 ? 0.5 : i / (leaves - 1);
      var ang = -Math.PI / 2 + (t - 0.5) * 1.9;
      var len = (30 + rng() * 16) * s;
      var tipX = x + Math.cos(ang) * len;
      var tipY = y - 24 * s + Math.sin(ang) * len;
      ctx.strokeStyle = pick(rng, o.palette || ['#2e8b57', '#46a86b', '#1f6b45']);
      ctx.lineWidth = 4.6 * s; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y - 23 * s);
      ctx.quadraticCurveTo(x + Math.cos(ang) * len * 0.5,
        y - 24 * s + Math.sin(ang) * len * 0.62, tipX, tipY);
      ctx.stroke();
      ellipse(ctx, tipX, tipY, 6.5 * s, 3.4 * s,
        pick(rng, o.palette || ['#46a86b', '#6fbf7f']), ang);
    }
    if (o.blooms) {
      for (var b = 0; b < o.blooms; b++) {
        var ba = -Math.PI / 2 + (rng() - 0.5) * 1.6;
        var bl = (34 + rng() * 12) * s;
        var bx = x + Math.cos(ba) * bl;
        var by = y - 24 * s + Math.sin(ba) * bl;
        for (var p = 0; p < 5; p++) {
          var pa = (p / 5) * Math.PI * 2;
          ellipse(ctx, bx + Math.cos(pa) * 3.6 * s, by + Math.sin(pa) * 3.6 * s,
            3.6 * s, 2.4 * s, o.bloomColor || '#ff7d9c', pa);
        }
        circle(ctx, bx, by, 2.6 * s, '#ffd166');
      }
    }
  }

  /* Brick courses / stone texture clipped to a rect. */
  function brickTexture(ctx, rng, x, y, w, h, mortar, brickH) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    ctx.strokeStyle = mortar;
    ctx.lineWidth = 1.6;
    var bh = brickH || 15;
    var row = 0;
    for (var by = y + bh; by < y + h; by += bh, row++) {
      ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x + w, by); ctx.stroke();
      var offset = row % 2 ? 22 : 0;
      for (var bx = x + offset; bx < x + w; bx += 44) {
        ctx.beginPath(); ctx.moveTo(bx, by - bh); ctx.lineTo(bx, by); ctx.stroke();
      }
    }
    for (var i = 0; i < w * h / 2600; i++) {
      ellipse(ctx, x + rng() * w, y + rng() * h, 7 + rng() * 12, 3 + rng() * 4,
        rng() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)');
    }
    ctx.restore();
  }

  /* Wooden planks with grain lines and nail heads. */
  function plankTexture(ctx, rng, x, y, w, h, base, horizontal) {
    fillRect(ctx, x, y, w, h, base);
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    var step = horizontal ? 26 : 30;
    var span = horizontal ? h : w;
    for (var i = step; i < span; i += step) {
      ctx.strokeStyle = 'rgba(30,16,8,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (horizontal) { ctx.moveTo(x, y + i); ctx.lineTo(x + w, y + i); }
      else { ctx.moveTo(x + i, y); ctx.lineTo(x + i, y + h); }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,220,170,0.14)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      if (horizontal) { ctx.moveTo(x, y + i + 2.4); ctx.lineTo(x + w, y + i + 2.4); }
      else { ctx.moveTo(x + i + 2.4, y); ctx.lineTo(x + i + 2.4, y + h); }
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(60,32,14,0.35)';
    ctx.lineWidth = 1.3;
    for (var gI = 0; gI < 26; gI++) {
      var gx = x + rng() * w;
      var gy = y + rng() * h;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      if (horizontal) ctx.quadraticCurveTo(gx + 22, gy + (rng() - 0.5) * 5, gx + 46, gy);
      else ctx.quadraticCurveTo(gx + (rng() - 0.5) * 5, gy + 22, gx, gy + 46);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(40,24,12,0.7)';
    for (var nI = 0; nI < 14; nI++) {
      circle(ctx, x + 8 + rng() * (w - 16), y + 8 + rng() * (h - 16), 1.7, ctx.fillStyle);
    }
    ctx.restore();
  }

  /* Wavy water / reflection shimmer lines. */
  function shimmerLines(ctx, rng, x, y, w, h, colors, count) {
    ctx.save();
    ctx.lineCap = 'round';
    for (var i = 0; i < count; i++) {
      var sx = x + rng() * w;
      var sy = y + rng() * h;
      var len = 12 + rng() * 42;
      ctx.strokeStyle = pick(rng, colors);
      ctx.globalAlpha = 0.25 + rng() * 0.5;
      ctx.lineWidth = 2 + rng() * 2.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + len / 2, sy - 2.5, sx + len, sy);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* Star field with a few cross sparkles. */
  function starField(ctx, rng, x, y, w, h, count, bright) {
    for (var i = 0; i < count; i++) {
      var sx = x + rng() * w;
      var sy = y + rng() * h;
      var r = 0.8 + rng() * 1.9;
      ctx.globalAlpha = 0.35 + rng() * 0.65;
      circle(ctx, sx, sy, r, bright || '#ffffff');
      if (rng() > 0.93) {
        ctx.strokeStyle = 'rgba(255,255,255,0.8)';
        ctx.lineWidth = 1.3;
        var arm = 5 + rng() * 5;
        ctx.beginPath();
        ctx.moveTo(sx - arm, sy); ctx.lineTo(sx + arm, sy);
        ctx.moveTo(sx, sy - arm); ctx.lineTo(sx, sy + arm);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  function cloudPuff(ctx, x, y, s, color, shadeColor) {
    ellipse(ctx, x, y, 44 * s, 17 * s, color);
    ellipse(ctx, x - 30 * s, y + 5 * s, 30 * s, 13 * s, color);
    ellipse(ctx, x + 32 * s, y + 5 * s, 32 * s, 14 * s, color);
    ellipse(ctx, x - 8 * s, y - 12 * s, 28 * s, 16 * s, color);
    ellipse(ctx, x + 16 * s, y - 9 * s, 22 * s, 13 * s, color);
    ellipse(ctx, x + 4 * s, y + 11 * s, 40 * s, 10 * s, shadeColor || 'rgba(90,70,140,0.35)');
    ellipse(ctx, x - 14 * s, y - 15 * s, 20 * s, 8 * s, 'rgba(255,255,255,0.5)');
  }

  /* Street lamp with halo; flame shape can be planted. */
  function streetLamp(ctx, x, y, s, o) {
    o = o || {};
    circle(ctx, x, y - 118 * s, 52 * s, radialGlow(ctx, x, y - 118 * s, 52 * s,
      'rgba(255,205,110,0.42)', 'rgba(255,205,110,0)'));
    fillRect(ctx, x - 3 * s, y - 104 * s, 6 * s, 104 * s, '#22203c');
    fillRect(ctx, x - 8 * s, y - 8 * s, 16 * s, 8 * s, '#2c2a4a');
    ellipse(ctx, x, y - 60 * s, 7 * s, 4 * s, '#34325a');
    poly(ctx, [[x - 15 * s, y - 104 * s], [x + 15 * s, y - 104 * s],
      [x + 10 * s, y - 132 * s], [x - 10 * s, y - 132 * s]],
      'rgba(255,226,150,0.92)');
    ctx.strokeStyle = '#22203c'; ctx.lineWidth = 2.6 * s;
    ctx.beginPath();
    ctx.moveTo(x - 15 * s, y - 104 * s); ctx.lineTo(x - 10 * s, y - 132 * s);
    ctx.lineTo(x + 10 * s, y - 132 * s); ctx.lineTo(x + 15 * s, y - 104 * s);
    ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, y - 132 * s); ctx.lineTo(x, y - 104 * s); ctx.stroke();
    if (o.flame !== 'none') {
      ellipse(ctx, x, y - 116 * s, 4.6 * s, 8 * s, '#ff9e3c');
      ellipse(ctx, x, y - 114 * s, 2.4 * s, 4.6 * s, '#fff3c4');
    }
    poly(ctx, [[x - 17 * s, y - 132 * s], [x + 17 * s, y - 132 * s], [x, y - 148 * s]], '#22203c');
    circle(ctx, x, y - 150 * s, 3.4 * s, '#ffd166');
  }

  /* Crate with slats; contents optional. */
  function drawCrate(ctx, x, y, w, h, o) {
    o = o || {};
    softShadow(ctx, x + w / 2, y + h + 2, w * 0.55, 5, 0.3);
    fillRect(ctx, x, y, w, h, o.wood || '#9a6a38');
    ctx.strokeStyle = 'rgba(50,28,12,0.55)'; ctx.lineWidth = 2;
    for (var i = 1; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(x, y + (h / 3) * i); ctx.lineTo(x + w, y + (h / 3) * i); ctx.stroke();
    }
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    strokeLine(ctx, x + 3, y + h - 3, x + w - 3, y + 3, 'rgba(50,28,12,0.4)', 3);
    if (o.contents) {
      var rng = makeRng(o.seed || 3);
      for (var c = 0; c < 7; c++) {
        circle(ctx, x + 9 + rng() * (w - 18), y + 2 + rng() * 6, 6.5,
          pick(rng, o.contents));
        ellipse(ctx, x + 9 + rng() * (w - 18), y - 3, 4.5, 2.4, '#2e8b57', rng());
      }
    }
  }

  function drawBarrel(ctx, x, y, w, h, o) {
    o = o || {};
    softShadow(ctx, x + w / 2, y + h + 2, w * 0.56, 5, 0.3);
    var grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, shade(o.wood || '#8a5a30', -30));
    grad.addColorStop(0.35, o.wood || '#8a5a30');
    grad.addColorStop(1, shade(o.wood || '#8a5a30', -38));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x + 3, y);
    ctx.quadraticCurveTo(x - 3, y + h / 2, x + 3, y + h);
    ctx.lineTo(x + w - 3, y + h);
    ctx.quadraticCurveTo(x + w + 3, y + h / 2, x + w - 3, y);
    ctx.closePath(); ctx.fill();
    ellipse(ctx, x + w / 2, y + 2, w / 2 - 3, 6, shade(o.wood || '#8a5a30', 22));
    ctx.strokeStyle = 'rgba(40,26,14,0.5)'; ctx.lineWidth = 1.8;
    for (var i = 1; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(x + (w / 5) * i, y + 3);
      ctx.quadraticCurveTo(x + (w / 5) * i + (i < 2.5 ? -2.5 : 2.5), y + h / 2,
        x + (w / 5) * i, y + h - 2);
      ctx.stroke();
    }
    fillRect(ctx, x - 1, y + h * 0.18, w + 2, 5, o.band || '#3c3a55');
    fillRect(ctx, x - 1, y + h * 0.74, w + 2, 5, o.band || '#3c3a55');
  }

  /* Lighten/darken a #rrggbb colour by amt (-255..255). */
  function shade(hex, amt) {
    if (!hex || hex[0] !== '#' || hex.length !== 7) return hex;
    var n = parseInt(hex.slice(1), 16);
    var r = Math.max(0, Math.min(255, (n >> 16) + amt));
    var g = Math.max(0, Math.min(255, ((n >> 8) & 0xff) + amt));
    var b = Math.max(0, Math.min(255, (n & 0xff) + amt));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  window.DoublelightKit = {
    PANEL_W: PANEL_W, PANEL_H: PANEL_H,
    makeRng: makeRng, pick: pick, range: range,
    verticalGradient: verticalGradient, radialGlow: radialGlow,
    fillRect: fillRect, ellipse: ellipse, circle: circle,
    roundRect: roundRect, roundRectPath: roundRectPath, poly: poly,
    strokeLine: strokeLine, softShadow: softShadow,
    brushBand: brushBand, applyGrainAndVignette: applyGrainAndVignette,
    litWindow: litWindow, bulbString: bulbString, paperLantern: paperLantern,
    drawStar: drawStar, drawHeart: drawHeart,
    drawPerson: drawPerson, drawCat: drawCat, drawDog: drawDog, drawBird: drawBird,
    drawCatSilhouette: drawCatSilhouette,
    drawTree: drawTree, drawBush: drawBush, drawPottedPlant: drawPottedPlant,
    brickTexture: brickTexture, plankTexture: plankTexture,
    shimmerLines: shimmerLines, starField: starField, cloudPuff: cloudPuff,
    streetLamp: streetLamp, drawCrate: drawCrate, drawBarrel: drawBarrel,
    shade: shade
  };
})();
