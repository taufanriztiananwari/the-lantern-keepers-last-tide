(function (root) {
  "use strict"; var LPC = root.LPC = root.LPC || {};
  var W = 1280, H = 720; var INK = "#31465a", CREAM = "#e8ddc4", BRASSD = "#8a6524", WINE = "#7a2f35",
      BRASS = "#d9a441", PALE = "#ffd98a", WOOD = "#5d4028", RED = "#b03a30",
      DEEP = "#22384e", GLOWC = "#fff3d0", WHITE = "#ffffff";
  function grad(ctx, x0, y0, x1, y1, stops) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1); for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g; }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function circ(ctx, x, y, r, fill) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function ell(ctx, x, y, rx, ry, fill) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function poly(ctx, pts, fill) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function line(ctx, x1, y1, x2, y2, stroke, width) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = stroke; ctx.lineWidth = width || 2; ctx.lineCap = "round"; ctx.stroke();
  }
  function label(ctx, text, x, y, style, col) {
    ctx.fillStyle = col || CREAM; ctx.font = style + " Georgia, serif";
    ctx.textAlign = "center"; ctx.fillText(text, x, y); }
  function glow(ctx, x, y, r, inner, outer, rx, ry, rw, rh) {
    var g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, inner); g.addColorStop(1, outer);
    ctx.fillStyle = g; ctx.fillRect(rx, ry, rw, rh); }
  function rng(seed) {
    var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }
  function stars(ctx, seed, count, maxY, t) {
    var r = rng(seed); for (var i = 0; i < count; i++) {
      var x = r() * W, y = r() * maxY, rad = 0.7 + r() * 1.7, ph = r() * 6.28;
      ctx.globalAlpha = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin((t || 0) * 2.2 + ph));
      circ(ctx, x, y, rad, "#eaf4ff"); if (rad > 2.05) {
        ctx.globalAlpha *= 0.55; line(ctx, x - 6, y, x + 6, y, "#eaf4ff", 1.2);
        line(ctx, x, y - 6, x, y + 6, "#eaf4ff", 1.2); } } ctx.globalAlpha = 1; }
  function moon(ctx, x, y, r) {
    glow(ctx, x, y, r * 3.4, "rgba(240,230,190,0.5)", "rgba(240,230,190,0)", x - r * 3.4, y - r * 3.4, r * 6.8, r * 6.8);
    circ(ctx, x, y, r, "#f3e9c8"); circ(ctx, x - r * 0.32, y - r * 0.18, r * 0.16, "#e2d3a8");
    circ(ctx, x + r * 0.28, y + r * 0.34, r * 0.12, "#e2d3a8"); circ(ctx, x + r * 0.42, y - r * 0.4, r * 0.09, "#e8daB4");
  }
  function sea(ctx, y, h, t, deep) {
    ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, deep || "#1a5278"], [0.55, "#123d63"], [1, "#081f38"]]);
    ctx.fillRect(0, y, W, h); var gust = windAt(t); for (var row = 0; row < 7; row++) {
      var yy = y + 8 + row * (h / 6.4), amp = 3 + row * 1.15, sp = t * (1.25 + row * 0.16);
      ctx.beginPath(); ctx.moveTo(-20, yy + amp); for (var x = -20; x <= W + 40; x += 42) {
        var yo = Math.sin(x * 0.016 + sp + row * 1.9) * amp +
                 Math.sin(x * 0.043 - sp * 1.7 + row) * amp * 0.38;
        ctx.quadraticCurveTo(x + 21, yy + yo - amp * 0.9, x + 42, yy + yo);
      } ctx.lineTo(W + 20, y + h + 4); ctx.lineTo(-20, y + h + 4); ctx.closePath();
      ctx.fillStyle = row % 2 ? "rgba(24,82,120,0.34)" : "rgba(10,42,72,0.36)"; ctx.fill();
      ctx.strokeStyle = "rgba(205,238,252," + (0.09 + row * 0.05) + ")";
      ctx.lineWidth = 1.2 + row * 0.18; ctx.stroke(); } var fr = rng(2024);
    for (var fi = 0; fi < 50; fi++) {
      var fx = fr() * W, frow = fr(), fy = y + 8 + frow * (h - 14);
      var drift = Math.sin(t * 0.9 + fi * 1.7) * (8 + gust * 10);
      ctx.globalAlpha = 0.07 + frow * 0.3; ctx.strokeStyle = "#eaf7ff"; ctx.lineWidth = 1.6 + frow * 1.6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(fx + drift, fy + Math.sin(fx * 0.02 + t * 1.7) * 3,
              7 + frow * 18, Math.PI * 1.08, Math.PI * 1.82); ctx.stroke();
    } ctx.globalAlpha = 1; }
  function ship(ctx, x, y, s, t) {
    var bob = Math.sin(t * 1.25) * 3.4 * s, roll = Math.sin(t * 0.92 + 0.6) * 0.045;
    var gust = windAt(t); ctx.save(); ctx.translate(x, y + bob); ctx.rotate(roll); ctx.scale(s, s);
    ctx.strokeStyle = "rgba(220,242,252,0.5)"; ctx.lineCap = "round";
    for (var wk = 0; wk < 3; wk++) {
      ctx.globalAlpha = 0.34 - wk * 0.09; ctx.lineWidth = 3 - wk * 0.6;
      ctx.beginPath(); ctx.arc(-42 - wk * 25, 34 + wk * 5, 30 + wk * 17, 0.15, Math.PI * 0.72); ctx.stroke();
    } ctx.globalAlpha = 1; ctx.beginPath(); ctx.moveTo(-92, -8); ctx.quadraticCurveTo(-96, 16, -66, 28);
    ctx.quadraticCurveTo(-18, 40, 42, 32); ctx.quadraticCurveTo(82, 24, 96, -14);
    ctx.quadraticCurveTo(58, -2, 4, -3); ctx.quadraticCurveTo(-52, -4, -92, -8);
    ctx.closePath(); ctx.fillStyle = grad(ctx, 0, -14, 0, 38, [[0, INK], [0.45, "#20303f"], [1, "#101c28"]]); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-92, -8); ctx.quadraticCurveTo(0, 4, 96, -14);
    ctx.strokeStyle = "#a84334"; ctx.lineWidth = 7; ctx.stroke(); ctx.beginPath(); ctx.moveTo(-78, 14); ctx.quadraticCurveTo(0, 27, 78, 8);
    ctx.strokeStyle = "rgba(240,220,180,0.35)"; ctx.lineWidth = 3; ctx.stroke();
    rr(ctx, -54, -38, 76, 34, 10); ctx.fillStyle = grad(ctx, -54, -38, 22, -4, [[0, "#f0e4c8"], [1, "#c9b48c"]]); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-60, -36); ctx.quadraticCurveTo(-16, -50, 30, -36);
    ctx.quadraticCurveTo(-16, -29, -60, -36); ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
    ctx.strokeStyle = "#141f29"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(34, -2); ctx.quadraticCurveTo(31, -52, 36, -98); ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = "rgba(20,31,41,0.72)";
    ctx.beginPath(); ctx.moveTo(36, -96); ctx.quadraticCurveTo(66, -52, 88, -12); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(36, -96); ctx.quadraticCurveTo(-22, -68, -76, -28); ctx.stroke();
    var billow = 16 + gust * 15 + Math.sin(t * 2.1) * 3; ctx.beginPath(); ctx.moveTo(40, -94); ctx.quadraticCurveTo(40 + billow, -68, 76, -40);
    ctx.quadraticCurveTo(56, -47, 40, -40); ctx.closePath();
    ctx.fillStyle = grad(ctx, 40, -94, 78, -40, [[0, "#f6ecd4"], [1, "#d8c49c"]]); ctx.fill();
    ctx.strokeStyle = "rgba(120,96,58,0.45)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(42, -78); ctx.quadraticCurveTo(58 + billow * 0.4, -64, 68, -46); ctx.stroke();
    for (var i = 0; i < 5; i++) {
      var lx = -44 + i * 17, flick = 0.72 + 0.28 * Math.sin(t * 7 + i * 2.1);
      ctx.globalAlpha = flick; circ(ctx, lx, -19, 5.2, PALE); ctx.globalAlpha = 1;
      circ(ctx, lx, -19, 2, GLOWC); } glow(ctx, 36, -102, 30, "rgba(255,223,148,0.85)", "rgba(255,223,148,0)", 6, -132, 60, 60);
    circ(ctx, 36, -102, 5, "#ffdf94"); ctx.restore(); }
  function rock(ctx, x, y, w, h, tone) {
    var seed = (x * 7 + y * 13 + w) | 0; blob(ctx, x + w / 2, y - h * 0.42, w * 0.54, h * 0.58, seed, tone || "#3d4c5c", 0.34);
    blob(ctx, x + w * 0.38, y - h * 0.62, w * 0.3, h * 0.34, seed + 5, "rgba(255,255,255,0.13)", 0.3);
    blob(ctx, x + w * 0.72, y - h * 0.3, w * 0.3, h * 0.36, seed + 9, "rgba(0,0,0,0.20)", 0.3);
    ctx.strokeStyle = "rgba(215,238,250,0.4)"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x + w * 0.16, y - h * 0.72);
    ctx.quadraticCurveTo(x + w * 0.42, y - h * 1.02, x + w * 0.7, y - h * 0.8); ctx.stroke();
    ctx.strokeStyle = "rgba(8,16,24,0.4)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + w * 0.48, y - h * 0.86);
    ctx.quadraticCurveTo(x + w * 0.4, y - h * 0.45, x + w * 0.56, y - h * 0.08); ctx.stroke();
    var mr = rng(seed + 21); for (var i = 0; i < 7; i++)
      ell(ctx, x + mr() * w, y - mr() * h * 0.55, 5 + mr() * 11, 2.5 + mr() * 3, "rgba(84,140,104,0.5)");
  }
  function grassTuft(ctx, x, y, s, sway) {
    var r = rng((x * 13 + y * 7) | 0); ctx.lineCap = "round"; for (var i = 0; i < 8; i++) {
      var lean = (i - 3.5) * 4.4 * s + sway * (0.55 + r() * 0.8);
      var hgt = (19 + r() * 17) * s; ctx.strokeStyle = i % 3 ? "#2e6b57" : "#478a68";
      ctx.lineWidth = 2 + r() * 1.7; ctx.beginPath(); ctx.moveTo(x + (r() - 0.5) * 9 * s, y);
      ctx.bezierCurveTo(x + lean * 0.12, y - hgt * 0.45,
                        x + lean * 0.72, y - hgt * 0.78,
                        x + lean, y - hgt); ctx.stroke();
      if (i % 3 === 0) ell(ctx, x + lean, y - hgt, 2.4 * s, 4.6 * s, "rgba(216,196,140,0.75)");
    } }
  function windAt(t) {
    var g = 0.72 + 0.34 * Math.sin(t * 0.83) + 0.22 * Math.sin(t * 2.17 + 1.3) +
            0.12 * Math.sin(t * 5.1 + 0.4); return Math.max(0.18, Math.min(1.3, g));
  }
  function blobPath(ctx, cx, cy, rx, ry, seed, wob) {
    var r = rng(seed), pts = [], n = 9, i, a, k; for (i = 0; i < n; i++) {
      a = i / n * Math.PI * 2; k = 1 + (r() - 0.5) * (wob || 0.24);
      pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    } ctx.beginPath(); ctx.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (i = 0; i < n; i++) {
      var q = pts[i], nx = pts[(i + 1) % n]; ctx.quadraticCurveTo(q[0], q[1], (q[0] + nx[0]) / 2, (q[1] + nx[1]) / 2);
    } ctx.closePath(); }
  function blob(ctx, cx, cy, rx, ry, seed, fill, wob) {
    blobPath(ctx, cx, cy, rx, ry, seed, wob); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function limb(ctx, pts, w0, w1, col) {
    ctx.strokeStyle = col; ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (var i = 0; i < pts.length - 1; i++) {
      ctx.lineWidth = w0 + (w1 - w0) * (i / Math.max(1, pts.length - 2));
      ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); var mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); ctx.quadraticCurveTo(mx, my, pts[i + 1][0], pts[i + 1][1]); ctx.stroke();
    } }
  function chainPts(x, y, seg, len, base, curl, t, phase, gust) {
    var pts = [[x, y]], px = x, py = y; for (var i = 0; i < seg; i++) {
      var a = base + curl * i + Math.sin(t * 3.4 - i * 0.92 + phase) * (0.13 + gust * 0.13) +
              gust * 0.05 * i; px += Math.cos(a) * len; py += Math.sin(a) * len + i * 0.7;
      pts.push([px, py]); } return pts; }
  function grain(ctx, seed, count, x0, y0, w, h, dark) {
    var r = rng(seed); for (var i = 0; i < count; i++) {
      ctx.globalAlpha = 0.025 + r() * 0.055; ctx.fillStyle = r() > 0.5 ? (dark || "#000000") : WHITE;
      ctx.fillRect(x0 + r() * w, y0 + r() * h, 1 + r() * 3, 1 + r() * 2);
    } ctx.globalAlpha = 1; }
  function vignette(ctx, strength) {
    var g = ctx.createRadialGradient(640, 330, 330, 640, 360, 860);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(2,6,14," + (strength || 0.42) + ")");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  function woodGrain(ctx, seed, x0, y0, w, h, vertical) {
    var r = rng(seed); ctx.strokeStyle = "rgba(30,18,8,0.28)"; ctx.lineWidth = 1.4;
    for (var i = 0; i < 34; i++) {
      var off = r() * (vertical ? w : h), wob = 2 + r() * 5; ctx.beginPath(); if (vertical) { ctx.moveTo(x0 + off, y0);
        ctx.bezierCurveTo(x0 + off + wob, y0 + h * 0.33, x0 + off - wob, y0 + h * 0.66, x0 + off, y0 + h);
      } else { ctx.moveTo(x0, y0 + off); ctx.bezierCurveTo(x0 + w * 0.33, y0 + off + wob, x0 + w * 0.66, y0 + off - wob, x0 + w, y0 + off); }
      ctx.globalAlpha = 0.35 + r() * 0.5; ctx.stroke(); } ctx.globalAlpha = 1;
    for (var k = 0; k < 7; k++) {
      var kx = x0 + r() * w, ky = y0 + r() * h; ctx.strokeStyle = "rgba(30,18,8,0.5)"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(kx, ky, 5 + r() * 5, 3 + r() * 3, 0, 0, Math.PI * 2); ctx.stroke();
      circ(ctx, kx, ky, 1.8, "rgba(30,18,8,0.65)"); } }
  function stoneTexture(ctx, seed, x0, y0, w, h) {
    var r = rng(seed); for (var i = 0; i < 90; i++) {
      var sw = 8 + r() * 30; ctx.globalAlpha = 0.025 + r() * 0.055;
      ell(ctx, x0 + r() * w, y0 + r() * h, sw, sw * 0.32, r() > 0.45 ? WHITE : "#000000");
    } ctx.globalAlpha = 1; ctx.strokeStyle = "rgba(0,0,0,0.2)"; ctx.lineWidth = 1.4;
    for (var c = 0; c < 12; c++) {
      var cx = x0 + r() * w, cy = y0 + r() * h;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + (r() - 0.5) * 44, cy + 20 + r() * 24,
                           cx + (r() - 0.5) * 60, cy + 38 + r() * 30); ctx.stroke();
    } }
  function cloudBank(ctx, x, y, w, t, tone) {
    var drift = Math.sin(t * 0.07 + x * 0.01) * 22 + windAt(t) * 14;
    var col = tone || "rgba(18,42,68,0.88)", seed = (x + y) | 0; blob(ctx, x + drift, y, w * 0.52, 38, seed, col, 0.34);
    blob(ctx, x - w * 0.3 + drift, y + 14, w * 0.36, 29, seed + 3, col, 0.38);
    blob(ctx, x + w * 0.34 + drift, y + 12, w * 0.38, 31, seed + 7, col, 0.38);
    blob(ctx, x - w * 0.08 + drift, y - 22, w * 0.34, 30, seed + 11, col, 0.34);
    blob(ctx, x + w * 0.18 + drift, y + 18, w * 0.42, 17, seed + 15, "rgba(6,18,34,0.34)", 0.36);
    ctx.strokeStyle = "rgba(198,226,248,0.20)"; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - w * 0.38 + drift, y - 18);
    ctx.quadraticCurveTo(x + drift, y - 42, x + w * 0.4 + drift, y - 14); ctx.stroke();
  }
  function lightShaft(ctx, x, y, x2, y2, w, alpha) {
    var g = ctx.createLinearGradient(x, y, x2, y2); g.addColorStop(0, "rgba(255,222,160," + alpha + ")");
    g.addColorStop(1, "rgba(255,222,160,0)");
    ctx.fillStyle = g; poly(ctx, [[x - w, y], [x + w, y], [x2 + w * 2.1, y2], [x2 - w * 2.1, y2]], g);
  }
  function rays(ctx, x, y, a, len, sp, col) {
    for (var i = -1; i <= 1; i++) { var aa = a + i * sp, g = ctx.createLinearGradient(x, y, x + Math.cos(aa) * len, y + Math.sin(aa) * len);
      g.addColorStop(0, col); g.addColorStop(1, "rgba(255,222,160,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(aa - sp * 0.42) * len, y + Math.sin(aa - sp * 0.42) * len);
      ctx.lineTo(x + Math.cos(aa + sp * 0.42) * len, y + Math.sin(aa + sp * 0.42) * len); ctx.closePath(); ctx.fill(); } }
  function foregroundGrass(ctx, t, tone) {
    var col = tone || "rgba(6,22,20,0.92)", gust = windAt(t); ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 672);
    ctx.bezierCurveTo(220, 632, 430, 684, 680, 656); ctx.bezierCurveTo(930, 630, 1120, 682, 1280, 664);
    ctx.lineTo(1280, 720); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    var r = rng(606); ctx.strokeStyle = col; ctx.lineCap = "round";
    for (var i = 0; i < 120; i++) {
      var gx = r() * W, gy = 718 - r() * 36, gh = 28 + r() * 66;
      var bend = (gust * 26 + Math.sin(t * 2.1 + gx * 0.045) * 9) * (0.5 + r() * 0.8);
      ctx.lineWidth = 2.4 + r() * 2.8; ctx.beginPath(); ctx.moveTo(gx, gy);
      ctx.bezierCurveTo(gx + bend * 0.1, gy - gh * 0.42,
                        gx + bend * 0.68, gy - gh * 0.8,
                        gx + bend, gy - gh); ctx.stroke(); } rock(ctx, -36, 728, 205, 82, "rgba(8,20,28,0.95)");
    rock(ctx, 1124, 728, 205, 94, "rgba(8,20,28,0.95)"); }
  function foregroundInterior(ctx, warm) {
    var col = warm ? "rgba(16,9,4,0.6)" : "rgba(6,14,22,0.64)"; ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 552);
    ctx.bezierCurveTo(38, 590, 66, 648, 88, 720); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.beginPath(); ctx.moveTo(1280, 720); ctx.lineTo(1280, 540);
    ctx.bezierCurveTo(1242, 584, 1216, 646, 1194, 720); ctx.closePath(); ctx.fill();
    ell(ctx, 34, 726, 132, 46, col); ell(ctx, 1252, 726, 142, 50, col);
  }
  function brush(ctx, seed, x, y, w, h, n, cols, alpha) {
    var r = rng(seed); for (var i = 0; i < n; i++) {
      ctx.save(); ctx.translate(x + r() * w, y + r() * h); ctx.rotate((r() - 0.5) * 0.55);
      ctx.globalAlpha = alpha * (0.4 + r() * 0.6); ell(ctx, 0, 0, 14 + r() * 46, 3 + r() * 7, cols[(r() * cols.length) | 0]);
      ctx.restore(); } ctx.globalAlpha = 1; }
  function fog(ctx, y, h, alpha, t, seed) {
    var r = rng(seed || 17); for (var i = 0; i < 16; i++) {
      var fx = ((r() * 1500 + t * (7 + r() * 13) * (0.55 + windAt(t))) % 1500) - 110;
      var fy = y + r() * h; var g = ctx.createRadialGradient(fx, fy, 4, fx, fy, 120 + r() * 150);
      g.addColorStop(0, "rgba(196,222,238," + alpha + ")");
      g.addColorStop(1, "rgba(196,222,238,0)"); ctx.fillStyle = g; ctx.save(); ctx.translate(fx, fy); ctx.scale(1, 0.24);
      ctx.beginPath(); ctx.arc(0, 0, 150 + r() * 130, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    } }
  function flashAt(t) {
    var p = t % 9; if (p < 4.35 || p > 4.95) return 0;
    var k = (p - 4.35) / 0.6; return Math.max(0, Math.sin(k * Math.PI)) * (k > 0.45 && k < 0.62 ? 0.35 : 1);
  }
  function lightning(ctx, t, bx, by, len) {
    var f = flashAt(t); if (f <= 0.02) return 0; ctx.fillStyle = "rgba(205,228,255," + (0.30 * f) + ")";
    ctx.fillRect(0, 0, W, 620); var r = rng(777), x = bx, y = by;
    ctx.save(); ctx.shadowColor = "rgba(190,220,255,0.95)"; ctx.shadowBlur = 22 * f;
    ctx.strokeStyle = "rgba(240,248,255," + (0.55 + 0.45 * f) + ")";
    ctx.lineCap = "round"; for (var seg = 0; seg < 7; seg++) {
      var nx = x + (r() - 0.42) * 56, ny = y + len / 7;
      ctx.lineWidth = 5 - seg * 0.55; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
      if (seg === 2 || seg === 4) {
        ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(nx, ny); ctx.lineTo(nx + (seg === 2 ? -64 : 58), ny + len * 0.2); ctx.stroke();
      } x = nx; y = ny; } ctx.restore(); return f; }
  function contactShadow(ctx, x, y, rx, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.26); var g = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
    g.addColorStop(0, "rgba(2,6,10," + (alpha || 0.5) + ")"); g.addColorStop(0.65, "rgba(2,6,10," + (alpha || 0.5) * 0.45 + ")");
    g.addColorStop(1, "rgba(2,6,10,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
    ctx.restore(); }
  function grade(ctx, warm) {
    var top = ctx.createLinearGradient(0, 0, 0, 640); top.addColorStop(0, "rgba(6,34,54,0.30)");
    top.addColorStop(0.55, "rgba(10,44,66,0)"); top.addColorStop(1, warm ? "rgba(70,34,6,0.24)" : "rgba(4,20,38,0.30)");
    ctx.fillStyle = top; ctx.fillRect(0, 0, W, 640); var side = ctx.createLinearGradient(0, 0, W, 0);
    side.addColorStop(0, "rgba(2,10,20,0.44)"); side.addColorStop(0.2, "rgba(2,10,20,0)");
    side.addColorStop(0.8, "rgba(2,10,20,0)"); side.addColorStop(1, "rgba(2,10,20,0.44)");
    ctx.fillStyle = side; ctx.fillRect(0, 0, W, 640); grain(ctx, 999, 620, 0, 0, W, 640); }
  function drawForeground(ctx, state, t) {
    if (state.scene === "cliff") {
      fog(ctx, 500, 90, 0.10, t, 23); foregroundGrass(ctx, t, "rgba(3,13,16,0.96)");
    } else if (state.scene === "cottage") {
      foregroundInterior(ctx, true);
      brush(ctx, 91, 0, 560, W, 70, 26, ["#1d1206", "#2c1c0e"], 0.35);
    } else {
      ctx.fillStyle = "rgba(4,11,18,0.78)"; ctx.fillRect(0, 610, W, 8);
      for (var bal = 14; bal < W; bal += 66) ctx.fillRect(bal, 610, 8, 24);
      foregroundInterior(ctx, false);
    } grade(ctx, state.scene === "cottage"); vignette(ctx, 0.56); }
  /* Isometric 2.5D helpers: one projection shared by every scene. */
  function face(ctx, pts, fill, stroke) {
    poly(ctx, pts, fill); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath(); ctx.stroke(); } }
  function isoShadow(ctx, x, y, rx, a) {
    ctx.save(); ctx.translate(x + rx * 0.32, y + 6); ctx.scale(1, 0.3);
    var g = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
    g.addColorStop(0, "rgba(0,0,0," + (a || 0.42) + ")"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 6.29); ctx.fill(); ctx.restore(); }
  function isoBox(ctx, cx, cy, w, h, top, left, right) {
    var d = w * 0.5; isoShadow(ctx, cx, cy + d * 0.55, w * 1.05);
    face(ctx, [[cx - w, cy], [cx, cy + d], [cx, cy + d - h], [cx - w, cy - h]], left, "rgba(0,0,0,0.35)");
    face(ctx, [[cx, cy + d], [cx + w, cy], [cx + w, cy - h], [cx, cy + d - h]], right, "rgba(0,0,0,0.35)");
    face(ctx, [[cx, cy - d - h], [cx + w, cy - h], [cx, cy + d - h], [cx - w, cy - h]], top, "rgba(0,0,0,0.3)");
    line(ctx, cx - w, cy - h, cx, cy + d - h, "rgba(255,240,210,0.28)", 2); }
  function stoneWall(ctx, pts, seed, base, dark) {
    ctx.save(); poly(ctx, pts, base); ctx.clip();
    var r = rng(seed), minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, i;
    pts.forEach(function (p) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]);
      minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
    for (var y = minY - 10, row = 0; y < maxY + 30; y += 34, row++)
      for (var x = minX - 40 + (row % 2) * 34; x < maxX + 40; x += 72) {
        var jx = x + (r() - 0.5) * 8, jy = y + (r() - 0.5) * 5, w = 58 + r() * 16;
        rr(ctx, jx, jy, w, 27, 11);
        ctx.fillStyle = r() > 0.5 ? "rgba(255,235,200,0.10)" : "rgba(0,0,0,0.16)"; ctx.fill();
        ctx.strokeStyle = dark || "rgba(20,16,12,0.45)"; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = "rgba(255,240,210,0.13)"; ctx.beginPath();
        ctx.moveTo(jx + 8, jy + 5); ctx.lineTo(jx + w - 10, jy + 5); ctx.stroke(); }
    brush(ctx, seed + 3, minX, minY, maxX - minX, maxY - minY, 26,
      ["#000000", "#ffe9c4"], 0.16); ctx.restore();
    face(ctx, pts, null, "rgba(0,0,0,0.4)"); }
  function isoFloor(ctx, cx, cy, w, d, c1, c2, seed) {
    var pts = [[cx, cy - d], [cx + w, cy], [cx, cy + d], [cx - w, cy]];
    ctx.save(); poly(ctx, pts, c1); ctx.clip();
    for (var i = -12; i < 13; i++) {
      var x0 = cx + i * w / 12;
      if (i % 2 === 0) face(ctx, [[x0, cy - d], [x0 + w / 12, cy - d],
        [x0 + w / 12 - w, cy + d], [x0 - w, cy + d]], c2);
      line(ctx, x0, cy - d, x0 - w, cy + d, "rgba(30,18,8,0.42)", 2.2); }
    for (var j = -3; j < 4; j++)
      line(ctx, cx - w + Math.abs(j) * w / 4, cy + j * d / 4 - d / 4,
        cx + w - Math.abs(j) * w / 4, cy + j * d / 4 - d / 4, "rgba(30,18,8,0.18)", 2);
    woodGrain(ctx, seed, cx - w, cy - d, w * 2, d * 2, false);
    brush(ctx, seed + 8, cx - w, cy - d, w * 2, d * 2, 30, ["#2c1a0c", "#ffdfae"], 0.2);
    ctx.restore(); face(ctx, pts, null, "rgba(0,0,0,0.45)"); }
  function cyl(ctx, cx, cy, rx, h, body, top) {
    isoShadow(ctx, cx, cy + rx * 0.3, rx * 1.15);
    ctx.beginPath(); ctx.moveTo(cx - rx, cy - h); ctx.lineTo(cx - rx, cy);
    ctx.ellipse(cx, cy, rx, rx * 0.34, 0, Math.PI, 0, true);
    ctx.lineTo(cx + rx, cy - h); ctx.closePath();
    ctx.fillStyle = grad(ctx, cx - rx, 0, cx + rx, 0,
      [[0, body], [0.35, top], [0.72, body], [1, "rgba(0,0,0,0.55)"]]); ctx.fill();
    ell(ctx, cx, cy - h, rx, rx * 0.34, top);
    ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - h, rx, rx * 0.34, 0, 0, 6.29); ctx.stroke(); }
  function drawCottage(ctx, state, t) {
    var fl = flashAt(t);
    ctx.fillStyle = grad(ctx, 0, 0, 0, 640, [[0, "#10151d"], [1, "#241407"]]);
    ctx.fillRect(0, 0, W, 640);
    /* Cutaway room: two thick stone walls meeting at the back corner. */
    var back = [640, 302], left = [64, 472], right = [1216, 472], front = [640, 642];
    stoneWall(ctx, [[64, 232], [640, 62], back, left], 41, "#4a4038");
    stoneWall(ctx, [[640, 62], [1216, 232], right, back], 97, "#5a4632");
    face(ctx, [[64, 232], [640, 62], [640, 44], [64, 214]], "#6e5a44", "rgba(0,0,0,0.5)");
    face(ctx, [[640, 62], [1216, 232], [1216, 214], [640, 44]], "#7d6547", "rgba(0,0,0,0.5)");
    face(ctx, [[64, 214], [82, 222], [82, 480], [64, 472]], "#7a6750");
    face(ctx, [[1216, 214], [1198, 222], [1198, 480], [1216, 472]], "#8a7355");
    line(ctx, 640, 62, 640, 302, "rgba(0,0,0,0.55)", 5);
    isoFloor(ctx, 640, 472, 576, 170, "#6e4525", "rgba(255,190,110,0.13)", 123);
    face(ctx, [left, front, [640, 664], [64, 494]], "#3a2413");
    face(ctx, [front, right, [1216, 494], [640, 664]], "#4a2e17");
    /* Storm window set into the left wall, following its slope. */
    var win = [[168, 196], [386, 132], [386, 326], [168, 390]];
    face(ctx, [[156, 188], [398, 120], [398, 338], [156, 402]], "#2e2013", "rgba(0,0,0,0.6)");
    ctx.save(); poly(ctx, win, "#0d2c49"); ctx.clip();
    ctx.fillStyle = grad(ctx, 0, 120, 0, 400, [[0, fl > 0 ? "#9fc6e8" : "#173d63"], [1, "#0a243e"]]);
    ctx.fillRect(150, 110, 260, 300); stars(ctx, 31, 40, 260, t);
    lightning(ctx, t, 300, 128, 150); sea(ctx, 292, 120, t);
    ship(ctx, 282, 306, 0.42, t); fog(ctx, 250, 60, 0.16, t, 7); ctx.restore();
    line(ctx, 277, 164, 277, 358, "#2e2013", 9); line(ctx, 168, 293, 386, 229, "#2e2013", 9);
    face(ctx, win, null, "#4a341e");
    var dr = rng(515); for (var di = 0; di < 46; di++) {
      var dx = 180 + dr() * 194, dy = 150 + dr() * 220 - (dx - 180) * 0.29;
      circ(ctx, dx, dy, 1.6 + dr() * 2.2, "rgba(215,240,255,0.75)"); }
    rays(ctx, 300, 250, 0.62, 430, 0.34, "rgba(150,205,245,0.10)");
    glow(ctx, 277, 262, 190, "rgba(130,190,240,0.20)", "rgba(130,190,240,0)", 60, 60, 460, 420);
    /* Weathered poster on the left wall. */
    ctx.save(); ctx.translate(112, 300); ctx.transform(1, -0.29, 0, 1, 0, 0);
    rr(ctx, -38, -72, 76, 118, 4); ctx.fillStyle = "#cdbb96"; ctx.fill();
    ctx.fillStyle = "#274b66"; ctx.fillRect(-32, -44, 64, 62);
    poly(ctx, [[-8, 14], [8, 14], [4, -34], [-4, -34]], "#e8ddc4");
    poly(ctx, [[-6, -8], [6, -8], [5, 4], [-5, 4]], RED);
    label(ctx, "GULLSPIRE", 0, -54, "bold 12px", "#5a4630");
    label(ctx, "1897", 0, 38, "italic 13px", "#5a4630"); ctx.restore();
    /* Bookshelf volume, left foreground. */
    isoBox(ctx, 150, 512, 86, 128, "#5d4028", "#3c2817", "#4e341e");
    var br = rng(88); for (var bi = 0; bi < 14; bi++) {
      var bx = 92 + bi * 8.6, by = 512 - 108 + bi * 2.6;
      ctx.fillStyle = ["#7a2f35", "#274b66", "#2e6b57", "#a86f24"][bi % 4];
      ctx.fillRect(bx, by - 34 - br() * 8, 7, 36 + br() * 8); }
    line(ctx, 78, 478, 150, 514, "#2e2013", 7); line(ctx, 150, 514, 222, 478, "#2e2013", 7);
    /* Armchair with Pell, easel chart behind. */
    isoBox(ctx, 560, 452, 96, 16, "#8a6a44", "#5d4028", "#6e4e2e");
    line(ctx, 492, 452, 528, 330, "#4e341e", 9); line(ctx, 628, 452, 592, 330, "#4e341e", 9);
    line(ctx, 560, 452, 560, 356, "#4e341e", 8);
    ctx.save(); ctx.translate(560, 330); ctx.transform(1, 0.06, 0, 1, 0, 0);
    rr(ctx, -78, -66, 156, 108, 6); ctx.fillStyle = "#e3d3ac"; ctx.fill();
    ctx.strokeStyle = "#6e4e2e"; ctx.lineWidth = 7; ctx.stroke();
    label(ctx, "TIDES", 0, -48, "bold 24px", "rgba(90,70,48,0.85)");
    ctx.strokeStyle = "rgba(39,75,102,0.75)"; ctx.lineWidth = 3;
    for (var wi = 0; wi < 3; wi++) { ctx.beginPath(); ctx.moveTo(-72, -18 + wi * 24);
      ctx.bezierCurveTo(-30, -34 + wi * 24, 24, -2 + wi * 24, 72, -20 + wi * 24); ctx.stroke(); }
    circ(ctx, 34, -30, 8, "rgba(176,58,48,0.8)"); ctx.restore();
    isoBox(ctx, 392, 512, 104, 54, "#9a5a44", "#6e3a2c", "#7f4634");
    face(ctx, [[300, 512], [392, 558], [392, 420], [300, 374]], "#7f4634", "rgba(0,0,0,0.35)");
    face(ctx, [[392, 558], [484, 512], [484, 420], [392, 466]], "#8f5040", "rgba(0,0,0,0.35)");
    ell(ctx, 392, 452, 74, 30, "#a86a50");
    drawCat(ctx, 392, 462, t);
    /* Rug, chest and foreground table. */
    ell(ctx, 640, 552, 196, 58, "#274b66"); ell(ctx, 640, 552, 168, 47, "#7a2f35");
    ell(ctx, 640, 552, 132, 35, "#cdbb96"); ell(ctx, 640, 552, 92, 23, "#274b66");
    if (!state.taken.rug) { face(ctx, [[512, 570], [576, 546], [596, 566], [532, 588]], "#a84334");
      sparkle(ctx, 552, 556, 9); }
    isoBox(ctx, 858, 588, 104, 62, "#7d5a36", "#4e341e", "#5f4126");
    face(ctx, [[754, 588], [858, 640], [858, 578], [754, 526]], "rgba(0,0,0,0.14)");
    line(ctx, 754, 556, 858, 608, BRASSD, 6); line(ctx, 858, 608, 962, 556, BRASSD, 6);
    circ(ctx, 858, 588, 11, BRASS); circ(ctx, 858, 588, 5, "#3a2a12");
    isoBox(ctx, 268, 606, 96, 40, "#6e4e2e", "#42301c", "#513a22");
    ctx.save(); ctx.translate(252, 560); ctx.rotate(-0.12);
    rr(ctx, -52, -20, 104, 42, 4); ctx.fillStyle = "#e3d3ac"; ctx.fill();
    ctx.strokeStyle = "rgba(90,70,48,0.7)"; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-40, 8); ctx.bezierCurveTo(-8, -12, 18, 12, 42, -6); ctx.stroke();
    ctx.restore(); cyl(ctx, 330, 572, 15, 34, "#274b66", "#3d6a8a");
    /* Right wall: rag hook, shelf with oil can, pans and herbs. */
    line(ctx, 706, 318, 728, 306, "#2e2013", 6);
    if (!state.taken.rag) blob(ctx, 728, 356, 27, 44, 612, "#d8cfb8", 0.3);
    face(ctx, [[792, 262], [946, 216], [946, 232], [792, 278]], "#5d4028", "rgba(0,0,0,0.4)");
    if (!state.taken.oilcan) drawOilCan(ctx, 866, 238, 1.05, false);
    [812, 918].forEach(function (px, i) {
      line(ctx, px, 252 - i * 30, px, 286 - i * 30, "#2e2013", 4);
      circ(ctx, px, 306 - i * 30, 21, i ? "#8a8f96" : "#b87333");
      circ(ctx, px - 6, 298 - i * 30, 7, "rgba(255,240,210,0.5)"); });
    var hr = rng(77); for (var hi2 = 0; hi2 < 9; hi2++)
      ell(ctx, 748 + hr() * 22, 244 + hr() * 40, 5, 10, "rgba(62,120,84,0.85)");
    /* Stone fireplace volume with mantel, fire and matches. */
    isoBox(ctx, 1032, 522, 138, 218, "#6e5a44", "#4a3a2a", "#59452f");
    stoneWall(ctx, [[894, 522], [1032, 591], [1032, 373], [894, 304]], 61, "rgba(0,0,0,0)");
    stoneWall(ctx, [[1032, 591], [1170, 522], [1170, 304], [1032, 373]], 73, "rgba(0,0,0,0)");
    face(ctx, [[916, 332], [1032, 274], [1148, 332], [1032, 390]], "#7d5a36", "rgba(0,0,0,0.45)");
    face(ctx, [[916, 332], [1032, 390], [1032, 404], [916, 346]], "#5d4028");
    face(ctx, [[1032, 390], [1148, 332], [1148, 346], [1032, 404]], "#6e4e2e");
    ctx.beginPath(); ctx.moveTo(962, 522); ctx.lineTo(962, 438);
    ctx.quadraticCurveTo(1032, 392, 1102, 438); ctx.lineTo(1102, 522); ctx.closePath();
    ctx.fillStyle = "#160c06"; ctx.fill();
    glow(ctx, 1032, 478, 240, "rgba(255,170,70,0.55)", "rgba(255,170,70,0)", 760, 250, 500, 390);
    ell(ctx, 1032, 520, 74, 17, "#2a1608");
    line(ctx, 976, 514, 1064, 500, "#3a2413", 15); line(ctx, 1000, 500, 1088, 516, "#2c1a0c", 13);
    flame(ctx, 1032, 518, 92, "#e86a1e", t); flame(ctx, 1012, 518, 66, "#f5a623", t + 2);
    flame(ctx, 1052, 518, 58, "#ffd98a", t + 4);
    rays(ctx, 1032, 470, Math.PI - 0.35, 430, 0.4, "rgba(255,180,90,0.10)");
    ell(ctx, 952, 566, 130, 22, "rgba(255,170,80,0.20)");
    for (var si = 0; si < 4; si++) {
      var sx2 = 1032 + Math.sin(t * 0.9 + si * 1.8) * 22, sy2 = 372 - ((t * 26 + si * 44) % 150);
      ell(ctx, sx2, sy2, 15 + si * 5, 10 + si * 3, "rgba(200,205,215,0.13)"); }
    cyl(ctx, 958, 306, 15, 30, "#274b66", "#3d6a8a");
    glow(ctx, 1106, 292, 74, "rgba(255,205,120,0.7)", "rgba(255,205,120,0)", 1032, 218, 148, 148);
    rr(ctx, 1094, 266, 24, 34, 7); ctx.fillStyle = "#2b2b30"; ctx.fill();
    rr(ctx, 1099, 272, 14, 20, 5); ctx.fillStyle = "#ffdf94"; ctx.fill();
    if (!state.taken.matches) { rr(ctx, 986, 282, 42, 18, 4);
      ctx.fillStyle = "#a84334"; ctx.fill(); label(ctx, "✦", 1007, 296, "13px", PALE); }
    /* Door in the right wall, storm light at its crack. */
    face(ctx, [[1152, 268], [1216, 300], [1216, 472], [1152, 440]], "#2e4a3a", "rgba(0,0,0,0.55)");
    face(ctx, [[1164, 292], [1204, 312], [1204, 446], [1164, 426]], "#37594a");
    circ(ctx, 1184, 372, 13, "rgba(255,223,148,0.9)");
    line(ctx, 1154, 270, 1154, 438, "rgba(170,220,255,0.75)", 3);
    ctx.save(); ctx.translate(1184, 252); ctx.transform(1, 0.29, 0, 1, 0, 0);
    rr(ctx, -42, -17, 84, 34, 5); ctx.fillStyle = "#6e4e2e"; ctx.fill();
    label(ctx, "Cliff →", 0, 6, "bold 17px", "rgba(240,226,196,0.82)"); ctx.restore();
    grain(ctx, 424, 500, 0, 40, W, 600, true);
  }

  function flame(ctx, x, y, h, col, t) {
    var sway = Math.sin((t || 0) * 7.3 + x * 0.05) * h * 0.09; ctx.beginPath(); ctx.moveTo(x - h * 0.34, y);
    ctx.bezierCurveTo(x - h * 0.38, y - h * 0.42, x - h * 0.12 + sway, y - h * 0.72, x + sway, y - h);
    ctx.bezierCurveTo(x + h * 0.2 + sway * 0.6, y - h * 0.68, x + h * 0.38, y - h * 0.38, x + h * 0.32, y);
    ctx.quadraticCurveTo(x, y + h * 0.06, x - h * 0.34, y);
    ctx.closePath(); ctx.fillStyle = col; ctx.globalAlpha = 0.92; ctx.fill(); ctx.globalAlpha = 1;
  }
  function drawCat(ctx, x, y, t) {
    contactShadow(ctx, x + 2, y + 4, 64, 0.48); var breathe = Math.sin(t * 1.55) * 2.1; var look = Math.sin(t * 0.42) * 3.2;
    var tail = chainPts(x + 46, y - 12, 6, 15, Math.PI - 0.2, 0.34, t, 0.7, 0.55);
    ctx.beginPath(); ctx.moveTo(x - 46, y - 8); ctx.bezierCurveTo(x - 52, y - 38 - breathe, x - 22, y - 58 - breathe, x + 8, y - 56 - breathe);
    ctx.bezierCurveTo(x + 42, y - 54 - breathe, x + 60, y - 34, x + 54, y - 12);
    ctx.bezierCurveTo(x + 48, y + 2, x + 18, y + 3, x - 8, y + 1); ctx.bezierCurveTo(x - 32, y, x - 44, y - 1, x - 46, y - 8);
    ctx.closePath(); ctx.fillStyle = grad(ctx, x - 50, y - 60, x + 56, y, [[0, "#596372"], [0.55, "#454b58"], [1, "#30363f"]]);
    ctx.fill(); ctx.beginPath(); ctx.ellipse(x + 28, y - 24, 27, 23, -0.35, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.10)"; ctx.fill(); ctx.beginPath(); ctx.ellipse(x - 12, y - 13, 34, 15, -0.12, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(230,238,245,0.13)"; ctx.fill(); ctx.strokeStyle = "rgba(18,22,29,0.5)"; ctx.lineCap = "round";
    for (var st = 0; st < 5; st++) {
      ctx.lineWidth = 4.6 - st * 0.35; ctx.beginPath(); ctx.moveTo(x - 22 + st * 16, y - 52 - breathe + Math.abs(st - 2) * 2);
      ctx.quadraticCurveTo(x - 16 + st * 16, y - 36, x - 20 + st * 16, y - 22);
      ctx.stroke(); } ctx.strokeStyle = "rgba(255,214,150,0.55)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 38, y - 42 - breathe);
    ctx.bezierCurveTo(x - 8, y - 60 - breathe, x + 34, y - 56 - breathe, x + 52, y - 30);
    ctx.stroke();
    limb(ctx, tail, 13, 6, "#363c47"); limb(ctx, tail.slice(4), 8, 5, "rgba(224,232,240,0.8)");
    var k1 = Math.max(0, Math.sin(t * 2.7)) * 7, k2 = Math.max(0, Math.sin(t * 2.7 + Math.PI)) * 7;
    limb(ctx, [[x - 34, y - 24], [x - 40, y - 10 - k1 * 0.4], [x - 44, y - 2 - k1]], 13, 9, "#3a404b");
    limb(ctx, [[x - 18, y - 22], [x - 20, y - 9 - k2 * 0.4], [x - 24, y - 2 - k2]], 13, 9, "#454b58");
    ell(ctx, x - 46, y - 2 - k1, 13, 6, "#2f353f"); ell(ctx, x - 26, y - 2 - k2, 13, 6, "#363c47");
    ell(ctx, x + 30, y - 2, 19, 7, "#2f353f"); ctx.strokeStyle = "rgba(230,238,245,0.5)"; ctx.lineWidth = 1.8;
    line(ctx, x - 52, y - 4 - k1, x - 50, y - 1 - k1, "rgba(230,238,245,0.5)", 1.8);
    line(ctx, x - 32, y - 4 - k2, x - 30, y - 1 - k2, "rgba(230,238,245,0.5)", 1.8);
    var hx = x - 46 + look, hy = y - 50 - breathe * 0.6; var earTwitch = (t % 5.3) > 5.02 ? Math.sin(t * 44) * 4 : 0;
    ctx.beginPath(); ctx.moveTo(hx + 8, hy - 18); ctx.quadraticCurveTo(hx + 18, hy - 40, hx + 27, hy - 42);
    ctx.quadraticCurveTo(hx + 27, hy - 24, hx + 20, hy - 12); ctx.closePath();
    ctx.fillStyle = "#363c47"; ctx.fill(); ctx.beginPath();
    ctx.moveTo(hx - 20, hy - 14); ctx.quadraticCurveTo(hx - 24 + earTwitch, hy - 40, hx - 12 + earTwitch, hy - 44);
    ctx.quadraticCurveTo(hx - 2, hy - 30, hx + 2, hy - 16); ctx.closePath();
    ctx.fillStyle = "#454b58"; ctx.fill(); ctx.beginPath();
    ctx.moveTo(hx - 16, hy - 18); ctx.quadraticCurveTo(hx - 17 + earTwitch, hy - 34, hx - 11 + earTwitch, hy - 36);
    ctx.quadraticCurveTo(hx - 6, hy - 26, hx - 4, hy - 17); ctx.closePath();
    ctx.fillStyle = "#c98a94"; ctx.fill(); blob(ctx, hx, hy, 29, 26, 5150, grad(ctx, hx - 28, hy - 26, hx + 28, hy + 24,
         [[0, "#5d6675"], [0.6, "#454b58"], [1, "#333a44"]]), 0.13);
    ell(ctx, hx - 8, hy + 10, 17, 11, "rgba(238,242,246,0.20)"); var blink = ((t + 1.3) % 4.6) > 4.34; if (blink) {
      ctx.strokeStyle = "#14181f"; ctx.lineWidth = 3; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(hx - 19, hy - 3); ctx.quadraticCurveTo(hx - 12, hy, hx - 5, hy - 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx + 3, hy - 3); ctx.quadraticCurveTo(hx + 10, hy, hx + 17, hy - 3); ctx.stroke();
    } else {
      ell(ctx, hx - 12, hy - 4, 6.4, 7.4, "#a8d8a8"); ell(ctx, hx + 10, hy - 4, 6.4, 7.4, "#a8d8a8");
      ell(ctx, hx - 12 + look * 0.35, hy - 4, 2.1, 5.4, "#14181f");
      ell(ctx, hx + 10 + look * 0.35, hy - 4, 2.1, 5.4, "#14181f");
      circ(ctx, hx - 14, hy - 7, 1.7, WHITE); circ(ctx, hx + 8, hy - 7, 1.7, WHITE);
    } ctx.beginPath(); ctx.moveTo(hx - 5, hy + 7); ctx.quadraticCurveTo(hx, hy + 4, hx + 5, hy + 7);
    ctx.quadraticCurveTo(hx, hy + 12, hx - 5, hy + 7); ctx.closePath();
    ctx.fillStyle = "#c98a94"; ctx.fill(); ctx.strokeStyle = "rgba(20,24,31,0.65)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(hx, hy + 11); ctx.quadraticCurveTo(hx - 4, hy + 16, hx - 9, hy + 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx, hy + 11); ctx.quadraticCurveTo(hx + 4, hy + 16, hx + 9, hy + 14); ctx.stroke();
    ctx.strokeStyle = "rgba(245,245,245,0.78)"; ctx.lineWidth = 1.7; ctx.lineCap = "round";
    for (var wh = 0; wh < 3; wh++) {
      var wy = hy + 4 + wh * 5, droop = Math.sin(t * 1.8 + wh) * 1.6;
      ctx.beginPath(); ctx.moveTo(hx - 18, wy); ctx.quadraticCurveTo(hx - 34, wy - 3 + droop, hx - 48, wy - 6 + wh * 4 + droop); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx + 16, wy); ctx.quadraticCurveTo(hx + 30, wy - 3 - droop, hx + 42, wy - 5 + wh * 4 - droop); ctx.stroke();
    } circ(ctx, hx + 4, hy + 25, 6.4, BRASS); circ(ctx, hx + 2, hy + 23, 2, "#ffe9b0");
  }
  function drawOilCan(ctx, x, y, s, full) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-20, 0); ctx.bezierCurveTo(-24, -18, -20, -38, -13, -45);
    ctx.quadraticCurveTo(0, -50, 14, -45); ctx.bezierCurveTo(21, -36, 24, -16, 20, 0);
    ctx.quadraticCurveTo(0, 4, -20, 0); ctx.closePath(); ctx.fillStyle = full ? "#c98f2e" : "#a87c34"; ctx.fill();
    ctx.beginPath(); ctx.ellipse(-9, -23, 7, 19, 0.12, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,0.20)"; ctx.fill(); ctx.strokeStyle = BRASSD; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(12, -40); ctx.quadraticCurveTo(26, -52, 34, -64); ctx.stroke();
    circ(ctx, 36, -66, 5, "#6e5018"); ctx.strokeStyle = "#6e5018"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-20, -30, 13, Math.PI * 0.4, Math.PI * 1.5); ctx.stroke();
    rr(ctx, -14, -34, 26, 20, 3); ctx.fillStyle = full ? PALE : CREAM; ctx.fill();
    label(ctx, "OIL", -1, -20, "bold 11px", WOOD); ctx.restore(); }
  function drawCliff(ctx, state, t) {
    var fl = flashAt(t), gust = windAt(t);
    ctx.fillStyle = grad(ctx, 0, 0, 0, 640, [[0, fl > 0 ? "#2a4a72" : "#081a33"],
      [0.45, "#123a5e"], [1, "#0a243e"]]);
    ctx.fillRect(0, 0, W, 640); stars(ctx, 47, 150, 250, t); moon(ctx, 1062, 112, 38);
    cloudBank(ctx, 330, 92, 560, t, "rgba(12,30,52,0.94)");
    cloudBank(ctx, 900, 138, 520, t + 6, "rgba(16,40,66,0.88)");
    lightning(ctx, t, 560, 36, 250);
    if (fl > 0) { ctx.fillStyle = "rgba(205,232,255," + fl * 0.34 + ")"; ctx.fillRect(0, 0, W, 640); }
    poly(ctx, [[0, 330], [210, 262], [430, 330], [430, 430], [0, 430]], "rgba(52,88,116,0.5)");
    poly(ctx, [[850, 330], [1080, 258], [1280, 326], [1280, 430], [850, 430]], "rgba(52,88,116,0.45)");
    sea(ctx, 318, 190, t); ship(ctx, 650, 336, 0.55, t); fog(ctx, 318, 90, 0.15, t, 19);
    /* Isometric cliff platform with thick rock faces. */
    var back = [640, 336], left = [36, 492], right = [1244, 492], front = [640, 648];
    face(ctx, [left, front, [640, 700], [36, 544]], "#2c3436");
    face(ctx, [front, right, [1244, 544], [640, 700]], "#38403c");
    stoneWall(ctx, [left, front, [640, 700], [36, 544]], 211, "rgba(0,0,0,0)");
    stoneWall(ctx, [front, right, [1244, 544], [640, 700]], 223, "rgba(0,0,0,0)");
    isoFloor(ctx, 640, 492, 604, 156, "#2e5a4a", "rgba(255,230,180,0.08)", 307);
    face(ctx, [[210, 520], [640, 408], [1070, 520], [900, 566], [640, 492], [380, 566]],
      "rgba(190,160,110,0.34)");
    brush(ctx, 515, 60, 350, 1160, 290, 60, ["#1d4238", "#478a68", "#d8c48c"], 0.35);
    var pr = rng(99); for (var pi = 0; pi < 46; pi++) {
      var px = 90 + pr() * 1100, py = 430 + pr() * 170;
      if (Math.abs(px - 640) / 604 + Math.abs(py - 492) / 302 < 0.96)
        ell(ctx, px, py, 8 + pr() * 22, 3 + pr() * 5, "rgba(210,235,240,0.16)"); }
    /* Cottage volume, left. */
    isoBox(ctx, 196, 486, 128, 168, "#8a7355", "#5a4632", "#6e563c");
    stoneWall(ctx, [[68, 486], [196, 550], [196, 382], [68, 318]], 131, "rgba(0,0,0,0)");
    stoneWall(ctx, [[196, 550], [324, 486], [324, 318], [196, 382]], 139, "rgba(0,0,0,0)");
    face(ctx, [[52, 330], [196, 258], [196, 330], [52, 402]], "#7a2f35", "rgba(0,0,0,0.4)");
    face(ctx, [[196, 258], [340, 330], [340, 402], [196, 330]], "#8f3a3a", "rgba(0,0,0,0.4)");
    line(ctx, 196, 258, 196, 382, "rgba(255,220,180,0.35)", 4);
    face(ctx, [[118, 512], [196, 551], [196, 430], [118, 391]], "#2e4a3a", "rgba(0,0,0,0.5)");
    circ(ctx, 168, 478, 12, "rgba(255,223,148,0.92)");
    glow(ctx, 262, 402, 92, "rgba(255,196,110,0.65)", "rgba(255,196,110,0)", 170, 310, 184, 184);
    face(ctx, [[232, 424], [300, 390], [300, 330], [232, 364]], "#ffdf94", "rgba(0,0,0,0.5)");
    line(ctx, 266, 407, 266, 347, "#5d4028", 6);
    cyl(ctx, 128, 330, 20, 64, "#6e5a44", "#8a7355");
    for (var si = 0; si < 3; si++)
      ell(ctx, 128 + gust * 34 + si * 16, 252 - si * 30 - (t * 12 % 24), 18 + si * 7, 11 + si * 4,
        "rgba(205,215,225,0.16)");
    /* Gull post and driftwood. */
    isoShadow(ctx, 272, 548, 44); line(ctx, 272, 548, 272, 428, "#4e341e", 13);
    face(ctx, [[238, 432], [306, 432], [292, 448], [252, 448]], "#6e4e2e");
    drawGull(ctx, 272, 428, t);
    if (!state.taken.driftwood) {
      ctx.save(); ctx.translate(408, 540); ctx.rotate(-0.1);
      limb(ctx, [[-82, 8], [-24, -8], [46, -2], [88, -18]], 17, 9, "#8a7355");
      limb(ctx, [[-6, -4], [26, -34]], 10, 5, "#7a6547"); ctx.restore(); }
    /* Tide pool depression with rocks and the wedged crank. */
    ell(ctx, 640, 532, 158, 52, "#1c3d4a"); ell(ctx, 640, 526, 142, 45, "#2a6a84");
    ell(ctx, 606, 516, 62, 15, "rgba(190,235,250,0.35)");
    for (var ri = 0; ri < 4; ri++) {
      ctx.strokeStyle = "rgba(205,240,252," + (0.4 - ri * 0.08) + ")"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(640, 528, 34 + ri * 30 + Math.sin(t * 2 + ri) * 4,
        10 + ri * 8, 0, 0.2, 2.9); ctx.stroke(); }
    rock(ctx, 500, 548, 118, 74); rock(ctx, 676, 552, 126, 82); rock(ctx, 586, 566, 104, 58);
    if (!state.flags.crankFreed) {
      ctx.save(); ctx.translate(642, 500); ctx.rotate(0.5 + Math.sin(t * 2.4) * 0.03);
      line(ctx, 0, 0, 0, -42, BRASS, 9); line(ctx, 0, -42, 30, -42, BRASS, 9);
      circ(ctx, 34, -42, 8, WOOD); ctx.restore(); sparkle(ctx, 676, 452, 10); }
    /* Weathered signpost, barrel and fog bell. */
    isoShadow(ctx, 828, 552, 46); line(ctx, 828, 552, 824, 398, "#4e341e", 13);
    ctx.save(); ctx.translate(824, 414); ctx.rotate(-0.07 + gust * 0.03);
    face(ctx, [[-76, -22], [82, -34], [96, -8], [-62, 4]], "#6e4e2e", "rgba(0,0,0,0.45)");
    woodGrain(ctx, 55, -70, -30, 150, 34, false);
    label(ctx, "GULLSPIRE →", 6, -6, "bold 19px", "rgba(240,226,196,0.78)"); ctx.restore();
    ctx.save(); ctx.translate(826, 458); ctx.rotate(0.06 - gust * 0.02);
    face(ctx, [[-88, -12], [66, -24], [78, 2], [-74, 14]], "#5d4028", "rgba(0,0,0,0.45)");
    label(ctx, "← TIDE POOLS", -4, 4, "bold 17px", "rgba(240,226,196,0.72)"); ctx.restore();
    cyl(ctx, 940, 540, 56, 108, "#2a5a7a", "#3d7a9e");
    [500, 472].forEach(function (by) {
      ctx.strokeStyle = "rgba(20,30,40,0.65)"; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(940, by, 56, 19, 0, 0.15, Math.PI - 0.15); ctx.stroke(); });
    ctx.save(); ctx.translate(940, 498); ctx.rotate(-0.05);
    rr(ctx, -38, -24, 76, 44, 5); ctx.fillStyle = "rgba(227,211,172,0.9)"; ctx.fill();
    label(ctx, "LAMP", 0, -4, "bold 16px", "rgba(90,70,48,0.85)");
    label(ctx, "OIL", 0, 15, "bold 16px", "rgba(90,70,48,0.85)"); ctx.restore();
    isoShadow(ctx, 1050, 552, 42);
    line(ctx, 1018, 552, 1026, 438, "#4e341e", 11); line(ctx, 1084, 552, 1076, 438, "#4e341e", 11);
    line(ctx, 1012, 442, 1090, 442, "#5d4028", 11);
    var bellSwing = state.flags.bellRung ? Math.sin(t * 5.2) * 0.3 : Math.sin(t * 1.6) * 0.05;
    ctx.save(); ctx.translate(1051, 446); ctx.rotate(bellSwing);
    ctx.beginPath(); ctx.moveTo(-30, 62); ctx.quadraticCurveTo(-26, 8, 0, 0);
    ctx.quadraticCurveTo(26, 8, 30, 62); ctx.quadraticCurveTo(0, 72, -30, 62); ctx.closePath();
    ctx.fillStyle = grad(ctx, -30, 0, 30, 0, [[0, "#8a6524"], [0.45, "#e8bc5e"], [1, "#7a5518"]]);
    ctx.fill(); ell(ctx, 0, 64, 30, 8, "#5d4212"); ctx.restore();
    /* Lighthouse volume, right. */
    isoShadow(ctx, 1158, 552, 104);
    ctx.beginPath(); ctx.moveTo(1082, 552); ctx.bezierCurveTo(1092, 420, 1104, 300, 1114, 212);
    ctx.quadraticCurveTo(1158, 200, 1202, 212);
    ctx.bezierCurveTo(1212, 300, 1224, 420, 1234, 552);
    ctx.quadraticCurveTo(1158, 572, 1082, 552); ctx.closePath();
    ctx.fillStyle = grad(ctx, 1082, 0, 1234, 0, [[0, "#cbbfa4"], [0.42, "#f0e6ce"], [1, "#9a8a70"]]);
    ctx.fill(); ctx.save(); ctx.clip();
    [292, 412].forEach(function (sy) {
      ctx.beginPath(); ctx.moveTo(1076, sy); ctx.quadraticCurveTo(1158, sy + 22, 1240, sy);
      ctx.lineTo(1240, sy + 64); ctx.quadraticCurveTo(1158, sy + 86, 1076, sy + 64);
      ctx.closePath(); ctx.fillStyle = RED; ctx.fill(); });
    stoneTexture(ctx, 301, 1082, 210, 152, 342);
    ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.fillRect(1176, 200, 62, 360); ctx.restore();
    face(ctx, [[1118, 552], [1180, 562], [1180, 438], [1118, 428]], "#2e4a3a", "rgba(0,0,0,0.55)");
    circ(ctx, 1149, 496, 12, state.flags.doorUnlocked ? "#ffdf94" : "rgba(255,223,148,0.55)");
    ell(ctx, 1158, 206, 58, 17, INK);
    rr(ctx, 1118, 140, 80, 64, 9);
    ctx.fillStyle = state.flags.lampLit ? "#ffdf94" : "#274b66"; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    line(ctx, 1144, 140, 1144, 204, INK, 5); line(ctx, 1172, 140, 1172, 204, INK, 5);
    ctx.beginPath(); ctx.moveTo(1104, 144); ctx.quadraticCurveTo(1158, 92, 1212, 144);
    ctx.quadraticCurveTo(1158, 128, 1104, 144); ctx.closePath(); ctx.fillStyle = WINE; ctx.fill();
    if (state.flags.lampLit) {
      rays(ctx, 1158, 172, Math.PI + Math.sin(t * 0.55) * 0.3, 900, 0.16, "rgba(255,232,170,0.30)");
      glow(ctx, 1158, 172, 150, "rgba(255,232,170,0.8)", "rgba(255,232,170,0)", 1008, 22, 300, 300); }
    var gr = rng(202); for (var gi = 0; gi < 26; gi++) {
      var gx = 90 + gr() * 1100, gy = 452 + gr() * 150;
      if (Math.abs(gx - 640) / 604 + Math.abs(gy - 492) / 302 < 0.94)
        grassTuft(ctx, gx, gy, 0.8 + gr() * 0.7, gust * 16); }
    fog(ctx, 520, 80, 0.10, t, 31); grain(ctx, 733, 460, 0, 40, W, 600, true);
  }

  function drawGull(ctx, x, y, t) {
    var breathe = Math.sin(t * 2.1) * 1.4; var flap = (t % 6.5) > 5.9 ? Math.sin(t * 24) * 0.6 : Math.sin(t * 1.4) * 0.05;
    ctx.beginPath();
    ctx.moveTo(x - 34, y - 18); ctx.bezierCurveTo(x - 30, y - 42 - breathe, x + 4, y - 50 - breathe, x + 30, y - 38);
    ctx.bezierCurveTo(x + 42, y - 28, x + 30, y - 12, x + 4, y - 9);
    ctx.bezierCurveTo(x - 18, y - 7, x - 32, y - 10, x - 34, y - 18);
    ctx.closePath(); ctx.fillStyle = grad(ctx, x - 34, y - 50, x + 34, y - 8, [[0, "#f7fafb"], [1, "#c9d4da"]]); ctx.fill();
    ctx.beginPath();
    for (var tf = 0; tf < 3; tf++) {
      ctx.moveTo(x + 26, y - 30 + tf * 5); ctx.quadraticCurveTo(x + 48, y - 34 + tf * 8, x + 60, y - 26 + tf * 7);
      ctx.quadraticCurveTo(x + 44, y - 22 + tf * 6, x + 27, y - 22 + tf * 4);
    } ctx.fillStyle = "#b8c7cf"; ctx.fill(); ctx.save(); ctx.translate(x + 2, y - 40); ctx.rotate(-0.16 - flap);
    ctx.beginPath();
    ctx.moveTo(-6, 0); ctx.bezierCurveTo(14, -8, 36, -2, 48, 14);
    ctx.quadraticCurveTo(36, 13, 30, 20); ctx.quadraticCurveTo(22, 14, 14, 20);
    ctx.quadraticCurveTo(4, 15, -6, 12); ctx.closePath();
    ctx.fillStyle = "#c9d4da"; ctx.fill(); ctx.strokeStyle = "#93a7b2"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, 3); ctx.quadraticCurveTo(22, 4, 42, 14); ctx.stroke();
    ctx.restore(); ctx.save(); ctx.translate(x - 30, y - 44 + breathe * 0.4);
    ctx.rotate(Math.sin(t * 0.8) * 0.1 + (flap > 0.2 ? -0.12 : 0));
    blob(ctx, 0, 0, 17, 15, 991, "#f7fafb", 0.12);
    ctx.beginPath(); ctx.moveTo(-14, -3); ctx.quadraticCurveTo(-30, -1, -40, 4); ctx.quadraticCurveTo(-28, 7, -14, 7);
    ctx.closePath(); ctx.fillStyle = "#e8a13a"; ctx.fill();
    if ((t % 3.7) > 3.52) line(ctx, -11, -4, -3, -4, "#14181f", 2.6);
    else { circ(ctx, -7, -4, 3.4, "#14181f"); circ(ctx, -8, -5.4, 1.1, WHITE); }
    ctx.restore(); limb(ctx, [[x - 8, y - 10], [x - 8, y - 3], [x - 13, y]], 4.4, 3.4, "#e8a13a");
    limb(ctx, [[x + 10, y - 10], [x + 11, y - 3], [x + 7, y]], 4.4, 3.4, "#e8a13a");
  }
  function drawLamp(ctx, state, t) {
    var lit = state.flags.lampLit;
    ctx.fillStyle = grad(ctx, 0, 0, 0, 640, [[0, "#0d1622"], [0.6, "#1a2634"], [1, "#241407"]]);
    ctx.fillRect(0, 0, W, 640);
    /* Curved tower wall behind an isometric iron floor. */
    ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(0, 150);
    ctx.bezierCurveTo(320, 52, 960, 52, 1280, 150); ctx.lineTo(1280, 640); ctx.closePath();
    ctx.fillStyle = grad(ctx, 0, 40, 0, 640, [[0, "#33424f"], [0.55, "#26333f"], [1, "#171f28"]]);
    ctx.fill(); ctx.save(); ctx.clip();
    stoneTexture(ctx, 401, 0, 60, W, 420); brush(ctx, 402, 0, 60, W, 500, 34,
      ["#000000", "#b8d4e8"], 0.18); ctx.restore();
    archedWindow(ctx, 92, 118, 168, 286, t, 0.34);
    archedWindow(ctx, 1020, 118, 168, 286, t + 3, 0.4);
    rays(ctx, 176, 260, 0.5, 420, 0.3, "rgba(150,205,245,0.08)");
    rays(ctx, 1104, 260, Math.PI - 0.5, 420, 0.3, "rgba(150,205,245,0.08)");
    ell(ctx, 640, 506, 606, 142, "#10161e");
    ell(ctx, 640, 494, 606, 142, "#2c3844");
    ctx.save(); ctx.beginPath(); ctx.ellipse(640, 494, 606, 142, 0, 0, 6.29); ctx.clip();
    for (var i = -9; i < 10; i++) {
      line(ctx, 640 + i * 68, 352, 640 + i * 68 - 300, 636, "rgba(0,0,0,0.42)", 3);
      line(ctx, 640 + i * 68, 352, 640 + i * 68 + 300, 636, "rgba(190,220,240,0.13)", 2); }
    [0.34, 0.58, 0.82].forEach(function (k) {
      ctx.strokeStyle = "rgba(0,0,0,0.4)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(640, 494, 606 * k, 142 * k, 0, 0, 6.29); ctx.stroke(); });
    brush(ctx, 403, 40, 360, 1200, 270, 30, ["#000000", "#9fc6e8"], 0.18); ctx.restore();
    ctx.strokeStyle = "rgba(201,160,90,0.4)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(640, 494, 606, 142, 0, 0, 6.29); ctx.stroke();
    ell(ctx, 640, 560, 240, 34, lit ? "rgba(255,200,110,0.30)" : "rgba(160,205,240,0.10)");
    /* Spiral stair volume, left. */
    isoShadow(ctx, 168, 566, 96);
    line(ctx, 168, 566, 168, 372, "#3a2c1c", 15);
    for (var st = 0; st < 7; st++) {
      var sa = st * 0.62, sx = 168 + Math.cos(sa) * 62, sy = 548 - st * 27;
      face(ctx, [[168, sy], [sx + 52, sy + 14], [sx + 52, sy + 26], [168, sy + 12]],
        st % 2 ? "#5d4028" : "#6e4e2e", "rgba(0,0,0,0.4)"); }
    ctx.strokeStyle = BRASSD; ctx.lineWidth = 6; ctx.beginPath();
    for (var ra = 0; ra <= 20; ra++) {
      var aa = ra * 0.22, rx2 = 168 + Math.cos(aa) * 104, ry2 = 520 - ra * 8.6;
      if (ra === 0) ctx.moveTo(rx2, ry2); else ctx.lineTo(rx2, ry2); } ctx.stroke();
    /* Winch with gears and fitted crank. */
    isoBox(ctx, 348, 540, 104, 78, "#6e563c", "#42301c", "#513a22");
    gear(ctx, 322, 452, 52, 10, t * (lit ? 0.7 : 0.08), "#8a6524");
    gear(ctx, 396, 482, 36, 9, -t * (lit ? 0.95 : 0.1), "#a87c34");
    cyl(ctx, 348, 540, 20, 118, "#5d4212", "#8a6524");
    if (state.flags.crankInstalled) {
      ctx.save(); ctx.translate(348, 424); ctx.rotate(lit ? t * 1.4 : 0.6);
      line(ctx, 0, 0, 0, -46, BRASS, 10); line(ctx, 0, -46, 34, -46, BRASS, 10);
      circ(ctx, 38, -46, 9, WOOD); ctx.restore(); }
    else { circ(ctx, 348, 424, 13, "#160c06");
      ctx.strokeStyle = BRASS; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(348, 424, 13, 0, 6.29); ctx.stroke(); }
    /* Reservoir cylinder with weathered gauge. */
    cyl(ctx, 934, 548, 72, 138, "#2a5a7a", "#3d7a9e");
    [500, 462].forEach(function (by) {
      ctx.strokeStyle = "rgba(20,30,40,0.6)"; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(934, by, 72, 24, 0, 0.15, Math.PI - 0.15); ctx.stroke(); });
    circ(ctx, 934, 474, 42, "#e3d3ac"); ctx.strokeStyle = BRASSD; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(934, 474, 42, 0, 6.29); ctx.stroke();
    label(ctx, "FULL", 934, 452, "bold 13px", "rgba(90,70,48,0.85)");
    label(ctx, "EMPTY", 934, 506, "bold 12px", "rgba(90,70,48,0.85)");
    var na = state.flags.oilFilled ? -0.7 : 2.4;
    line(ctx, 934, 474, 934 + Math.cos(na) * 32, 474 + Math.sin(na) * 32, RED, 5);
    circ(ctx, 934, 474, 6, "#3a2a12");
    ctx.save(); ctx.translate(934, 532); ctx.rotate(-0.04);
    rr(ctx, -56, -15, 112, 30, 5); ctx.fillStyle = "rgba(227,211,172,0.88)"; ctx.fill();
    label(ctx, "RESERVOIR", 0, 6, "bold 15px", "rgba(90,70,48,0.82)"); ctx.restore();
    /* Speaking tube flare, right. */
    isoShadow(ctx, 1130, 556, 48);
    ctx.beginPath(); ctx.moveTo(1118, 556); ctx.quadraticCurveTo(1122, 470, 1108, 420);
    ctx.lineTo(1152, 420); ctx.quadraticCurveTo(1138, 470, 1142, 556); ctx.closePath();
    ctx.fillStyle = grad(ctx, 1108, 0, 1152, 0, [[0, "#8a6524"], [0.45, "#e8bc5e"], [1, "#7a5518"]]);
    ctx.fill(); ell(ctx, 1130, 420, 34, 13, "#3a2a12"); ell(ctx, 1130, 418, 27, 9, "#160c06");
    /* Fresnel lens volume on its pedestal: the focal point. */
    isoBox(ctx, 640, 566, 150, 66, "#59452f", "#33261a", "#42301c");
    cyl(ctx, 640, 512, 42, 44, "#5d4212", "#8a6524");
    if (lit) {
      rays(ctx, 640, 300, Math.PI + Math.sin(t * 0.55) * 0.24, 760, 0.2, "rgba(255,232,170,0.34)");
      rays(ctx, 640, 300, Math.sin(t * 0.55) * 0.24, 760, 0.2, "rgba(255,232,170,0.30)");
      glow(ctx, 640, 300, 360, "rgba(255,214,140,0.75)", "rgba(255,214,140,0)", 280, -60, 720, 720); }
    else glow(ctx, 640, 300, 250, "rgba(170,215,245,0.28)", "rgba(170,215,245,0)", 390, 50, 500, 500);
    var lensTop = 150, lensBot = 452, lensRx = 148;
    ctx.beginPath(); ctx.moveTo(640 - lensRx, lensTop + 26);
    ctx.bezierCurveTo(640 - lensRx - 22, 260, 640 - lensRx - 10, 380, 640 - lensRx + 8, lensBot);
    ctx.ellipse(640, lensBot, lensRx - 8, 34, 0, Math.PI, 0, true);
    ctx.bezierCurveTo(640 + lensRx + 10, 380, 640 + lensRx + 22, 260, 640 + lensRx, lensTop + 26);
    ctx.ellipse(640, lensTop + 26, lensRx, 34, 0, 0, Math.PI, true); ctx.closePath();
    ctx.fillStyle = grad(ctx, 492, 0, 788, 0, lit
      ? [[0, "#c98f2e"], [0.3, "#ffe9b0"], [0.55, "#fff6df"], [0.8, "#f5c65e"], [1, "#a86f24"]]
      : [[0, "#5a7a94"], [0.3, "#b8d4e8"], [0.55, "#dceef8"], [0.8, "#8ab0c8"], [1, "#46657e"]]);
    ctx.fill(); ctx.save(); ctx.clip();
    for (var fi = -6; fi <= 6; fi++) {
      ctx.strokeStyle = fi % 2 ? "rgba(90,60,20,0.35)" : "rgba(255,255,255,0.4)";
      ctx.lineWidth = 4; ctx.beginPath();
      ctx.moveTo(640 + fi * 23, lensTop);
      ctx.bezierCurveTo(640 + fi * 27, 260, 640 + fi * 26, 380, 640 + fi * 21, lensBot + 24);
      ctx.stroke(); }
    for (var ri2 = 0; ri2 < 6; ri2++) {
      ctx.strokeStyle = "rgba(90,60,20,0.30)"; ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.ellipse(640, 196 + ri2 * 46, lensRx - ri2 * 3, 30, 0, 0.12, Math.PI - 0.12);
      ctx.stroke(); }
    if (!state.flags.lensClean) brush(ctx, 909, 500, 170, 280, 260, 36,
      ["#4a4238", "#6e6252"], 0.5);
    ctx.restore();
    ell(ctx, 640, lensTop + 26, lensRx, 34, lit ? "#ffe9b0" : "#b8d4e8");
    ctx.strokeStyle = BRASSD; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.ellipse(640, lensTop + 26, lensRx, 34, 0, 0, 6.29); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(640, lensBot, lensRx - 8, 34, 0, 0, Math.PI); ctx.stroke();
    if (lit) { flame(ctx, 640, 372, 128, "#f5a623", t); flame(ctx, 640, 372, 88, "#fff3d0", t + 2); }
    else { ell(ctx, 640, 330, 34, 52, "rgba(40,60,80,0.55)");
      line(ctx, 640, 372, 640, 330, "#2c1a0c", 7); }
    circ(ctx, 640, 300, lit ? 26 : 15, lit ? GLOWC : "rgba(220,240,252,0.8)");
    /* Swinging work lamp and dust in the light. */
    var sway = Math.sin(t * 1.3) * 26;
    line(ctx, 430, 64, 430 + sway, 168, "#2b2b30", 4);
    glow(ctx, 430 + sway, 186, 92, "rgba(255,205,120,0.55)", "rgba(255,205,120,0)",
      338 + sway, 94, 184, 184);
    rr(ctx, 416 + sway, 168, 28, 38, 8); ctx.fillStyle = "#2b2b30"; ctx.fill();
    rr(ctx, 421 + sway, 175, 18, 24, 5); ctx.fillStyle = "#ffdf94"; ctx.fill();
    var dust = rng(606); for (var di = 0; di < 42; di++) {
      var dx = 180 + dust() * 920, dy = 120 + dust() * 380 + Math.sin(t + di) * 7;
      ctx.globalAlpha = 0.16 + dust() * 0.4; circ(ctx, dx, dy, 1.6 + dust() * 2, "#ffe9b0"); }
    ctx.globalAlpha = 1; grain(ctx, 818, 460, 0, 40, W, 600, true);
  }

  function archedWindow(ctx, x, y, w, h, t, shipScale) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2);
    ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.clip();
    ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, "#0d2242"], [0.55, "#17486b"], [1, "#0a2742"]]);
    ctx.fillRect(x, y, w, h); stars(ctx, x, 34, y + 130, t); moon(ctx, x + w * 0.72, y + 52, 16);
    cloudBank(ctx, x + w * 0.4, y + 34, w * 0.9, t + x, "rgba(16,40,66,0.75)");
    lightning(ctx, t, x + w * 0.3, y + 6, h * 0.42); poly(ctx, [[x, y + h * 0.66], [x + w * 0.42, y + h * 0.5], [x + w, y + h * 0.64],
               [x + w, y + h * 0.72], [x, y + h * 0.72]], "rgba(58,96,128,0.45)");
    sea(ctx, y + h * 0.62, h * 0.38, t); fog(ctx, y + h * 0.52, h * 0.2, 0.14, t + x, 43);
    ship(ctx, x + w * 0.48, y + h * 0.64, shipScale, t);
    rock(ctx, x + 6, y + h, 56, 30, "#2c3a49"); rock(ctx, x + w - 58, y + h, 54, 24, "#33424f");
    glow(ctx, x + w / 2, y + h / 2, w * 0.95, "rgba(210,232,245,0)", "rgba(210,232,245,0.28)", x, y, w, h);
    var wr3 = rng(x + 5); for (var wd3 = 0; wd3 < 34; wd3++) { var wx3 = x + 8 + wr3() * (w - 16), wy3 = y + 14 + ((wr3() * h + t * (18 + wr3() * 22)) % (h - 24));
      circ(ctx, wx3, wy3, 1 + wr3() * 2, "rgba(225,245,255,0.5)"); }
    ctx.restore(); ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + w / 2);
    ctx.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w, y + h); ctx.closePath();
    ctx.strokeStyle = BRASSD; ctx.lineWidth = 8; ctx.stroke();
    line(ctx, x + w / 2, y + 4, x + w / 2, y + h, BRASSD, 5);
    line(ctx, x, y + h * 0.52, x + w, y + h * 0.52, BRASSD, 5);
  }
  function gear(ctx, x, y, r, teeth, rot, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = col;
    for (var i = 0; i < teeth; i++) {
      ctx.save(); ctx.rotate(i / teeth * Math.PI * 2);
      rr(ctx, r * 0.72, -r * 0.17, r * 0.42, r * 0.34, r * 0.15); ctx.fill(); ctx.restore();
    } circ(ctx, 0, 0, r * 0.86, col); ctx.beginPath(); ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(0,0,0,0.28)"; ctx.lineWidth = r * 0.13; ctx.stroke();
    for (var sp2 = 0; sp2 < 4; sp2++) {
      var sa = sp2 * Math.PI / 2 + 0.4; circ(ctx, Math.cos(sa) * r * 0.48, Math.sin(sa) * r * 0.48, r * 0.16, "rgba(0,0,0,0.3)");
    } circ(ctx, 0, 0, r * 0.24, "rgba(0,0,0,0.42)"); ctx.beginPath(); ctx.arc(0, 0, r * 0.86, Math.PI * 1.05, Math.PI * 1.55);
    ctx.strokeStyle = "rgba(255,240,210,0.5)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore(); }
  function sparkle(ctx, x, y, s) {
    ctx.fillStyle = WHITE; poly(ctx, [[x, y - s], [x + s * 0.22, y - s * 0.22], [x + s, y], [x + s * 0.22, y + s * 0.22],
               [x, y + s], [x - s * 0.22, y + s * 0.22], [x - s, y], [x - s * 0.22, y - s * 0.22]], WHITE);
  }
  function drawMira(ctx, x, y, scale, facing, walkPhase, moving, t, opts) {
    opts = opts || {}; var s = scale, gust = windAt(t) * (opts.wind == null ? 0.75 : opts.wind);
    var won = opts.mood === "won", settle = opts.settle || 0;
    var breathe = Math.sin(t * 1.9) * 1.7; var stride = moving ? Math.sin(walkPhase) : 0;
    var bob = moving ? Math.abs(Math.cos(walkPhase)) * 5.5 : breathe * 0.55;
    bob -= settle * Math.sin(Math.min(1, settle) * Math.PI) * 4;
    contactShadow(ctx, x + 4 * s, y + 5 * s, 52 * s, 0.6); ctx.save(); ctx.translate(x + 34 * s, y + 3 * s); ctx.scale(1, 0.24);
    var fg = ctx.createRadialGradient(0, 0, 2, 0, 0, 82 * s);
    fg.addColorStop(0, "rgba(255,196,110,0.36)"); fg.addColorStop(1, "rgba(255,196,110,0)");
    ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(0, 0, 82 * s, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(x, y - bob * s); ctx.scale(facing * s, s);
    var lean = moving ? 0.085 + stride * 0.018 : 0.035 + gust * 0.035;
    var hipX = moving ? stride * 2.5 : -3, hipY = -64;
    function leg(side, col) {
      var ph = walkPhase + (side > 0 ? Math.PI : 0); var fx, fy, kx, ky; if (moving) {
        fx = Math.sin(ph) * 27; fy = -Math.max(0, Math.sin(ph + 1.15)) * 17;
        kx = fx * 0.52 + 11 + Math.max(0, Math.sin(ph + 1.15)) * 9;
        ky = -36 - Math.max(0, Math.cos(ph)) * 4; } else if (side < 0) { fx = -17; fy = 0; kx = -13; ky = -35; }
      else { fx = 19; fy = -3 + Math.sin(t * 1.9) * 0.8; kx = 13; ky = -34; }
      limb(ctx, [[hipX + side * 7, hipY + 4], [kx, ky], [fx, fy - 5]], 16, 11, col);
      ctx.save(); ctx.translate(fx, fy - 4); ctx.rotate(moving ? Math.sin(ph + 0.7) * 0.22 : side * 0.05);
      ctx.beginPath(); ctx.moveTo(-9, -8); ctx.quadraticCurveTo(2, -11, 8, -5);
      ctx.quadraticCurveTo(19, -3, 20, 2); ctx.quadraticCurveTo(8, 5, -8, 4);
      ctx.quadraticCurveTo(-12, 0, -9, -8); ctx.closePath();
      ctx.fillStyle = "#2b2118"; ctx.fill(); ctx.strokeStyle = "rgba(255,220,170,0.4)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-7, -7); ctx.quadraticCurveTo(4, -9, 13, -3); ctx.stroke();
      ctx.restore(); } leg(-1, "#3d5468"); var armPh = moving ? Math.sin(walkPhase) : Math.sin(t * 1.9) * 0.14;
    var shX = hipX + 3, shY = -126 + breathe * 0.5; limb(ctx, [[shX - 19, shY + 5], [shX - 35 - armPh * 13, -96 + breathe],
               [shX - 29 - armPh * 19, -68 + Math.abs(armPh) * 4]], 17, 10, "#c47f24");
    ell(ctx, shX - 29 - armPh * 19, -65 + Math.abs(armPh) * 4, 8, 9, "#e8b48c");
    var neckX = shX + 5, neckY = -134 + breathe * 0.5;
    var tail1 = chainPts(neckX - 8, neckY + 7, 5, 14, Math.PI + 0.24 - gust * 0.22, 0.17, t, 0.4, gust);
    var tail2 = chainPts(neckX - 5, neckY + 13, 5, 12, Math.PI + 0.48 - gust * 0.18, 0.2, t, 2.2, gust);
    limb(ctx, tail1, 15, 6, "#23807a"); limb(ctx, tail2, 12, 5, "#1d6e6e");
    ctx.fillStyle = PALE; [tail1[2], tail1[4], tail2[3]].forEach(function (q) { circ(ctx, q[0], q[1], 3.2, PALE); });
    ell(ctx, tail1[5][0], tail1[5][1], 8, 6, "#23807a"); ell(ctx, tail2[5][0], tail2[5][1], 7, 5, "#1d6e6e");
    for (var hs = 0; hs < 3; hs++) {
      var strand = chainPts(neckX - 13 + hs * 5, neckY - 34 + hs * 4, 4, 10,
                            Math.PI + 0.08 + hs * 0.18 - gust * 0.15, 0.3, t, hs * 1.7, gust);
      limb(ctx, strand, 5.6, 2.2, "#5d3a20"); } leg(1, "#3d5468");
    ctx.save(); ctx.translate(hipX, hipY); ctx.rotate(lean); ctx.translate(-hipX, -hipY);
    var hem = []; for (var hi = 0; hi <= 6; hi++) {
      var hx = -40 + hi * 13.4; hem.push([hx, -46 + Math.sin(t * 6.2 + hi * 1.35) * 3.2 -
                (hi < 3 ? gust * (3 - hi) * 3.4 : 0) + (moving ? Math.sin(walkPhase + hi) * 1.6 : 0)]);
    } ctx.beginPath(); ctx.moveTo(shX - 24, shY); ctx.bezierCurveTo(shX - 34, -104, -42, -76, hem[0][0], hem[0][1]);
    for (var hj = 1; hj < hem.length; hj++)
      ctx.quadraticCurveTo(hem[hj - 1][0] + 7, hem[hj - 1][1] + 5, hem[hj][0], hem[hj][1]);
    ctx.bezierCurveTo(42, -78, shX + 33, -104, shX + 24, shY);
    ctx.quadraticCurveTo(shX, shY - 10 - breathe, shX - 24, shY);
    ctx.closePath(); ctx.fillStyle = grad(ctx, -42, -136, 44, -44, [[0, "#c47f24"], [0.48, "#eda83e"], [1, "#f8c65e"]]);
    ctx.fill(); ctx.beginPath(); ctx.moveTo(shX - 24, shY); ctx.bezierCurveTo(shX - 34, -104, -42, -76, hem[0][0], hem[0][1]);
    ctx.quadraticCurveTo(-16, -52, -9, -128); ctx.closePath();
    ctx.fillStyle = "rgba(146,84,16,0.38)"; ctx.fill();
    ctx.strokeStyle = "rgba(140,90,20,0.55)"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
    [-19, -7, 13, 24].forEach(function (fx2, i) {
      ctx.beginPath(); ctx.moveTo(shX + fx2, shY + 10);
      ctx.bezierCurveTo(fx2 - 4, -102, fx2 + Math.sin(t * 5 + i * 2) * 3, -74, fx2 - 6 + i * 3, -52);
      ctx.stroke(); }); ctx.strokeStyle = "rgba(159,212,239,0.6)"; ctx.lineWidth = 2.8;
    ctx.beginPath(); ctx.moveTo(shX - 24, shY + 2); ctx.bezierCurveTo(shX - 34, -104, -42, -76, hem[0][0], hem[0][1]); ctx.stroke();
    ctx.strokeStyle = "rgba(255,226,164,0.95)"; ctx.beginPath(); ctx.moveTo(shX + 24, shY + 2);
    ctx.bezierCurveTo(shX + 33, -104, 42, -78, hem[6][0], hem[6][1]); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-31, -84 + breathe * 0.4); ctx.quadraticCurveTo(0, -76 + breathe * 0.4, 32, -84 + breathe * 0.4);
    ctx.lineTo(31, -73 + breathe * 0.4); ctx.quadraticCurveTo(0, -65 + breathe * 0.4, -30, -73 + breathe * 0.4);
    ctx.closePath(); ctx.fillStyle = "#a86f24"; ctx.fill();
    rr(ctx, -7, -83 + breathe * 0.4, 15, 14, 4); ctx.fillStyle = BRASS; ctx.fill();
    [0, 1, 2].forEach(function (bi) { circ(ctx, shX + 3, -112 + bi * 17 + breathe * 0.3, 3.7, WOOD); });
    blob(ctx, -20, -62, 11, 9, 818, "#c98a2e", 0.18); blob(ctx, 22, -62, 11, 9, 919, "#d99a36", 0.18);
    var swingF = moving ? -armPh : Math.sin(t * 1.9 + 0.8) * 0.12;
    var elbow = [shX + 38 + swingF * 9, -101 + breathe]; var wrist = [shX + 45 + swingF * 15, -75 + Math.abs(swingF) * 5];
    limb(ctx, [[shX + 20, shY + 5], elbow, wrist], 18, 11, "#e8a13a");
    ell(ctx, wrist[0], wrist[1] + 2, 8.5, 9.5, "#eeb98f");
    var pend = Math.sin(t * 2.35 - walkPhase * 0.7) * (0.14 + gust * 0.1) + gust * 0.08;
    var lx = wrist[0] + Math.sin(pend) * 25, ly = wrist[1] + 27 + Math.cos(pend) * 4;
    glow(ctx, lx, ly, 72, "rgba(255,214,140,0.82)", "rgba(255,214,140,0)", lx - 72, ly - 72, 144, 144);
    ctx.save(); ctx.translate(wrist[0], wrist[1]); ctx.rotate(pend);
    line(ctx, 0, 0, 0, 15, "#2b2b30", 3); rr(ctx, -11, 14, 22, 29, 7); ctx.fillStyle = "#2b2b30"; ctx.fill();
    rr(ctx, -7, 19, 14, 19, 5); ctx.fillStyle = "#ffdf94"; ctx.fill();
    ell(ctx, 0, 31, 4.6, 7.5, GLOWC); ctx.restore(); ctx.save(); ctx.translate(neckX, neckY + 5); ctx.rotate(-0.1 + gust * 0.04);
    ell(ctx, 0, 0, 24, 12, "#2a8a86"); ell(ctx, -3, -4, 21, 9, "#35a39c");
    ctx.strokeStyle = PALE; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-20, 2); ctx.quadraticCurveTo(0, 9, 21, 0); ctx.stroke();
    ctx.restore(); var headX = neckX + 7, headY = neckY - 27 + breathe * 0.5;
    ctx.save(); ctx.translate(headX, headY); ctx.rotate(won ? -0.07 : 0.1 + gust * 0.05);
    ell(ctx, 0, 0, 25, 28, "#e8b48c"); ell(ctx, 8, 3, 17, 22, "#f0c096");
    ctx.beginPath(); ctx.moveTo(21, -2); ctx.quadraticCurveTo(29, 3, 22, 8); ctx.quadraticCurveTo(19, 4, 21, -2);
    ctx.closePath(); ctx.fillStyle = "#eeb98f"; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-24, 8); ctx.bezierCurveTo(-30, -18, -12, -34, 8, -33);
    ctx.bezierCurveTo(24, -32, 29, -20, 25, -12); ctx.bezierCurveTo(12, -22, -2, -20, -10, -10);
    ctx.bezierCurveTo(-17, -2, -19, 8, -24, 8); ctx.closePath();
    ctx.fillStyle = "#4a2c1a"; ctx.fill(); blob(ctx, -22, -25, 13, 12, 733, "#54341e", 0.22);
    ctx.strokeStyle = "rgba(146,92,52,0.8)"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-18, -24); ctx.quadraticCurveTo(0, -34, 20, -22); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-22, -12); ctx.quadraticCurveTo(-8, -24, 12, -25); ctx.stroke();
    var blink = (t % 3.9) > 3.72; if (blink) {
      ctx.strokeStyle = "#26201c"; ctx.lineWidth = 2.7;
      ctx.beginPath(); ctx.moveTo(2, -3); ctx.quadraticCurveTo(8, 0, 14, -3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, -3); ctx.quadraticCurveTo(20, 0, 24, -3); ctx.stroke();
    } else {
      ell(ctx, 8, -3, 3.8, 4.8, "#26201c"); ell(ctx, 20, -3, 3.2, 4.4, "#26201c");
      circ(ctx, 9.4, -5, 1.3, WHITE); circ(ctx, 21.2, -5, 1.1, WHITE);
    } ctx.strokeStyle = "#4a2c1a"; ctx.lineWidth = 2.8;
    ctx.beginPath(); if (won) { ctx.moveTo(2, -11); ctx.quadraticCurveTo(8, -14, 14, -11); }
    else { ctx.moveTo(2, -13); ctx.quadraticCurveTo(8, -10, 14, -9); }
    ctx.stroke(); ctx.beginPath(); ctx.moveTo(15, won ? -11 : -9); ctx.quadraticCurveTo(20, -12, 25, -10); ctx.stroke();
    ctx.strokeStyle = "#a86a4a"; ctx.lineWidth = 2.7; ctx.beginPath(); if (won) ctx.arc(13, 9, 7.5, 0.25, 2.15);
    else { ctx.moveTo(9, 13); ctx.quadraticCurveTo(15, 11, 20, 13); }
    ctx.stroke(); circ(ctx, 1, 7, 5.4, "rgba(232,140,110,0.5)"); circ(ctx, 21, 7, 4.6, "rgba(232,140,110,0.5)");
    circ(ctx, 5, 4, 0.95, "#b07a52"); circ(ctx, 10, 5, 0.95, "#b07a52"); circ(ctx, 17, 4, 0.95, "#b07a52");
    ell(ctx, -19, 1, 5, 7, "#e0a878"); ctx.strokeStyle = "rgba(159,212,239,0.55)"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 25, 28, 0, Math.PI * 0.68, Math.PI * 1.3); ctx.stroke();
    ctx.strokeStyle = "rgba(255,226,164,0.7)"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(0, 0, 25, 28, 0, -Math.PI * 0.36, Math.PI * 0.28); ctx.stroke();
    ctx.restore(); ctx.restore(); ctx.restore(); }
  function drawItemIcon(ctx, icon, x, y, size) {
    ctx.save(); ctx.translate(x, y); var u = size / 44; ctx.scale(u, u);
    if (icon === "can" || icon === "canfull") drawOilCan(ctx, -4, 20, 0.62, icon === "canfull");
    else if (icon === "rag") {
      ctx.beginPath(); ctx.moveTo(-17, -15); ctx.quadraticCurveTo(0, -19, 17, -15);
      ctx.quadraticCurveTo(15, 2, 13, 18); ctx.quadraticCurveTo(6, 12, 0, 12);
      ctx.quadraticCurveTo(-7, 19, -13, 18); ctx.quadraticCurveTo(-16, 0, -17, -15);
      ctx.closePath(); ctx.fillStyle = "#dfe9e4"; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-17, -15); ctx.quadraticCurveTo(-8, -17, 0, -16);
      ctx.quadraticCurveTo(-1, 0, 0, 12); ctx.quadraticCurveTo(-7, 19, -13, 18);
      ctx.quadraticCurveTo(-16, 0, -17, -15); ctx.closePath();
      ctx.fillStyle = "#c3d4cc"; ctx.fill(); ctx.strokeStyle = "#2e6b57"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-15, -4); ctx.lineTo(15, -4); ctx.stroke();
    } else if (icon === "matches") {
      rr(ctx, -19, -8, 38, 20, 3); ctx.fillStyle = "#b07a2a"; ctx.fill();
      ctx.fillStyle = WINE; ctx.fillRect(-19, -1, 38, 6);
      line(ctx, -12, -8, -18, -20, CREAM, 3.4); circ(ctx, -19, -21, 3.6, "#c0392b");
      line(ctx, 2, -8, 0, -21, CREAM, 3.4); circ(ctx, 0, -22, 3.6, "#c0392b");
      line(ctx, 14, -8, 18, -19, CREAM, 3.4); circ(ctx, 19, -20, 3.6, "#e86a24");
    } else if (icon === "key") {
      ctx.strokeStyle = BRASS; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(-11, -9, 10, 0, Math.PI * 2); ctx.stroke();
      line(ctx, -4, -2, 17, 17, BRASS, 6); line(ctx, 10, 10, 18, 5, BRASS, 5); line(ctx, 16, 16, 22, 10, BRASS, 5);
    } else if (icon === "wood") {
      ctx.rotate(-0.32); ctx.beginPath(); ctx.moveTo(-21, 1); ctx.bezierCurveTo(-10, -7, 12, -7, 21, -3);
      ctx.quadraticCurveTo(23, 2, 19, 5); ctx.bezierCurveTo(6, 8, -14, 7, -20, 5);
      ctx.quadraticCurveTo(-23, 3, -21, 1); ctx.closePath();
      ctx.fillStyle = "#b9a888"; ctx.fill(); ell(ctx, -20, 2, 3.4, 4, "#d8c49c");
      ctx.strokeStyle = "#8a7a5c"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-18, 0); ctx.quadraticCurveTo(0, 3, 19, -1); ctx.stroke();
      line(ctx, 8, -4, 17, -15, "#a08c68", 6); } else if (icon === "crank") {
      ctx.strokeStyle = "#9aa0a6"; ctx.lineWidth = 7; ctx.lineCap = "round";
      line(ctx, -15, 14, -15, -12, "#9aa0a6", 7); line(ctx, -15, -12, 9, -12, "#9aa0a6", 7);
      rr(ctx, 5, -20, 12, 17, 5); ctx.fillStyle = WINE; ctx.fill();
      circ(ctx, -15, 14, 6, "#5c6167"); } ctx.restore(); }
  function drawTitleScene(ctx, t) {
    ctx.fillStyle = grad(ctx, 0, 0, 0, 470, [[0, "#06152b"], [0.6, "#123a5e"], [1, "#1d5578"]]);
    ctx.fillRect(0, 0, W, 470); stars(ctx, 99, 220, 380, t); moon(ctx, 180, 104, 40);
    cloudBank(ctx, 420, 84, 460, t, "rgba(14,34,58,0.92)");
    cloudBank(ctx, 980, 140, 420, t + 7, "rgba(18,44,72,0.85)");
    lightning(ctx, t, 700, 30, 240); ctx.beginPath(); ctx.moveTo(-10, 398);
    ctx.bezierCurveTo(110, 326, 230, 292, 360, 330); ctx.bezierCurveTo(480, 364, 570, 384, 650, 398); ctx.closePath();
    ctx.fillStyle = "rgba(58,96,128,0.42)"; ctx.fill(); sea(ctx, 356, 190, t); fog(ctx, 330, 90, 0.13, t, 53);
    ship(ctx, 642, 438, 0.92, t); rock(ctx, 120, 540, 210, 86, "#2c3a49"); rock(ctx, 600, 546, 180, 66, "#33424f");
    ctx.beginPath(); ctx.moveTo(0, 720); ctx.lineTo(0, 592);
    ctx.bezierCurveTo(260, 548, 520, 536, 820, 556); ctx.bezierCurveTo(1020, 568, 1160, 540, 1280, 526);
    ctx.lineTo(1280, 720); ctx.closePath(); ctx.fillStyle = "#1d4238"; ctx.fill();
    grain(ctx, 71, 800, 0, 520, W, 200); ctx.save(); ctx.translate(1035, 30);
    function titleTower() {
      ctx.beginPath(); ctx.moveTo(-88, 560); ctx.bezierCurveTo(-78, 420, -68, 290, -60, 170);
      ctx.quadraticCurveTo(0, 160, 60, 170); ctx.bezierCurveTo(68, 290, 78, 420, 88, 560);
      ctx.quadraticCurveTo(0, 572, -88, 560); ctx.closePath();
    } titleTower(); ctx.fillStyle = CREAM; ctx.fill(); ctx.save(); titleTower(); ctx.clip(); ctx.fillStyle = RED;
    [224, 372, 508].forEach(function (sy, si) {
      var sh = [72, 76, 60][si]; ctx.beginPath(); ctx.moveTo(-94, sy); ctx.quadraticCurveTo(0, sy + 15, 94, sy);
      ctx.lineTo(94, sy + sh); ctx.quadraticCurveTo(0, sy + sh + 15, -94, sy + sh);
      ctx.closePath(); ctx.fill(); }); ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.fillRect(22, 140, 72, 430);
    ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.fillRect(-68, 140, 26, 430);
    stoneTexture(ctx, 72, -86, 170, 172, 390); ctx.restore(); ctx.fillStyle = INK; ctx.fillRect(-76, 150, 152, 18);
    rr(ctx, -52, 88, 104, 64, 9); ctx.fillStyle = "#ffdf94"; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    line(ctx, -18, 88, -18, 152, INK, 5); line(ctx, 18, 88, 18, 152, INK, 5);
    ctx.beginPath(); ctx.moveTo(-68, 92); ctx.bezierCurveTo(-44, 54, -20, 38, 0, 34);
    ctx.bezierCurveTo(20, 38, 44, 54, 68, 92); ctx.quadraticCurveTo(0, 78, -68, 92); ctx.closePath();
    ctx.fillStyle = WINE; ctx.fill(); circ(ctx, 0, 32, 8, INK);
    var beamA = Math.PI + Math.sin(t * 0.5) * 0.34;
    var bg = ctx.createLinearGradient(0, 120, Math.cos(beamA) * 980, 120 + Math.sin(beamA) * 980);
    bg.addColorStop(0, "rgba(255,232,170,0.8)"); bg.addColorStop(1, "rgba(255,232,170,0)");
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(0, 120);
    ctx.lineTo(Math.cos(beamA - 0.085) * 1000, 120 + Math.sin(beamA - 0.085) * 1000);
    ctx.lineTo(Math.cos(beamA + 0.085) * 1000, 120 + Math.sin(beamA + 0.085) * 1000);
    ctx.closePath(); ctx.fill(); circ(ctx, 0, 120, 20, GLOWC);
    rr(ctx, -30, 452, 60, 108, 26); ctx.fillStyle = "#2e4a3a"; ctx.fill();
    circ(ctx, 0, 492, 13, "#ffcf7d"); ctx.restore(); drawMira(ctx, 760, 612, 1.18, 1, 2.2, true, t, { wind: 1.15 });
    drawCat(ctx, 664, 606, t); foregroundGrass(ctx, t, "rgba(4,16,18,0.94)");
    vignette(ctx, 0.5); }
  function drawScene(ctx, state, t) {
    if (state.scene === "cottage") drawCottage(ctx, state, t);
    else if (state.scene === "cliff") drawCliff(ctx, state, t);
    else drawLamp(ctx, state, t);
    vignette(ctx, state.scene === "cottage" ? 0.5 : 0.58);
  }
  function highlight(ctx, hotspot, t) {
    if (!hotspot) return;
    ctx.save(); var pulse = 0.5 + 0.5 * Math.sin(t * 5); ctx.fillStyle = "rgba(255,217,138," + (0.05 + pulse * 0.07) + ")";
    rr(ctx, hotspot.x + 3, hotspot.y + 3, hotspot.w - 6, hotspot.h - 6, 14); ctx.fill();
    ctx.strokeStyle = "rgba(255,217,138," + (0.75 + 0.25 * Math.sin(t * 5)) + ")";
    ctx.lineWidth = 3; ctx.setLineDash([9, 7]); ctx.lineDashOffset = -t * 26;
    rr(ctx, hotspot.x + 3, hotspot.y + 3, hotspot.w - 6, hotspot.h - 6, 14); ctx.stroke();
    ctx.setLineDash([]); ctx.globalAlpha = 0.55 + pulse * 0.45;
    sparkle(ctx, hotspot.x + 14, hotspot.y + 14, 9 + pulse * 4);
    sparkle(ctx, hotspot.x + hotspot.w - 14, hotspot.y + hotspot.h - 14, 7 + pulse * 3);
    ctx.restore(); } LPC.Art = { drawScene: drawScene, drawMira: drawMira, drawItemIcon: drawItemIcon,
              drawTitleScene: drawTitleScene, drawCat: drawCat,
              drawForeground: drawForeground, flashAt: flashAt, windAt: windAt,
              highlight: highlight, W: W, H: H }; })(typeof window !== "undefined" ? window : globalThis);
