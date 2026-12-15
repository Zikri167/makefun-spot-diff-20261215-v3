/* Doublelight Atelier — procedural WebAudio.
   No audio files: every sound is synthesized. A soft two-oscillator
   pad hums under each scene in its own key; finds chime up a penta-
   tonic ladder as the streak grows, misses thud, hints shimmer and
   clearing a scene plays a small fanfare. M toggles mute. */
(function () {
  'use strict';

  var ctx = null;
  var master = null;
  var padNodes = null;
  var muted = false;

  /* one warm chord per scene (Hz) */
  var SCENE_CHORDS = [
    [261.63, 329.63, 392.0],   /* harbour dawn — C major */
    [220.0, 261.63, 329.63],   /* night market — A minor */
    [293.66, 369.99, 440.0],   /* glasshouse — D major */
    [196.0, 246.94, 293.66],   /* observatory — G major */
    [174.61, 220.0, 261.63],   /* library — F major */
    [329.63, 415.3, 493.88]    /* candyworks — E major */
  ];
  var PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    var AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    ctx = new AudioCtor();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.9;
    var compressor = ctx.createDynamicsCompressor();
    master.connect(compressor);
    compressor.connect(ctx.destination);
    return true;
  }

  function tone(freq, when, dur, type, peak, glideTo) {
    if (!ctx) return;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, when);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, when + dur);
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(peak || 0.16, when + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(when);
    osc.stop(when + dur + 0.05);
  }

  function noiseBurst(when, dur, peak, filterFreq) {
    if (!ctx) return;
    var length = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    var data = buffer.getChannelData(0);
    for (var i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    var source = ctx.createBufferSource();
    source.buffer = buffer;
    var filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq || 2400;
    filter.Q.value = 0.9;
    var gain = ctx.createGain();
    gain.gain.setValueAtTime(peak || 0.1, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(when);
  }

  function startPad(sceneIndex) {
    if (!ensureContext()) return;
    stopPad();
    var chord = SCENE_CHORDS[sceneIndex % SCENE_CHORDS.length];
    var padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0, ctx.currentTime);
    padGain.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 2.2);
    var filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    padGain.connect(filter);
    filter.connect(master);
    var oscs = chord.map(function (freq, i) {
      var osc = ctx.createOscillator();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq / 2;
      osc.detune.value = (i - 1) * 4;
      var lfo = ctx.createOscillator();
      lfo.frequency.value = 0.07 + i * 0.03;
      var lfoGain = ctx.createGain();
      lfoGain.gain.value = 3.2;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.detune);
      osc.connect(padGain);
      osc.start();
      lfo.start();
      return { osc: osc, lfo: lfo };
    });
    padNodes = { gain: padGain, oscs: oscs };
  }

  function stopPad() {
    if (!padNodes || !ctx) return;
    var nodes = padNodes;
    padNodes = null;
    nodes.gain.gain.cancelScheduledValues(ctx.currentTime);
    nodes.gain.gain.setValueAtTime(nodes.gain.gain.value, ctx.currentTime);
    nodes.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
    window.setTimeout(function () {
      nodes.oscs.forEach(function (pair) {
        try { pair.osc.stop(); pair.lfo.stop(); } catch (err) { /* already stopped */ }
      });
    }, 750);
  }

  window.DoublelightAudio = {
    unlock: function () { ensureContext(); },
    setScene: function (index) { if (!muted) startPad(index); },
    isMuted: function () { return muted; },
    toggleMute: function () {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.9;
      if (muted) stopPad();
      return muted;
    },
    find: function (streak) {
      if (!ensureContext() || muted) return;
      var now = ctx.currentTime;
      var step = PENTA[Math.min(streak, PENTA.length - 1)];
      tone(step, now, 0.5, 'sine', 0.20);
      tone(step * 2, now + 0.02, 0.34, 'sine', 0.07);
      tone(step * 1.5, now + 0.09, 0.42, 'triangle', 0.10);
      noiseBurst(now, 0.16, 0.05, 5200);
    },
    miss: function () {
      if (!ensureContext() || muted) return;
      var now = ctx.currentTime;
      tone(150, now, 0.28, 'sine', 0.20, 82);
      noiseBurst(now, 0.12, 0.06, 420);
    },
    hint: function (tier) {
      if (!ensureContext() || muted) return;
      var now = ctx.currentTime;
      for (var i = 0; i < 3 + tier; i++) {
        tone(PENTA[i + 2], now + i * 0.07, 0.4, 'sine', 0.08);
      }
    },
    click: function () {
      if (!ensureContext() || muted) return;
      tone(880, ctx.currentTime, 0.09, 'triangle', 0.06);
    },
    win: function () {
      if (!ensureContext() || muted) return;
      var now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach(function (freq, i) {
        tone(freq, now + i * 0.11, 0.65, 'triangle', 0.16);
        tone(freq / 2, now + i * 0.11, 0.65, 'sine', 0.08);
      });
      noiseBurst(now + 0.44, 0.5, 0.05, 6400);
    },
    lose: function () {
      if (!ensureContext() || muted) return;
      var now = ctx.currentTime;
      [392.0, 329.63, 261.63].forEach(function (freq, i) {
        tone(freq, now + i * 0.2, 0.55, 'triangle', 0.13);
      });
    }
  };
})();
