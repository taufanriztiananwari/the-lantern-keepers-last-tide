
(function (root) {
  "use strict"; var LPC = root.LPC = root.LPC || {};
  var ctx = null, master = null, muted = false, ambienceOn = false;
  var seaGain = null, windGain = null, fireGain = null, sceneName = "cottage", stepAlt = false;
  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return true; }
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.55;
      master.connect(ctx.destination); startAmbience(); startMusic();
      return true; } catch (e) { ctx = null; return false; }
  }
  function tone(freq, dur, type, vol, when, slideTo) {
    if (!ctx) return;
    var t0 = ctx.currentTime + (when || 0); var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol || 0.18, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise(dur, vol, filterFreq, when) {
    if (!ctx) return;
    var t0 = ctx.currentTime + (when || 0); var len = Math.max(1, (ctx.sampleRate * dur) | 0);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource(); src.buffer = buf;
    var f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = filterFreq || 900;
    var g = ctx.createGain(); g.gain.value = vol || 0.12;
    src.connect(f); f.connect(g); g.connect(master); src.start(t0);
  }
  function noiseLoop(filterType, freq, q) {
    var len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0), last = 0;
    for (var i = 0; i < len; i++) { var w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; d[i] = last * 3.2; }
    var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    var f = ctx.createBiquadFilter(); f.type = filterType; f.frequency.value = freq; f.Q.value = q || 0.6;
    var g = ctx.createGain(); g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(master); src.start();
    return g; }
  function startAmbience() {
    if (ambienceOn || !ctx) return; ambienceOn = true;
    seaGain = noiseLoop("lowpass", 420); windGain = noiseLoop("bandpass", 900, 0.45);
    fireGain = noiseLoop("lowpass", 1500); var lfo = ctx.createOscillator(), lfoG = ctx.createGain();
    lfo.frequency.value = 0.09; lfoG.gain.value = 0.05;
    lfo.connect(lfoG); lfoG.connect(seaGain.gain); lfo.start();
    var gust = ctx.createOscillator(), gustG = ctx.createGain();
    gust.frequency.value = 0.055; gustG.gain.value = 0.035;
    gust.connect(gustG); gustG.connect(windGain.gain); gust.start();
    (function crackle() {
      if (!ctx) return;
      if (fireGain && fireGain.gain.value > 0.02 && Math.random() < 0.75)
        noise(0.035 + Math.random() * 0.05, 0.05 + Math.random() * 0.07, 2600);
      setTimeout(crackle, 240 + Math.random() * 700);
    })(); setScene(sceneName);
  }
  function setScene(name) {
    sceneName = name || sceneName; if (!ctx || !seaGain) return;
    var mix = { cottage: [0.07, 0.028, 0.13], cliff: [0.2, 0.13, 0.0], lamp: [0.1, 0.075, 0.012] };
    var m = mix[sceneName] || mix.cottage, t0 = ctx.currentTime;
    seaGain.gain.setTargetAtTime(m[0], t0, 0.9);
    windGain.gain.setTargetAtTime(m[1], t0, 0.9);
    fireGain.gain.setTargetAtTime(m[2], t0, 0.9);
  } var MELODY = [392, 494, 587, 494, 440, 587, 659, 587, 392, 494, 587, 784, 659, 587, 494, 440];
  function startMusic() {
    if (!ctx) return;
    var step = 0; (function playBar() {
      if (!ctx) return;
      for (var i = 0; i < 4; i++) {
        var n = MELODY[(step + i) % MELODY.length];
        tone(n, 1.5, "triangle", 0.045, i * 0.62);
        tone(n * 2, 0.9, "sine", 0.016, i * 0.62);
      } tone(MELODY[step % MELODY.length] / 2, 2.6, "sine", 0.05, 0);
      var rootNote = [196, 175, 147, 165][(step / 4) % 4];
      tone(rootNote, 2.7, "sine", 0.032, 0); tone(rootNote * 1.5, 2.7, "sine", 0.022, 0.04);
      tone(rootNote * 2, 2.7, "triangle", 0.014, 0.08);
      step += 4; setTimeout(playBar, 2480);
    })(); }
  function play(name) {
    if (!ensure()) return;
    switch (name) {
      case "click": tone(660, 0.08, "triangle", 0.10); break;
      case "page": noise(0.22, 0.07, 2400); break;
      case "pickup": tone(587, 0.14, "triangle", 0.16); tone(880, 0.22, "triangle", 0.16, 0.09); break;
      case "success": [523, 659, 784].forEach(function (f, i) { tone(f, 0.34, "triangle", 0.16, i * 0.11); }); break;
      case "unlock": tone(196, 0.16, "square", 0.08); noise(0.1, 0.1, 1200, 0.05); tone(392, 0.3, "triangle", 0.15, 0.14); break;
      case "pour": noise(0.8, 0.10, 700); tone(220, 0.8, "sine", 0.05, 0, 330); break;
      case "polish": noise(0.5, 0.05, 3200); tone(1175, 0.4, "sine", 0.05, 0.3); break;
      case "door": noise(0.35, 0.09, 500); tone(147, 0.4, "sine", 0.12, 0.05, 110); break;
      case "meow": tone(740, 0.34, "sawtooth", 0.045, 0, 520); tone(880, 0.2, "sine", 0.06, 0.02, 620); break;
      case "gull": tone(1250, 0.28, "sawtooth", 0.05, 0, 820); tone(1250, 0.22, "sawtooth", 0.04, 0.34, 900); break;
      case "bell": tone(392, 2.4, "sine", 0.22); tone(587, 1.8, "sine", 0.10); tone(784, 1.2, "sine", 0.06); break;
      case "echo": tone(523, 0.5, "sine", 0.08); tone(523, 0.5, "sine", 0.045, 0.42); tone(523, 0.6, "sine", 0.02, 0.84); break;
      case "step":
        stepAlt = !stepAlt; noise(0.07, 0.035, stepAlt ? 520 : 680);
        tone(stepAlt ? 118 : 132, 0.06, "sine", 0.02);
        break; case "fail": tone(233, 0.2, "triangle", 0.11); tone(196, 0.3, "triangle", 0.11, 0.13); break;
      case "use": noise(0.14, 0.07, 1100); tone(440, 0.16, "triangle", 0.09, 0.05); break;
      case "travel":
        noise(0.55, 0.09, 480); tone(262, 0.5, "sine", 0.07, 0.05, 392);
        tone(392, 0.55, "triangle", 0.06, 0.32);
        break; case "banner": tone(784, 0.22, "triangle", 0.1); tone(1047, 0.3, "triangle", 0.1, 0.1); break;
      case "match": noise(0.3, 0.12, 3400); tone(1568, 0.5, "sine", 0.045, 0.22); break;
      case "thunder":
        noise(1.9, 0.16, 240, 0.55); noise(1.2, 0.09, 420, 0.75);
        tone(58, 1.8, "sine", 0.12, 0.55, 42);
        break; case "win":
        [392, 523, 659, 784, 1047].forEach(function (f, i) { tone(f, 1.1, "triangle", 0.17, i * 0.17); });
        tone(196, 2.6, "sine", 0.14, 0.2); noise(1.4, 0.05, 900, 0.3);
        break; default: tone(520, 0.1, "triangle", 0.08);
    } }
  function toggleMute() {
    muted = !muted; if (master) master.gain.value = muted ? 0 : 0.55;
    return muted; }
  LPC.Audio = { ensure: ensure, play: play, toggleMute: toggleMute, setScene: setScene,
                isMuted: function () { return muted; } };
})(typeof window !== "undefined" ? window : globalThis);
