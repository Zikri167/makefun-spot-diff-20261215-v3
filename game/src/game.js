/* Doublelight Atelier — game state, rendering and input.
   Two near-identical pictures side by side; one of them is lying.
   Six hand-painted procedural scenes, a campaign that unlocks as
   you clear them, three difficulties, a streak combo, tiered hints,
   a small magnifying lens, keyboard reticle and synthesized audio.
   Everything is drawn on one 1280x720 canvas; the scene painters
   render each twin once to an offscreen canvas at 2x and the frame
   loop composites panels, markers, bursts and HUD over them. */
(function () {
  'use strict';
  var K = window.DoublelightKit;
  /* The engine script loads before the scene painters (so the
     hand-in dossier outlines the engine first); the registry is
     read at boot, once every painter has registered itself. */
  var SCENES = [];
  var AudioSys = window.DoublelightAudio;

  var VIEW_W = 1280, VIEW_H = 720;
  var PANEL_Y = 70;
  var PANEL_X = [10, 648];
  var RENDER_SCALE = 2;

  var DIFFICULTIES = [
    { id: 'relaxed', label: 'Relaxed', timeScale: 1.6, missSeconds: 3, pointScale: 1 },
    { id: 'classic', label: 'Classic', timeScale: 1.0, missSeconds: 6, pointScale: 1.5 },
    { id: 'expert', label: 'Expert', timeScale: 0.72, missSeconds: 10, pointScale: 2.5 }
  ];

  var canvas = document.getElementById('board');
  var ctx = canvas.getContext('2d');
  var srStatus = document.getElementById('sr-status');
  var backingScale = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW_W * backingScale;
  canvas.height = VIEW_H * backingScale;

  var params = new URLSearchParams(window.location.search);
  var shotName = params.get('shot');
  var shotMode = Boolean(shotName);

  var state = {
    mode: 'title', /* title | playing | paused | won | lost | complete */
    sceneIndex: 0,
    difficultyIndex: 1,
    found: new Set(),
    foundOrder: [],
    score: 0,
    scoreAtSceneStart: 0,
    streak: 0,
    bestStreak: 0,
    misses: 0,
    hintsUsed: 0,
    timeLeft: 0,
    timeTotal: 0,
    cleared: new Set(),
    unlocked: 1,
    message: 'Two pictures. One of them is lying.',
    hint: null, /* {diffId, tier, until} */
    hintCooldownUntil: 0,
    lensOn: false,
    mouse: { x: -100, y: -100, panel: -1 },
    reticle: { panel: 1, x: 310, y: 293, visible: false },
    particles: [],
    floaters: [],
    missMarks: [],
    shakeUntil: 0,
    lastFoundAt: 0,
    lastFoundId: null,
    stars: 0,
    timeBonus: 0,
    elapsed: 0
  };

  var twinCanvases = [null, null];
  var buttons = [];

  function scene() { return SCENES[state.sceneIndex]; }
  function difficulty() { return DIFFICULTIES[state.difficultyIndex]; }
  function remaining() { return scene().total - state.found.size; }

  function announce(text) {
    if (srStatus) srStatus.textContent = text;
  }

  function paintTwins() {
    var current = scene();
    twinCanvases = [new Set(), new Set(current.diffs.map(function (d) { return d.id; }))]
      .map(function (alt) {
        var off = document.createElement('canvas');
        off.width = K.PANEL_W * RENDER_SCALE;
        off.height = K.PANEL_H * RENDER_SCALE;
        var octx = off.getContext('2d');
        octx.scale(RENDER_SCALE, RENDER_SCALE);
        current.paint(octx, alt);
        return off;
      });
  }

  function startScene(index, keepScore) {
    state.sceneIndex = Math.max(0, Math.min(SCENES.length - 1, index));
    if (!keepScore) state.scoreAtSceneStart = state.score;
    state.found = new Set();
    state.foundOrder = [];
    state.streak = 0;
    state.misses = 0;
    state.hintsUsed = 0;
    state.hint = null;
    state.particles = [];
    state.floaters = [];
    state.missMarks = [];
    state.timeTotal = Math.round(scene().minutes * 60 * difficulty().timeScale);
    state.timeLeft = state.timeTotal;
    state.mode = 'playing';
    state.message = scene().title + ' — ' + scene().total + ' changes hide in the twin.';
    paintTwins();
    AudioSys.setScene(state.sceneIndex);
    announce(state.message);
  }

  function restartScene() {
    state.score = state.scoreAtSceneStart;
    startScene(state.sceneIndex, true);
    state.scoreAtSceneStart = state.score;
  }

  function formatTime(seconds) {
    var s = Math.max(0, Math.ceil(seconds));
    return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
  }

  function burst(panel, x, y, color) {
    for (var i = 0; i < 26; i++) {
      var a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
      var speed = 46 + Math.random() * 110;
      state.particles.push({
        panel: panel, x: x, y: y,
        vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 34,
        life: 0, maxLife: 0.65 + Math.random() * 0.4,
        size: 2.4 + Math.random() * 3.6,
        color: i % 3 === 0 ? '#ffd166' : (i % 3 === 1 ? color : '#ffffff')
      });
    }
  }

  function addFloater(panel, x, y, text, color) {
    state.floaters.push({ panel: panel, x: x, y: y, text: text, color: color, life: 0 });
  }

  function guess(panel, x, y) {
    if (state.mode !== 'playing') return false;
    var best = null;
    var bestDist = Infinity;
    scene().diffs.forEach(function (diff) {
      if (state.found.has(diff.id)) return;
      var dx = x - (panel === 0 ? diff.x : diff.x2);
      var dy = y - (panel === 0 ? diff.y : diff.y2);
      var dist = Math.hypot(dx, dy);
      if (dist <= diff.r && dist < bestDist) {
        best = diff;
        bestDist = dist;
      }
    });
    if (best) {
      state.found.add(best.id);
      state.foundOrder.push(best.id);
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.lastFoundAt = state.elapsed;
      state.lastFoundId = best.id;
      if (state.hint && state.hint.diffId === best.id) state.hint = null;
      var points = Math.round((100 + (state.streak - 1) * 20) * difficulty().pointScale);
      state.score += points;
      burst(panel, panel === 0 ? best.x : best.x2, panel === 0 ? best.y : best.y2, '#ff5e8a');
      burst(1 - panel, panel === 0 ? best.x2 : best.x, panel === 0 ? best.y2 : best.y, '#ff5e8a');
      addFloater(panel, x, y - 18, '+' + points, '#ffd166');
      AudioSys.find(state.streak - 1);
      if (remaining() === 0) {
        winScene();
      } else {
        state.message = 'Found — ' + best.label + '. ' + remaining() + ' remain.';
        announce(state.message);
      }
      return true;
    }
    /* a miss: time penalty, streak broken, red cross where you clicked */
    state.misses += 1;
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - difficulty().missSeconds);
    state.score = Math.max(state.scoreAtSceneStart, state.score - 25);
    state.missMarks.push({ panel: panel, x: x, y: y, life: 0 });
    state.shakeUntil = state.elapsed + 0.28;
    state.message = 'Not there — minus ' + difficulty().missSeconds + ' seconds. ' +
      remaining() + ' still hide.';
    AudioSys.miss();
    announce(state.message);
    if (state.timeLeft <= 0) loseScene();
    return false;
  }

  function winScene() {
    state.timeBonus = Math.round(state.timeLeft * 2 * difficulty().pointScale);
    state.score += state.timeBonus;
    state.cleared.add(state.sceneIndex);
    state.unlocked = Math.max(state.unlocked,
      Math.min(SCENES.length, state.sceneIndex + 2));
    var penalty = state.misses * 1.4 + state.hintsUsed * 1.1;
    state.stars = penalty <= 2 ? 3 : (penalty <= 6 ? 2 : 1);
    state.mode = state.sceneIndex === SCENES.length - 1 && state.cleared.size === SCENES.length
      ? 'complete' : 'won';
    state.message = scene().title + ' cleared with ' + formatTime(state.timeLeft) + ' to spare.';
    AudioSys.win();
    announce(state.message);
  }

  function loseScene() {
    state.mode = 'lost';
    state.message = 'Time ran out with ' + remaining() + ' still hiding.';
    AudioSys.lose();
    announce(state.message);
  }

  function useHint() {
    if (state.mode !== 'playing') return;
    if (state.elapsed < state.hintCooldownUntil) {
      state.message = 'The hint lantern is recharging…';
      return;
    }
    var unfound = scene().diffs.filter(function (d) { return !state.found.has(d.id); });
    if (!unfound.length) return;
    var tier = 1;
    var target = null;
    if (state.hint && state.elapsed < state.hint.until + 14) {
      target = unfound.filter(function (d) { return d.id === state.hint.diffId; })[0];
      if (target) tier = Math.min(3, state.hint.tier + 1);
    }
    if (!target) {
      target = unfound[Math.floor(Math.random() * unfound.length)];
      tier = 1;
    }
    var cost = [0, 30, 60, 120][tier];
    state.score = Math.max(state.scoreAtSceneStart, state.score - cost);
    state.hintsUsed += 1;
    state.hint = { diffId: target.id, tier: tier, until: state.elapsed + 4.5 };
    state.hintCooldownUntil = state.elapsed + 6;
    state.message = tier === 1 ? 'Hint: one change glows in that quarter. (−' + cost + ')'
      : tier === 2 ? 'Hint: follow the dashed ring. (−' + cost + ')'
        : 'Hint: there — ringed exactly. (−' + cost + ')';
    AudioSys.hint(tier);
    announce(state.message);
  }

  function cycleDifficulty() {
    state.difficultyIndex = (state.difficultyIndex + 1) % DIFFICULTIES.length;
    state.score = state.scoreAtSceneStart;
    startScene(state.sceneIndex, true);
    state.scoreAtSceneStart = state.score;
    state.message = difficulty().label + ' difficulty — ' +
      formatTime(state.timeTotal) + ' on the clock, points ×' + difficulty().pointScale + '.';
  }

  /* ---------------- rendering ---------------- */

  function roundedRect(x, y, w, h, r, style) {
    ctx.fillStyle = style;
    K.roundRectPath(ctx, x, y, w, h, r);
    ctx.fill();
  }

  function drawBackground() {
    var grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
    grad.addColorStop(0, '#241a4a');
    grad.addColorStop(0.55, '#1a1338');
    grad.addColorStop(1, '#120e2a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    var rng = K.makeRng(99);
    for (var i = 0; i < 90; i++) {
      ctx.globalAlpha = 0.12 + rng() * 0.4;
      K.circle(ctx, rng() * VIEW_W, rng() * VIEW_H, 1 + rng() * 1.7, '#ffe9c9');
    }
    ctx.globalAlpha = 1;
  }

  function drawTopHud() {
    /* title block */
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 24px Georgia, "Times New Roman", serif';
    ctx.fillText('DOUBLELIGHT', 18, 24);
    ctx.fillStyle = 'rgba(240,230,255,0.78)';
    ctx.font = 'italic 14.5px Georgia, serif';
    ctx.fillText('spot the difference · atelier', 19, 48);
    /* campaign progress pips */
    SCENES.forEach(function (s, i) {
      var px = 208 + i * 25;
      var done = state.cleared.has(i);
      var current = i === state.sceneIndex;
      K.circle(ctx, px, 26, 10, done ? '#3ecf8e' : (current ? '#ff5e8a' : 'rgba(255,255,255,0.16)'));
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(px, 26, 10, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#1a1338';
      ctx.font = '700 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(done ? '✓' : String(i + 1), px, 26.5);
      ctx.textAlign = 'left';
    });
    ctx.fillStyle = 'rgba(240,230,255,0.7)';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('scenes cleared ' + state.cleared.size + '/' + SCENES.length, 198, 50);

    /* the counter — deliberately huge so it reads at thumbnail size */
    var pillX = 428, pillY = 6, pillW = 424, pillH = 56;
    var pillGrad = ctx.createLinearGradient(0, pillY, 0, pillY + pillH);
    pillGrad.addColorStop(0, '#ff7d9c');
    pillGrad.addColorStop(1, '#d92c5e');
    roundedRect(pillX, pillY, pillW, pillH, 28, pillGrad);
    ctx.strokeStyle = 'rgba(255,220,170,0.85)';
    ctx.lineWidth = 2.2;
    K.roundRectPath(ctx, pillX, pillY, pillW, pillH, 28);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 31px Georgia, serif';
    ctx.shadowColor = 'rgba(90,10,40,0.55)';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 2;
    ctx.fillText(state.found.size + ' of ' + scene().total + ' found · ' +
      remaining() + ' REMAIN', pillX + pillW / 2, pillY + pillH / 2 + 1);
    ctx.shadowOffsetY = 0;

    /* timer + score */
    roundedRect(884, 6, 378, 56, 28, 'rgba(52,42,96,0.92)');
    ctx.strokeStyle = 'rgba(255,214,150,0.4)';
    ctx.lineWidth = 1.8;
    K.roundRectPath(ctx, 884, 6, 378, 56, 28);
    ctx.stroke();
    var urgent = state.timeLeft <= 30 && state.mode === 'playing';
    var pulse = urgent ? 0.65 + Math.sin(state.elapsed * 7) * 0.35 : 1;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = urgent ? '#ff8fa8' : '#ffffff';
    ctx.font = '800 31px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('◷ ' + formatTime(state.timeLeft), 908, 35);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 31px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('★ ' + state.score, 1242, 35);
    ctx.textAlign = 'left';
    /* time bar under the pill */
    var barX = 428, barW = 424;
    roundedRect(barX, 64, barW, 5, 2.5, 'rgba(255,255,255,0.16)');
    var frac = state.timeTotal ? Math.max(0, state.timeLeft / state.timeTotal) : 0;
    var barGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    barGrad.addColorStop(0, '#3ecf8e');
    barGrad.addColorStop(0.6, '#ffd166');
    barGrad.addColorStop(1, '#ff5e8a');
    if (frac > 0.01) roundedRect(barX, 64, barW * frac, 5, 2.5, barGrad);
  }

  function drawPanel(panel) {
    var x = PANEL_X[panel];
    var y = PANEL_Y;
    var shake = state.elapsed < state.shakeUntil
      ? Math.sin(state.elapsed * 90) * 3.4 : 0;
    ctx.save();
    ctx.translate(shake, 0);
    /* frame */
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    roundedRect(x - 2, y - 2, K.PANEL_W + 4, K.PANEL_H + 4, 14, '#0e0a24');
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.save();
    K.roundRectPath(ctx, x, y, K.PANEL_W, K.PANEL_H, 12);
    ctx.clip();
    ctx.drawImage(twinCanvases[panel], x, y, K.PANEL_W, K.PANEL_H);
    drawHintOverlay(panel, x, y);
    drawMarkers(panel, x, y);
    drawParticles(panel, x, y);
    drawMissMarks(panel, x, y);
    if (state.reticle.visible && state.reticle.panel === panel && state.mode === 'playing') {
      drawReticle(x + state.reticle.x, y + state.reticle.y);
    }
    if (state.lensOn && state.mouse.panel === panel && state.mode === 'playing') {
      drawLens(panel, x, y);
    }
    ctx.restore();
    ctx.strokeStyle = panel === 0 ? 'rgba(255,214,150,0.55)' : 'rgba(255,125,156,0.75)';
    ctx.lineWidth = 2.4;
    K.roundRectPath(ctx, x - 1, y - 1, K.PANEL_W + 2, K.PANEL_H + 2, 13);
    ctx.stroke();
    /* label chip */
    var label = panel === 0 ? 'ORIGINAL' : 'THE TWIN';
    ctx.font = '700 14px Georgia, serif';
    var labelW = ctx.measureText(label).width + 26;
    roundedRect(x + 12, y + 12, labelW, 28, 14, 'rgba(18,12,40,0.78)');
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1.4;
    K.roundRectPath(ctx, x + 12, y + 12, labelW, 28, 14);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 12 + labelW / 2, y + 26.5);
    ctx.restore();
  }

  function drawMarkers(panel, x, y) {
    state.foundOrder.forEach(function (id, index) {
      var diff = scene().diffs.filter(function (d) { return d.id === id; })[0];
      if (!diff) return;
      var mx = x + (panel === 0 ? diff.x : diff.x2);
      var my = y + (panel === 0 ? diff.y : diff.y2);
      var ringR = Math.min(40, Math.max(24, diff.r * 0.78));
      var fresh = id === state.lastFoundId && state.elapsed - state.lastFoundAt < 0.55;
      var scale = fresh ? 1 + Math.sin((state.elapsed - state.lastFoundAt) / 0.55 * Math.PI) * 0.22 : 1;
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(scale, scale);
      ctx.strokeStyle = 'rgba(20,8,30,0.65)';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(0, 1.5, ringR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ff2e7d';
      ctx.lineWidth = 4.6;
      ctx.beginPath(); ctx.arc(0, 0, ringR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, ringR - 4, 0, Math.PI * 2); ctx.stroke();
      /* numbered badge */
      var bx = ringR * 0.74, by = -ringR * 0.74;
      K.circle(ctx, bx, by, 13, '#ff2e7d');
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 14px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(index + 1), bx, by + 0.5);
      ctx.restore();
    });
  }

  function drawHintOverlay(panel, x, y) {
    if (!state.hint || state.elapsed > state.hint.until) return;
    var diff = scene().diffs.filter(function (d) { return d.id === state.hint.diffId; })[0];
    if (!diff || state.found.has(diff.id)) return;
    var dx = panel === 0 ? diff.x : diff.x2;
    var dy = panel === 0 ? diff.y : diff.y2;
    var fade = Math.min(1, (state.hint.until - state.elapsed) / 0.8);
    ctx.save();
    ctx.globalAlpha = fade;
    if (state.hint.tier === 1) {
      var qx = dx < K.PANEL_W / 2 ? 0 : K.PANEL_W / 2;
      var qy = dy < K.PANEL_H / 2 ? 0 : K.PANEL_H / 2;
      var glow = K.radialGlow(ctx, x + qx + K.PANEL_W / 4, y + qy + K.PANEL_H / 4,
        K.PANEL_W * 0.42, 'rgba(255,209,102,0.42)', 'rgba(255,209,102,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x + qx, y + qy, K.PANEL_W / 2, K.PANEL_H / 2);
      ctx.strokeStyle = 'rgba(255,209,102,0.85)';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 9]);
      ctx.strokeRect(x + qx + 4, y + qy + 4, K.PANEL_W / 2 - 8, K.PANEL_H / 2 - 8);
      ctx.setLineDash([]);
    } else if (state.hint.tier === 2) {
      var ringR = 96 - Math.sin(state.elapsed * 3.2) * 10;
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 4;
      ctx.setLineDash([14, 10]);
      ctx.lineDashOffset = -state.elapsed * 36;
      ctx.beginPath(); ctx.arc(x + dx, y + dy, ringR, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      K.circle(ctx, x + dx, y + dy, ringR + 16, K.radialGlow(ctx, x + dx, y + dy,
        ringR + 16, 'rgba(255,209,102,0.20)', 'rgba(255,209,102,0)'));
    } else {
      var pulseR = diff.r * (0.82 + Math.sin(state.elapsed * 6) * 0.12);
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(x + dx, y + dy, pulseR, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x + dx, y + dy, pulseR + 7, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticles(panel, x, y) {
    state.particles.forEach(function (p) {
      if (p.panel !== panel) return;
      var t = p.life / p.maxLife;
      ctx.globalAlpha = 1 - t;
      K.circle(ctx, x + p.x, y + p.y, p.size * (1 - t * 0.5), p.color);
    });
    ctx.globalAlpha = 1;
    state.floaters.forEach(function (f) {
      if (f.panel !== panel) return;
      ctx.globalAlpha = Math.max(0, 1 - f.life / 1.15);
      ctx.fillStyle = f.color;
      ctx.font = '800 24px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(30,16,50,0.8)';
      ctx.lineWidth = 4;
      ctx.strokeText(f.text, x + f.x, y + f.y - f.life * 44);
      ctx.fillText(f.text, x + f.x, y + f.y - f.life * 44);
    });
    ctx.globalAlpha = 1;
  }

  function drawMissMarks(panel, x, y) {
    state.missMarks.forEach(function (mark) {
      if (mark.panel !== panel) return;
      var t = mark.life / 0.9;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = '#ff3b30';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      var r = 13 + t * 7;
      ctx.beginPath();
      ctx.moveTo(x + mark.x - r, y + mark.y - r);
      ctx.lineTo(x + mark.x + r, y + mark.y + r);
      ctx.moveTo(x + mark.x + r, y + mark.y - r);
      ctx.lineTo(x + mark.x - r, y + mark.y + r);
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawReticle(cx, cy) {
    ctx.save();
    ctx.strokeStyle = 'rgba(20,12,40,0.7)';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(cx, cy, 21, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 3;
    [[0, -30, 0, -13], [0, 13, 0, 30], [-30, 0, -13, 0], [13, 0, 30, 0]].forEach(function (tick) {
      ctx.beginPath();
      ctx.moveTo(cx + tick[0], cy + tick[1]);
      ctx.lineTo(cx + tick[2], cy + tick[3]);
      ctx.stroke();
    });
    K.circle(ctx, cx, cy, 3, '#ff2e7d');
    ctx.restore();
  }

  /* Small lens: 64px radius, zooms 2.2x, never swallows the panel. */
  function drawLens(panel, panelX, panelY) {
    var mx = state.mouse.x;
    var my = state.mouse.y;
    var lensR = 58;
    var zoom = 2.2;
    var cx = panelX + mx;
    var cy = panelY + my;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 16;
    K.circle(ctx, cx, cy, lensR, '#0e0a24');
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(cx, cy, lensR - 3, 0, Math.PI * 2);
    ctx.clip();
    var srcHalf = (lensR / zoom) * RENDER_SCALE;
    ctx.drawImage(twinCanvases[panel],
      mx * RENDER_SCALE - srcHalf, my * RENDER_SCALE - srcHalf,
      srcHalf * 2, srcHalf * 2,
      cx - lensR, cy - lensR, lensR * 2, lensR * 2);
    /* markers stay visible inside the lens */
    ctx.translate(cx - mx * zoom, cy - my * zoom);
    ctx.scale(zoom, zoom);
    state.foundOrder.forEach(function (id) {
      var diff = scene().diffs.filter(function (d) { return d.id === id; })[0];
      if (!diff) return;
      var dx = panel === 0 ? diff.x : diff.x2;
      var dy = panel === 0 ? diff.y : diff.y2;
      ctx.strokeStyle = '#ff2e7d';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(dx, dy, Math.min(40, Math.max(24, diff.r * 0.78)), 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, lensR, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, lensR - 4.5, 0, Math.PI * 2); ctx.stroke();
    /* handle */
    ctx.strokeStyle = '#8a5a30';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + lensR * 0.72, cy + lensR * 0.72);
    ctx.lineTo(cx + lensR * 1.22, cy + lensR * 1.22);
    ctx.stroke();
    ctx.strokeStyle = '#c9853d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx + lensR * 0.78, cy + lensR * 0.78);
    ctx.lineTo(cx + lensR * 1.16, cy + lensR * 1.16);
    ctx.stroke();
    /* zoom tag */
    roundedRect(cx - 27, cy + lensR - 13, 54, 24, 12, 'rgba(18,12,40,0.88)');
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('×2.2 lens', cx, cy + lensR - 0.5);
    ctx.restore();
  }

  function drawBottomBar() {
    buttons = [];
    var barY = 666;
    roundedRect(10, barY, 1260, 46, 14, 'rgba(38,28,76,0.92)');
    ctx.strokeStyle = 'rgba(255,214,150,0.28)';
    ctx.lineWidth = 1.6;
    K.roundRectPath(ctx, 10, barY, 1260, 46, 14);
    ctx.stroke();

    var hintCooling = state.elapsed < state.hintCooldownUntil;
    var defs = [
      { label: '💡 Hint · H', action: 'hint', active: false, dim: hintCooling },
      { label: '🔍 Lens · Z', action: 'lens', active: state.lensOn },
      { label: state.mode === 'paused' ? '▶ Resume · P' : '⏸ Pause · P', action: 'pause', active: state.mode === 'paused' },
      { label: AudioSys.isMuted() ? '🔇 Muted · M' : '🔊 Sound · M', action: 'sound', active: AudioSys.isMuted() },
      { label: difficulty().label + ' ×' + difficulty().pointScale + ' · D', action: 'difficulty', active: false }
    ];
    var bx = 20;
    ctx.font = '700 14.5px Georgia, serif';
    defs.forEach(function (def) {
      var w = ctx.measureText(def.label).width + 22;
      var hover = state.mouse.viewX >= bx && state.mouse.viewX <= bx + w &&
        state.mouse.viewY >= barY + 6 && state.mouse.viewY <= barY + 40;
      roundedRect(bx, barY + 6, w, 34, 10,
        def.active ? '#d92c5e' : (hover ? '#55448f' : '#3a2c68'));
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.4;
      K.roundRectPath(ctx, bx, barY + 6, w, 34, 10);
      ctx.stroke();
      ctx.fillStyle = def.dim ? 'rgba(255,255,255,0.45)' : '#ffffff';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(def.label, bx + w / 2, barY + 23.5);
      buttons.push({ x: bx, y: barY + 6, w: w, h: 34, action: def.action });
      bx += w + 9;
    });

    /* scene selector on the right */
    var selectorX = 1260 - SCENES.length * 47;
    SCENES.forEach(function (s, i) {
      var sx = selectorX + i * 47;
      var locked = i >= state.unlocked && !shotMode;
      var current = i === state.sceneIndex;
      roundedRect(sx, barY + 6, 40, 34, 10,
        current ? '#d92c5e' : (locked ? 'rgba(255,255,255,0.08)' : '#3a2c68'));
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.4;
      K.roundRectPath(ctx, sx, barY + 6, 40, 34, 10);
      ctx.stroke();
      ctx.fillStyle = locked ? 'rgba(255,255,255,0.4)' : '#ffffff';
      ctx.font = '700 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(locked ? '🔒' : String(i + 1), sx + 20, barY + 23.5);
      if (state.cleared.has(i) && !current) {
        K.circle(ctx, sx + 34, barY + 10, 7, '#3ecf8e');
        ctx.fillStyle = '#123524';
        ctx.font = '800 10px Georgia, serif';
        ctx.fillText('✓', sx + 34, barY + 10.5);
      }
      buttons.push({ x: sx, y: barY + 6, w: 40, h: 34, action: 'scene:' + i });
    });

    /* status line: scene name, streak, misses, message */
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd166';
    ctx.font = '700 14.5px Georgia, serif';
    var statusX = bx + 8;
    var statusText = 'Scene ' + (state.sceneIndex + 1) + ' · ' + scene().title +
      '  ·  streak ×' + state.streak + ' · misses ' + state.misses +
      ' · hints ' + state.hintsUsed;
    ctx.fillText(statusText, statusX, barY + 16);
    ctx.fillStyle = 'rgba(240,230,255,0.88)';
    ctx.font = 'italic 14px Georgia, serif';
    var message = state.message;
    var maxMessageW = selectorX - statusX - 14;
    while (ctx.measureText(message).width > maxMessageW && message.length > 8) {
      message = message.slice(0, -2);
    }
    if (message !== state.message) message = message.slice(0, -1) + '…';
    ctx.fillText(message, statusX, barY + 35);
  }

  function overlayCard(title, lines, actions) {
    ctx.fillStyle = 'rgba(14,9,34,0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    var cardW = 620, cardH = 340 + actions.length * 8;
    var cardX = (VIEW_W - cardW) / 2, cardY = (VIEW_H - cardH) / 2;
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 34;
    roundedRect(cardX, cardY, cardW, cardH, 24, '#241a4a');
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,214,150,0.65)';
    ctx.lineWidth = 2.4;
    K.roundRectPath(ctx, cardX, cardY, cardW, cardH, 24);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd166';
    ctx.font = '800 40px Georgia, serif';
    ctx.fillText(title, VIEW_W / 2, cardY + 56);
    ctx.fillStyle = 'rgba(244,238,255,0.94)';
    ctx.font = '19px Georgia, serif';
    lines.forEach(function (line, i) {
      ctx.fillText(line, VIEW_W / 2, cardY + 108 + i * 31);
    });
    var buttonY = cardY + cardH - 76;
    var totalW = actions.length * 196 + (actions.length - 1) * 16;
    var buttonX = (VIEW_W - totalW) / 2;
    actions.forEach(function (action) {
      roundedRect(buttonX, buttonY, 196, 52, 14, action.primary ? '#d92c5e' : '#3a2c68');
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 1.8;
      K.roundRectPath(ctx, buttonX, buttonY, 196, 52, 14);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 19px Georgia, serif';
      ctx.fillText(action.label, buttonX + 98, buttonY + 27);
      buttons.push({ x: buttonX, y: buttonY, w: 196, h: 52, action: action.id });
      buttonX += 212;
    });
  }

  function drawOverlay() {
    if (state.mode === 'title') {
      overlayCard('DOUBLELIGHT ATELIER', [
        'Two pictures. One of them is lying.',
        'Hunt every planted change across six painted scenes —',
        'harbour, market, glasshouse, observatory, library, candyworks.',
        '',
        'Click a change in either picture, or aim with the arrow',
        'keys and press Enter. H hints · Z lens · P pause · M mute.',
        'Streaks pay bonus points. Misses cost seconds. Good hunting!'
      ], [
        { id: 'start', label: '▶ Start hunting', primary: true },
        { id: 'difficulty', label: difficulty().label + ' ×' + difficulty().pointScale }
      ]);
    } else if (state.mode === 'paused') {
      overlayCard('Paused', [
        scene().title + ' — ' + remaining() + ' of ' + scene().total + ' still hiding.',
        'The clock is holding its breath.'
      ], [
        { id: 'pause', label: '▶ Resume', primary: true },
        { id: 'restart', label: '↻ Restart scene' }
      ]);
    } else if (state.mode === 'won') {
      var starRow = '★'.repeat(state.stars) + '☆'.repeat(3 - state.stars);
      overlayCard(scene().title + ' cleared!', [
        starRow,
        'All ' + scene().total + ' changes found · misses ' + state.misses +
          ' · hints ' + state.hintsUsed,
        'Time bonus +' + state.timeBonus + ' · score ★ ' + state.score,
        state.sceneIndex + 1 < SCENES.length
          ? 'Next: ' + SCENES[state.sceneIndex + 1].title + ' (' +
            SCENES[state.sceneIndex + 1].total + ' changes)'
          : 'That was the last scene of the campaign.'
      ], state.sceneIndex + 1 < SCENES.length ? [
        { id: 'next', label: 'Next scene ▶', primary: true },
        { id: 'restart', label: '↻ Replay scene' }
      ] : [
        { id: 'restart', label: '↻ Replay scene', primary: true }
      ]);
    } else if (state.mode === 'lost') {
      overlayCard('Time ran out', [
        remaining() + ' change' + (remaining() === 1 ? '' : 's') +
          ' still hide in ' + scene().title + '.',
        'Score so far ★ ' + state.score + ' — the twin keeps its secrets… for now.'
      ], [
        { id: 'restart', label: '↻ Try again', primary: true },
        { id: 'difficulty', label: difficulty().label + ' ×' + difficulty().pointScale }
      ]);
    } else if (state.mode === 'complete') {
      overlayCard('🏆 Doublelight Master!', [
        'All six scenes cleared — every lie in every twin exposed.',
        'Final score ★ ' + state.score + ' · best streak ×' + state.bestStreak,
        'The atelier is yours. Replay any scene to chase a perfect run.'
      ], [
        { id: 'restart', label: '↻ Replay scene', primary: true },
        { id: 'start', label: 'New campaign' }
      ]);
    }
  }

  function render() {
    ctx.setTransform(backingScale, 0, 0, backingScale, 0, 0);
    drawBackground();
    drawTopHud();
    drawPanel(0);
    drawPanel(1);
    drawBottomBar();
    drawOverlay();
  }

  /* ---------------- update loop ---------------- */

  var lastTimestamp = null;
  function frame(timestamp) {
    if (lastTimestamp == null) lastTimestamp = timestamp;
    var dt = Math.min(0.05, (timestamp - lastTimestamp) / 1000);
    lastTimestamp = timestamp;
    if (!shotMode) {
      state.elapsed += dt;
      if (state.mode === 'playing') {
        state.timeLeft -= dt;
        if (state.timeLeft <= 0) {
          state.timeLeft = 0;
          loseScene();
        }
      }
      state.particles = state.particles.filter(function (p) {
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 190 * dt;
        p.vx *= (1 - dt * 1.6);
        return p.life < p.maxLife;
      });
      state.floaters = state.floaters.filter(function (f) {
        f.life += dt;
        return f.life < 1.15;
      });
      state.missMarks = state.missMarks.filter(function (m) {
        m.life += dt;
        return m.life < 0.9;
      });
    }
    render();
    window.requestAnimationFrame(frame);
  }

  /* ---------------- input ---------------- */

  function viewPoint(event) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * VIEW_W,
      y: (event.clientY - rect.top) / rect.height * VIEW_H
    };
  }

  function panelAt(point) {
    for (var panel = 0; panel < 2; panel++) {
      var x = point.x - PANEL_X[panel];
      var y = point.y - PANEL_Y;
      if (x >= 0 && x <= K.PANEL_W && y >= 0 && y <= K.PANEL_H) {
        return { panel: panel, x: x, y: y };
      }
    }
    return null;
  }

  function runAction(action) {
    AudioSys.unlock();
    if (action === 'start') {
      state.score = 0;
      state.cleared = new Set();
      state.unlocked = 1;
      state.bestStreak = 0;
      startScene(0);
    } else if (action === 'next') {
      startScene(state.sceneIndex + 1);
    } else if (action === 'restart') {
      restartScene();
    } else if (action === 'pause') {
      if (state.mode === 'playing') state.mode = 'paused';
      else if (state.mode === 'paused') state.mode = 'playing';
    } else if (action === 'hint') {
      useHint();
    } else if (action === 'lens') {
      state.lensOn = !state.lensOn;
      state.message = state.lensOn
        ? 'Lens raised — it follows your mouse. Click through it to guess.'
        : 'Lens lowered.';
    } else if (action === 'sound') {
      var muted = AudioSys.toggleMute();
      if (!muted) AudioSys.setScene(state.sceneIndex);
      state.message = muted ? 'Sound off.' : 'Sound on.';
    } else if (action === 'difficulty') {
      if (state.mode === 'title' || state.mode === 'lost') {
        state.difficultyIndex = (state.difficultyIndex + 1) % DIFFICULTIES.length;
        startScene(state.sceneIndex, true);
        state.mode = state.mode === 'lost' ? 'playing' : 'title';
        if (state.mode === 'title') state.message = difficulty().label + ' difficulty selected.';
      } else {
        cycleDifficulty();
      }
    } else if (action.indexOf('scene:') === 0) {
      var index = Number(action.slice(6));
      if (index < state.unlocked || shotMode) {
        if (index !== state.sceneIndex || state.mode !== 'playing') {
          startScene(index);
        }
      } else {
        state.message = 'Clear ' + SCENES[index - 1].title + ' to unlock ' +
          SCENES[index].title + '.';
      }
    }
    AudioSys.click();
  }

  canvas.addEventListener('pointermove', function (event) {
    var point = viewPoint(event);
    state.mouse.viewX = point.x;
    state.mouse.viewY = point.y;
    var hit = panelAt(point);
    if (hit) {
      state.mouse.panel = hit.panel;
      state.mouse.x = hit.x;
      state.mouse.y = hit.y;
    } else {
      state.mouse.panel = -1;
    }
  });

  canvas.addEventListener('pointerdown', function (event) {
    canvas.focus();
    AudioSys.unlock();
    var point = viewPoint(event);
    for (var i = buttons.length - 1; i >= 0; i--) {
      var button = buttons[i];
      if (point.x >= button.x && point.x <= button.x + button.w &&
          point.y >= button.y && point.y <= button.y + button.h) {
        runAction(button.action);
        return;
      }
    }
    var hit = panelAt(point);
    if (hit && state.mode === 'playing') {
      state.reticle.panel = hit.panel;
      state.reticle.x = hit.x;
      state.reticle.y = hit.y;
      guess(hit.panel, hit.x, hit.y);
    }
  });

  canvas.addEventListener('keydown', function (event) {
    var key = event.key;
    var lower = key.toLowerCase();
    var step = event.shiftKey ? 42 : 17;
    AudioSys.unlock();
    if (key === 'ArrowLeft') {
      state.reticle.x = Math.max(8, state.reticle.x - step);
      state.reticle.visible = true;
      event.preventDefault();
    } else if (key === 'ArrowRight') {
      state.reticle.x = Math.min(K.PANEL_W - 8, state.reticle.x + step);
      state.reticle.visible = true;
      event.preventDefault();
    } else if (key === 'ArrowUp') {
      state.reticle.y = Math.max(8, state.reticle.y - step);
      state.reticle.visible = true;
      event.preventDefault();
    } else if (key === 'ArrowDown') {
      state.reticle.y = Math.min(K.PANEL_H - 8, state.reticle.y + step);
      state.reticle.visible = true;
      event.preventDefault();
    } else if (key === 'Tab') {
      state.reticle.panel = 1 - state.reticle.panel;
      state.reticle.visible = true;
      event.preventDefault();
    } else if (key === 'Enter' || key === ' ') {
      if (state.mode === 'title') runAction('start');
      else if (state.mode === 'won') runAction('next');
      else if (state.mode === 'lost' || state.mode === 'complete') runAction('restart');
      else if (state.reticle.visible) {
        guess(state.reticle.panel, state.reticle.x, state.reticle.y);
      }
      event.preventDefault();
    } else if (lower === 'h') {
      useHint();
    } else if (lower === 'z') {
      runAction('lens');
    } else if (lower === 'p' || key === 'Escape') {
      runAction('pause');
    } else if (lower === 'm') {
      runAction('sound');
    } else if (lower === 'd') {
      runAction('difficulty');
    } else if (lower === 'r') {
      if (state.mode !== 'title') restartScene();
    } else if (lower === 'n') {
      if (state.mode === 'won') runAction('next');
    } else if (/^[1-6]$/.test(key)) {
      runAction('scene:' + (Number(key) - 1));
    }
  });

  /* ---------------- screenshot presets ----------------
     Deterministic mid-hunt states for the hand-in screenshots:
     honest counters, numbered markers on found changes, several
     still unfound, one hint ring, one small lens, one find burst. */
  function applyShotPreset(name) {
    var presets = {
      market: {
        scene: 1, foundCount: 4, score: 1240, timeLeft: 161, streak: 4,
        misses: 1, hints: 0, cleared: [0], burst: true,
        message: 'Found — the hanging sign changed its emblem. 6 remain.'
      },
      glasshouse: {
        scene: 2, foundCount: 5, score: 2180, timeLeft: 214, streak: 3,
        misses: 2, hints: 1, cleared: [0, 1], hintTier: 2,
        message: 'Hint: follow the dashed ring. (−60)'
      },
      observatory: {
        scene: 3, foundCount: 4, score: 2960, timeLeft: 188, streak: 2,
        misses: 1, hints: 1, cleared: [0, 1, 2], lens: { panel: 1, x: 458, y: 505 },
        foundIds: ['comet-tail', 'constellation-star', 'owl-present', 'globe-tilt'],
        message: 'Lens raised — the globe looks suspicious…'
      },
      candyworks: {
        scene: 5, foundCount: 6, score: 4420, timeLeft: 262, streak: 6,
        misses: 2, hints: 2, cleared: [0, 1, 2, 3, 4], burst: true,
        foundIds: ['gear-teeth', 'conveyor-sweet', 'jar-label', 'cupcake-cherry',
          'candy-clock', 'lollipop-swirl'],
        message: 'Found — the lollipop swirl reversed. 8 remain.'
      },
      harbor: {
        scene: 0, foundCount: 4, score: 460, timeLeft: 187, streak: 3,
        misses: 1, hints: 0, cleared: [], burst: true,
        message: 'Found — the sail patch changed its emblem. 6 remain.'
      },
      library: {
        scene: 4, foundCount: 5, score: 3540, timeLeft: 241, streak: 4,
        misses: 1, hints: 1, cleared: [0, 1, 2, 3], burst: true,
        message: 'Found — the chess queen became a pawn. 7 remain.'
      }
    };
    var preset = presets[name] || presets.market;
    state.elapsed = 40;
    startScene(preset.scene);
    state.cleared = new Set(preset.cleared);
    state.unlocked = SCENES.length;
    var order = preset.foundIds
      ? preset.foundIds.map(function (id) {
          return scene().diffs.filter(function (d) { return d.id === id; })[0];
        })
      : scene().diffs.slice(0, preset.foundCount);
    order.forEach(function (diff) {
      state.found.add(diff.id);
      state.foundOrder.push(diff.id);
    });
    state.score = preset.score;
    state.scoreAtSceneStart = preset.score - preset.foundCount * 150;
    state.timeLeft = preset.timeLeft;
    state.streak = preset.streak;
    state.bestStreak = preset.streak;
    state.misses = preset.misses;
    state.hintsUsed = preset.hints;
    state.message = preset.message;
    state.mode = 'playing';
    var last = order[order.length - 1];
    state.lastFoundId = last.id;
    state.lastFoundAt = state.elapsed - 2;
    if (preset.burst) {
      /* frozen mid-burst: seed particles part-way through their life */
      burst(1, last.x2, last.y2, '#ff5e8a');
      burst(0, last.x, last.y, '#ff5e8a');
      state.particles.forEach(function (p) {
        p.life = p.maxLife * 0.38;
        p.x += p.vx * 0.24;
        p.y += p.vy * 0.24 + 14;
      });
      addFloater(1, last.x2, last.y2 - 26, '+180', '#ffd166');
      state.floaters.forEach(function (f) { f.life = 0.3; });
    }
    if (preset.hintTier) {
      var unfound = scene().diffs.filter(function (d) { return !state.found.has(d.id); });
      var target = unfound[0];
      state.hint = { diffId: target.id, tier: preset.hintTier, until: state.elapsed + 60 };
    }
    if (preset.lens) {
      state.lensOn = true;
      state.mouse.panel = preset.lens.panel;
      state.mouse.x = preset.lens.x;
      state.mouse.y = preset.lens.y;
    }
    state.reticle.visible = false;
  }

  /* ---------------- boot + test hooks ---------------- */

  function boot() {
    SCENES = window.DoublelightScenes || [];
    if (shotMode) {
      applyShotPreset(shotName);
    } else {
      startScene(0);
      state.mode = 'title';
      state.message = 'Two pictures. One of them is lying.';
    }
    render();
    window.requestAnimationFrame(frame);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.__DL = {
    snapshot: function () {
      return {
        mode: state.mode,
        scene: scene().id,
        sceneIndex: state.sceneIndex,
        found: Array.from(state.found),
        remaining: remaining(),
        total: scene().total,
        score: state.score,
        streak: state.streak,
        misses: state.misses,
        hintsUsed: state.hintsUsed,
        timeLeft: Math.round(state.timeLeft),
        difficulty: difficulty().id,
        cleared: Array.from(state.cleared),
        unlocked: state.unlocked,
        lensOn: state.lensOn,
        hint: state.hint ? { diffId: state.hint.diffId, tier: state.hint.tier } : null,
        message: state.message
      };
    },
    guess: function (panel, x, y) { return guess(panel, x, y); },
    startScene: function (index) { startScene(index); },
    useHint: useHint,
    runAction: runAction,
    diffs: function () {
      return scene().diffs.map(function (d) {
        return { id: d.id, x: d.x, y: d.y, x2: d.x2, y2: d.y2, r: d.r };
      });
    },
    get scenes() {
      return SCENES.map(function (s) {
        return { id: s.id, title: s.title, total: s.total };
      });
    }
  };
})();
