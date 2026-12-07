(function (root) {
  "use strict"; var LPC = root.LPC = root.LPC || {}; var particles = [], ripples = [], flyers = [];
  var banner = null, toast = null, shakeUntil = 0, shakeAmp = 0, now = 0;
  function rng(seed) {
    var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function ripple(x, y, color) {
    ripples.push({ x: x, y: y, born: now, color: color || "255,217,138" });
    if (ripples.length > 14) ripples.shift();
  }
  function burst(x, y, color, count, speed) {
    var r = rng((x * 131 + y * 17 + now * 1000) | 0); for (var i = 0; i < (count || 22); i++) {
      var a = r() * Math.PI * 2, v = (0.3 + r() * 0.9) * (speed || 130);
      particles.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 46,
        born: now, life: 0.55 + r() * 0.65, size: 1.6 + r() * 3.2,
        color: color || "#ffd98a", grav: 190 }); } if (particles.length > 420) particles.splice(0, particles.length - 420);
  }
  function confetti() {
    var cols = ["#ffd98a", "#8fd8a8", "#9fd4ef", "#f2a7bb", "#fff3d0"];
    for (var i = 0; i < 90; i++) {
      particles.push({ x: 180 + Math.random() * 920, y: 90 + Math.random() * 160,
        vx: (Math.random() - 0.5) * 90, vy: 24 + Math.random() * 70,
        born: now, life: 2.2 + Math.random() * 1.6, size: 2.4 + Math.random() * 3.4,
        color: cols[i % cols.length], grav: 26 }); } }
  function flyItem(icon, x, y, tx, ty) {
    flyers.push({ icon: icon, x: x, y: y, tx: tx, ty: ty, born: now, dur: 0.72 });
  }
  function showBanner(text) { banner = { text: text, born: now, dur: 2.6 }; }
  function showToast(text) { toast = { text: text, born: now, dur: 2.2 }; }
  function shake(amp) { shakeAmp = amp || 3; shakeUntil = now + 0.28; }
  function shakeOffset(t) {
    if (t >= shakeUntil) return { x: 0, y: 0 };
    var k = (shakeUntil - t) / 0.28; return { x: Math.sin(t * 91) * shakeAmp * k, y: Math.cos(t * 113) * shakeAmp * 0.7 * k };
  }
  function seedShot(x, y, bannerText) {
    ripple(x, y); burst(x, y, "#ffd98a", 26, 150); ripples.forEach(function (r) { r.born = now - 0.22; });
    particles.forEach(function (p) { p.born = now - 0.3; });
    if (banner) banner.born = now - 0.5;
  }
  function update(dt, t) {
    now = t; particles = particles.filter(function (p) { return t - p.born < p.life; });
    ripples = ripples.filter(function (r) { return t - r.born < 0.65; });
    flyers = flyers.filter(function (f) { return t - f.born < f.dur; });
    if (banner && t - banner.born > banner.dur) banner = null;
    if (toast && t - toast.born > toast.dur) toast = null;
  }
  function rain(ctx, t, x0, y0, w, h, count, alpha) {
    var r = rng(4242), gust = LPC.Art.windAt(t), slant = 0.16 + gust * 0.4;
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    ctx.strokeStyle = "rgba(190,220,245," + alpha + ")"; ctx.lineWidth = 1.6; ctx.lineCap = "round";
    ctx.beginPath(); for (var i = 0; i < count; i++) {
      var rx = x0 + r() * (w + 160) - 40 - gust * 26;
      var speed = (430 + r() * 260) * (0.8 + gust * 0.38), len = (13 + r() * 15) * (0.88 + gust * 0.28);
      var ry = y0 + ((r() * h + t * speed) % (h + 40)) - 20;
      ctx.moveTo(rx, ry); ctx.lineTo(rx - len * slant, ry + len);
    } ctx.stroke(); ctx.strokeStyle = "rgba(205,235,255," + (alpha + 0.14) + ")"; ctx.lineWidth = 1.4;
    for (var s = 0; s < 26; s++) {
      var sx = x0 + r() * w, ph = (t * 2.2 + r()) % 1; ctx.globalAlpha = (1 - ph) * 0.8;
      ctx.beginPath(); ctx.ellipse(sx, y0 + h - 6 - r() * 26, 3 + ph * 11, 1.4 + ph * 3, 0, 0, Math.PI * 2); ctx.stroke();
    } ctx.restore(); ctx.globalAlpha = 1; }
  function dust(ctx, t, x0, y0, w, h, count, warm) {
    var r = rng(777); for (var i = 0; i < count; i++) {
      var dx = x0 + ((r() * w + t * (6 + r() * 14) * (0.6 + LPC.Art.windAt(t) * 0.7)) % w);
      var dy = y0 + r() * h + Math.sin(t * 0.7 + i * 1.7) * 9;
      ctx.globalAlpha = 0.14 + 0.3 * (0.5 + 0.5 * Math.sin(t * 1.9 + i * 2.3));
      ctx.fillStyle = warm ? "#ffd98a" : "#cfe6f5"; ctx.beginPath(); ctx.arc(dx, dy, 1 + r() * 2.1, 0, Math.PI * 2); ctx.fill();
    } ctx.globalAlpha = 1; }
  function embers(ctx, t, x, y) {
    var r = rng(31337); for (var i = 0; i < 22; i++) {
      var ph = (t * (0.24 + r() * 0.3) + r()) % 1; var ex = x + (r() - 0.5) * 74 + Math.sin(t * 2.4 + i * 2.1) * 9 * ph;
      var ey = y - ph * (86 + r() * 60); ctx.globalAlpha = (1 - ph) * 0.9;
      ctx.fillStyle = i % 3 ? "#ffb35c" : "#ffe1a0";
      ctx.beginPath(); ctx.arc(ex, ey, 1.4 + (1 - ph) * 2.2, 0, Math.PI * 2); ctx.fill();
    } ctx.globalAlpha = 1; }
  function drawAmbient(ctx, state, t) {
    if (state.scene === "cliff") {
      rain(ctx, t, 0, 40, 1280, 580, 230, 0.36); rain(ctx, t + 3.7, 0, 40, 1280, 580, 90, 0.2);
    }
    else if (state.scene === "cottage") {
      rain(ctx, t, 130, 104, 214, 188, 34, 0.4); dust(ctx, t, 60, 90, 1160, 400, 42, true);
      embers(ctx, t, 1054, 462); } else {
      rain(ctx, t, 1036, 104, 196, 238, 30, 0.36); dust(ctx, t, 80, 70, 1120, 430, 54, state.flags.lampLit);
    } }
  function rr(ctx, x, y, w, h, rad) {
    ctx.beginPath(); ctx.moveTo(x + rad, y); ctx.arcTo(x + w, y, x + w, y + h, rad); ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad); ctx.arcTo(x, y, x + w, y, rad); ctx.closePath();
  }
  function draw(ctx, state, t) {
    now = t; drawAmbient(ctx, state, t); var i, p, age, k; for (i = 0; i < ripples.length; i++) {
      var rp = ripples[i]; k = (t - rp.born) / 0.65; if (k < 0 || k > 1) continue;
      ctx.save(); ctx.globalAlpha = (1 - k) * 0.9; ctx.strokeStyle = "rgba(" + rp.color + ",1)"; ctx.lineWidth = 3 - k * 1.8;
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y, 8 + k * 46, (8 + k * 46) * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore(); } for (i = 0; i < particles.length; i++) {
      p = particles[i]; age = t - p.born; if (age < 0 || age > p.life) continue;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - age / p.life);
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x + p.vx * age, p.y + p.vy * age + 0.5 * p.grav * age * age,
              p.size * (1 - age / p.life * 0.5), 0, Math.PI * 2);
      ctx.fill(); ctx.restore(); } for (i = 0; i < flyers.length; i++) {
      var f = flyers[i]; k = (t - f.born) / f.dur; if (k < 0 || k > 1) continue;
      var e = 1 - Math.pow(1 - k, 3); var fx = f.x + (f.tx - f.x) * e, fy = f.y + (f.ty - f.y) * e - Math.sin(k * Math.PI) * 90;
      ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * Math.sin(Math.min(1, k * 1.15) * Math.PI * 0.5);
      var glow = ctx.createRadialGradient(fx, fy, 2, fx, fy, 34);
      glow.addColorStop(0, "rgba(255,217,138,0.75)"); glow.addColorStop(1, "rgba(255,217,138,0)");
      ctx.fillStyle = glow; ctx.fillRect(fx - 34, fy - 34, 68, 68);
      if (LPC.Art) LPC.Art.drawItemIcon(ctx, f.icon, fx, fy, 40);
      ctx.restore(); } if (banner) {
      k = (t - banner.born) / banner.dur; var slide = Math.min(1, (t - banner.born) / 0.32);
      var bx = 18 - (1 - slide) * 26; ctx.save(); ctx.globalAlpha = k > 0.82 ? (1 - k) / 0.18 : 1;
      ctx.font = "bold 15px Georgia, serif"; var bw = ctx.measureText(banner.text).width + 48;
      rr(ctx, bx, 48, bw, 34, 10); ctx.fillStyle = "rgba(16,36,28,0.9)"; ctx.fill();
      ctx.strokeStyle = "rgba(217,164,65,0.9)"; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.fillStyle = "#d8f5e2"; ctx.textAlign = "left"; ctx.fillText("✓  " + banner.text, bx + 16, 70);
      ctx.restore(); } if (toast) {
      k = (t - toast.born) / toast.dur; ctx.save(); ctx.globalAlpha = k > 0.78 ? (1 - k) / 0.22 : 1;
      ctx.font = "bold 17px Georgia, serif"; var tw = ctx.measureText(toast.text).width + 44;
      rr(ctx, 640 - tw / 2, 574, tw, 36, 18); ctx.fillStyle = "rgba(46,34,14,0.94)"; ctx.fill();
      ctx.strokeStyle = "rgba(255,217,138,0.9)"; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.fillStyle = "#ffe9b0"; ctx.textAlign = "center"; ctx.fillText(toast.text, 640, 598); ctx.restore();
    } } LPC.FX = { ripple: ripple, burst: burst, confetti: confetti, flyItem: flyItem,
             showBanner: showBanner, showToast: showToast, shake: shake,
             shakeOffset: shakeOffset, seedShot: seedShot, update: update, draw: draw,
             rainTitle: function (ctx, t) { rain(ctx, t, 0, 0, 1280, 640, 140, 0.3); } };
})(typeof window !== "undefined" ? window : globalThis);
