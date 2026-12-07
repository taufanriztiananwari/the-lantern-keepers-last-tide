(function (root) {
  "use strict"; var LPC = root.LPC = root.LPC || {}; var VERBS = [
    { id: "smart", label: "✦ Smart" }, { id: "look", label: "Look" },
    { id: "take", label: "Take" }, { id: "use", label: "Use" },
    { id: "talk", label: "Talk" } ]; var L = {
    topH: 38, panelY: 622,
    dialogue: { x: 12, y: 629, w: 664, h: 84 },
    inv: { x: 688, y: 624, slot: 70, gap: 4, count: 7, h: 54 },
    verbs: { x: 688, y: 688, w: 98, gap: 4, h: 27 },
    buttons: [
      { id: "journal", label: "Journal", x: 838, y: 5, w: 106, h: 28 },
      { id: "hint", label: "Hint", x: 950, y: 5, w: 82, h: 28 },
      { id: "sound", label: "Sound: On", x: 1038, y: 5, w: 156, h: 28 },
      { id: "help", label: "?", x: 1200, y: 5, w: 68, h: 28 }
    ]
  };
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function panel(ctx, x, y, w, h, fill) {
    rr(ctx, x, y, w, h, 14); ctx.fillStyle = fill || "rgba(13,30,48,0.92)"; ctx.fill();
    ctx.strokeStyle = "rgba(240,201,120,0.55)"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.strokeStyle = "rgba(255,240,210,0.3)"; ctx.lineWidth = 2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x + 16, y + 3);
    ctx.quadraticCurveTo(x + w / 2, y - 2, x + w - 16, y + 3); ctx.stroke();
    ctx.fillStyle = "rgba(240,201,120,0.85)";
    [[9, 9], [w - 9, 9], [9, h - 9], [w - 9, h - 9]].forEach(function (q) {
      ctx.beginPath(); ctx.arc(x + q[0], y + q[1], 2.2, 0, Math.PI * 2); ctx.fill();
    });
  }
  function wrap(ctx, text, x, y, maxW, lineH, maxLines) {
    var words = String(text).split(/\s+/), line = "", lines = 0;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i]; if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, y + lines * lineH); lines++; line = words[i];
        if (lines >= maxLines) return lines;
      } else line = test; } if (line && lines < maxLines) { ctx.fillText(line, x, y + lines * lineH); lines++; }
    return lines; }
  function button(ctx, x, y, w, h, label, active) {
    rr(ctx, x, y, w, h, 11); ctx.fillStyle = active ? "#b07a2a" : "rgba(36,64,92,0.95)"; ctx.fill();
    ctx.strokeStyle = active ? "#ffd98a" : "rgba(160,195,220,0.5)"; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.fillStyle = active ? "#fff6df" : "#dcecf7";
    ctx.font = "bold 16px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(label, x + w / 2, y + h / 2 + 1); ctx.textBaseline = "alphabetic";
  }
  function verbIcon(ctx, id, x, y, col) {
    ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 2.2; ctx.lineCap = "round";
    if (id === "smart") { ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 2.4, y - 2.4);
      ctx.lineTo(x + 8, y); ctx.lineTo(x + 2.4, y + 2.4); ctx.lineTo(x, y + 8);
      ctx.lineTo(x - 2.4, y + 2.4); ctx.lineTo(x - 8, y); ctx.lineTo(x - 2.4, y - 2.4);
      ctx.closePath(); ctx.fill(); }
    else if (id === "look") { ctx.beginPath(); ctx.ellipse(x, y, 10, 6, 0, 0, 6.29); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 6.29); ctx.fill(); }
    else if (id === "take") { ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x, y + 3);
      ctx.moveTo(x - 5, y - 2); ctx.lineTo(x, y + 4); ctx.lineTo(x + 5, y - 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 9, y + 8); ctx.lineTo(x + 9, y + 8); ctx.stroke(); }
    else if (id === "use") { ctx.beginPath(); ctx.moveTo(x - 6, y + 8); ctx.lineTo(x + 4, y - 2);
      ctx.stroke(); ctx.beginPath(); ctx.arc(x + 6, y - 5, 5, 0.8, 5.4); ctx.stroke(); }
    else { rr(ctx, x - 10, y - 8, 20, 14, 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 3, y + 6); ctx.lineTo(x - 5, y + 11); ctx.lineTo(x + 3, y + 6);
      ctx.stroke(); }
    ctx.restore(); }
  function draw(ctx, state, ui, t) {
    var objective = LPC.Puzzles.objective(state); var spots = LPC.Scenes.scene(state.scene).hotspots;
    for (var i = 0; i < spots.length; i++) {
      var h = spots[i], sx = h.x + h.w / 2, sy = h.y + 16; var pulse = 0.55 + 0.45 * Math.sin(t * 2.6 + i * 1.3);
      var ss = 7 + pulse * 5; ctx.save(); ctx.globalAlpha = 0.45 + pulse * 0.55; ctx.translate(sx, sy);
      var glow = ctx.createRadialGradient(0, 0, 1, 0, 0, ss * 2.4);
      glow.addColorStop(0, "rgba(255,217,138,0.75)"); glow.addColorStop(1, "rgba(255,217,138,0)");
      ctx.fillStyle = glow; ctx.fillRect(-ss * 2.4, -ss * 2.4, ss * 4.8, ss * 4.8);
      ctx.fillStyle = "#ffe9b0"; ctx.beginPath(); ctx.moveTo(0, -ss); ctx.lineTo(ss * 0.24, -ss * 0.24); ctx.lineTo(ss, 0);
      ctx.lineTo(ss * 0.24, ss * 0.24); ctx.lineTo(0, ss); ctx.lineTo(-ss * 0.24, ss * 0.24);
      ctx.lineTo(-ss, 0); ctx.lineTo(-ss * 0.24, -ss * 0.24); ctx.closePath(); ctx.fill();
      ctx.restore(); } var topGrad = ctx.createLinearGradient(0, 0, 0, L.topH);
    topGrad.addColorStop(0, "rgba(7,18,32,0.88)"); topGrad.addColorStop(1, "rgba(7,18,32,0.72)");
    ctx.fillStyle = topGrad; ctx.fillRect(0, 0, 1280, L.topH);
    ctx.fillStyle = "rgba(240,201,120,0.75)"; ctx.fillRect(0, L.topH - 2, 1280, 2);
    ctx.textAlign = "left"; ctx.fillStyle = "#ffd98a";
    ctx.font = "bold 18px Georgia, serif"; ctx.fillText("✦ " + LPC.Scenes.scene(state.scene).title, 16, 26);
    ctx.fillStyle = "#dcecf7"; ctx.font = "italic 15.5px Georgia, serif";
    ctx.fillText("Objective: " + objective.title, 368, 26);
    for (var b = 0; b < L.buttons.length; b++) {
      var btn = L.buttons[b]; var label = btn.id === "sound" ? (ui.muted ? "Sound: Off" : "Sound: On") : btn.label;
      button(ctx, btn.x, btn.y, btn.w, btn.h, label, ui.overlay === btn.id);
    } var panelGrad = ctx.createLinearGradient(0, L.panelY, 0, 720);
    panelGrad.addColorStop(0, "rgba(8,20,34,0.86)"); panelGrad.addColorStop(1, "rgba(5,13,24,0.95)");
    ctx.fillStyle = panelGrad; ctx.fillRect(0, L.panelY, 1280, 720 - L.panelY);
    ctx.fillStyle = "rgba(240,201,120,0.8)"; ctx.fillRect(0, L.panelY, 1280, 2);
    ctx.fillStyle = "rgba(240,201,120,0.25)"; ctx.fillRect(0, L.panelY + 4, 1280, 1);
    panel(ctx, L.dialogue.x, L.dialogue.y, L.dialogue.w, L.dialogue.h, "rgba(10,26,42,0.88)");
    ctx.fillStyle = "#d9a441"; ctx.fillRect(L.dialogue.x, L.dialogue.y + 10, 4, L.dialogue.h - 20);
    ctx.fillStyle = "#ffd98a"; ctx.font = "bold 15px Georgia, serif"; ctx.textAlign = "left";
    ctx.fillText(ui.dialog.speaker, L.dialogue.x + 16, L.dialogue.y + 23);
    ctx.fillStyle = "#f2f7fb"; ctx.font = "18px Georgia, serif";
    wrap(ctx, ui.dialog.text, L.dialogue.x + 16, L.dialogue.y + 48, L.dialogue.w - 32, 23, 2);
    ctx.fillStyle = "#9db8cc"; ctx.font = "bold 13px Georgia, serif"; ctx.textAlign = "left";
    ctx.fillText(ui.selectedItem
      ? "USING: " + LPC.State.ITEMS[ui.selectedItem].name.toUpperCase() + " — click hotspot (Esc cancels)"
      : "INVENTORY —item, then hotspot", L.inv.x + 2, L.inv.y - 2 + 12);
    for (var s = 0; s < L.inv.count; s++) {
      var ix = L.inv.x + s * (L.inv.slot + L.inv.gap), iy = L.inv.y + 16;
      var itemId = state.inventory[s]; rr(ctx, ix, iy, L.inv.slot, 44, 9);
      var slotGrad = ctx.createLinearGradient(0, iy, 0, iy + 44);
      slotGrad.addColorStop(0, itemId && itemId === ui.selectedItem ? "#7a5a1c" : "rgba(30,54,80,0.95)");
      slotGrad.addColorStop(1, itemId && itemId === ui.selectedItem ? "#4e3a10" : "rgba(12,26,42,0.95)");
      ctx.fillStyle = slotGrad; ctx.fill();
      ctx.strokeStyle = itemId && itemId === ui.selectedItem ? "#ffd98a" : "rgba(201,160,90,0.62)";
      ctx.lineWidth = itemId === ui.selectedItem ? 2.4 : 1.3; ctx.stroke();
      rr(ctx, ix + 2.5, iy + 2.5, L.inv.slot - 5, 39, 7);
      ctx.strokeStyle = "rgba(0,0,0,0.42)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = "rgba(255,240,210,0.14)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(ix + 8, iy + 3.5); ctx.lineTo(ix + L.inv.slot - 8, iy + 3.5); ctx.stroke();
      if (itemId) {
        LPC.Art.drawItemIcon(ctx, LPC.State.ITEMS[itemId].icon, ix + L.inv.slot / 2, iy + 15, 25);
        rr(ctx, ix + 3, iy + 29, L.inv.slot - 6, 12.5, 5);
        ctx.fillStyle = "rgba(5,13,24,0.82)"; ctx.fill();
        ctx.strokeStyle = "rgba(201,160,90,0.35)"; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = "#f0e2c4"; ctx.font = "bold 10.5px Georgia, serif"; ctx.textAlign = "center";
        ctx.fillText(LPC.State.ITEMS[itemId].short, ix + L.inv.slot / 2, iy + 38.8);
      } } for (var v = 0; v < VERBS.length; v++) {
      var vx = L.verbs.x + v * (L.verbs.w + L.verbs.gap);
      button(ctx, vx, L.verbs.y, L.verbs.w, L.verbs.h,
             "     " + VERBS[v].label.replace("✦ ", ""), ui.verb === VERBS[v].id);
      verbIcon(ctx, VERBS[v].id, vx + 20, L.verbs.y + L.verbs.h / 2,
               ui.verb === VERBS[v].id ? "#fff6df" : "#ffd98a");
    } if (ui.hoverName && !ui.overlay && ui.mouse.y < L.panelY) {
      ctx.font = "600 15.5px Georgia, serif"; var tw = ctx.measureText(ui.hoverName).width + 30;
      var hx = ui.mouse.x + 22; if (hx + tw > 1272) hx = ui.mouse.x - tw - 22;
      hx = Math.max(8, hx); var hy = Math.max(48, Math.min(L.panelY - 42, ui.mouse.y - 94));
      ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
      rr(ctx, hx, hy, tw, 32, 8); ctx.fillStyle = "rgba(8,22,38,0.88)"; ctx.fill(); ctx.restore();
      ctx.strokeStyle = "rgba(201,160,90,0.68)"; ctx.lineWidth = 1.2; rr(ctx, hx, hy, tw, 32, 8); ctx.stroke();
      ctx.strokeStyle = "rgba(255,240,210,0.16)"; ctx.beginPath();
      ctx.moveTo(hx + 9, hy + 3); ctx.lineTo(hx + tw - 9, hy + 3); ctx.stroke();
      ctx.fillStyle = "#f2e7cd"; ctx.textAlign = "center";
      ctx.fillText(ui.hoverName, hx + tw / 2, hy + 21.5); } if (ui.overlay === "title") drawTitle(ctx, t);
    else if (ui.overlay === "journal") drawJournal(ctx, state, objective);
    else if (ui.overlay === "help") drawHelp(ctx);
    else if (ui.overlay === "win") drawWin(ctx, state, t);
  }
  function overlayBox(ctx, w, h) {
    ctx.fillStyle = "rgba(5,12,22,0.62)"; ctx.fillRect(0, 0, 1280, 720);
    var x = (1280 - w) / 2, y = (720 - h) / 2; panel(ctx, x, y, w, h, "rgba(13,30,48,0.97)");
    return { x: x, y: y, w: w, h: h }; }
  function drawTitle(ctx, t) {
    if (LPC.Art && LPC.Art.drawTitleScene) LPC.Art.drawTitleScene(ctx, t);
    else { ctx.fillStyle = "rgba(5,12,22,0.72)"; ctx.fillRect(0, 0, 1280, 720); }
    if (LPC.FX) LPC.FX.rainTitle(ctx, t);
    var scrim = ctx.createLinearGradient(0, 0, 760, 0); scrim.addColorStop(0, "rgba(4,12,24,0.78)");
    scrim.addColorStop(0.72, "rgba(4,12,24,0.42)"); scrim.addColorStop(1, "rgba(4,12,24,0)");
    ctx.fillStyle = scrim; ctx.fillRect(0, 0, 820, 720);
    ctx.textAlign = "left"; ctx.fillStyle = "#ffd98a"; ctx.font = "bold 20px Georgia, serif";
    ctx.fillText("✦  A POINT-AND-CLICK ADVENTURE  ✦", 64, 92);
    ctx.shadowColor = "rgba(0,0,0,0.65)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
    ctx.fillStyle = "#fff6df"; ctx.font = "bold 64px Georgia, serif";
    ctx.fillText("The Lantern", 60, 162); ctx.fillText("Keeper's Last Tide", 60, 232);
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.fillStyle = "#ffd98a"; ctx.fillRect(64, 254, 150, 4);
    ctx.fillStyle = "#eaf4ff"; ctx.font = "21px Georgia, serif";
    wrap(ctx, "The storm killed the light. The mail boat Alder is in the reef. " +
      "Relight Gullspire before high water — one cat, three rooms, seven small jobs.",
      64, 296, 560, 30, 3); ctx.fillStyle = "#cfe0ee"; ctx.font = "italic 17px Georgia, serif";
    ctx.fillText("First job: read the tide chart.", 64, 404);
    ctx.fillStyle = "#9db8cc"; ctx.font = "16px Georgia, serif";
    ctx.fillText("Click to walk & explore · Smart-click is sensible", 64, 436);
    ctx.fillText("WASD · Tab · Enter · I journal · H hint · M mute", 64, 462);
    var pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
    ctx.save(); ctx.shadowColor = "rgba(255,190,90," + (0.45 + pulse * 0.4) + ")"; ctx.shadowBlur = 26;
    button(ctx, 64, 492, 330, 68, "▶  PLAY — Light the way", true);
    ctx.restore(); ctx.fillStyle = "rgba(220,236,247," + (0.6 + 0.3 * Math.sin(t * 3)) + ")";
    ctx.font = "15px Georgia, serif"; ctx.fillText("sound starts on first click — M mutes · no dead ends", 64, 592);
  }
  function drawJournal(ctx, state, objective) {
    var b = overlayBox(ctx, 620, 500); ctx.textAlign = "left"; ctx.fillStyle = "#ffd98a"; ctx.font = "bold 30px Georgia, serif";
    ctx.fillText("Keeper's Journal", b.x + 42, b.y + 56); ctx.fillStyle = "#fff6df"; ctx.font = "bold 21px Georgia, serif";
    ctx.fillText(objective.title, b.x + 42, b.y + 96); ctx.fillStyle = "#dcecf7"; ctx.font = "italic 17.5px Georgia, serif";
    wrap(ctx, objective.detail, b.x + 42, b.y + 126, b.w - 84, 24, 2);
    ctx.font = "18px Georgia, serif"; objective.checklist.forEach(function (item, i) {
      var y = b.y + 196 + i * 28; ctx.fillStyle = item.done ? "#8fd8a8" : "#9db8cc";
      ctx.fillText(item.done ? "✓" : "○", b.x + 48, y); ctx.fillStyle = item.done ? "#cfe8d8" : "#eaf4ff";
      ctx.fillText(item.label, b.x + 80, y); }); ctx.fillStyle = "#9db8cc"; ctx.font = "italic 15px Georgia, serif";
    ctx.fillText("Esc closes · H asks for a hint", b.x + 42, b.y + b.h - 24);
  }
  function drawHelp(ctx) {
    var b = overlayBox(ctx, 680, 480); ctx.textAlign = "left"; ctx.fillStyle = "#ffd98a"; ctx.font = "bold 30px Georgia, serif";
    ctx.fillText("How to play", b.x + 42, b.y + 56); var rows = [
      ["Mouse", "Click ground to walk. Click a sparkling hotspot to use it."],
      ["Smart-click", "Does the sensible thing: take, open, talk, read."],
      ["Verbs", "Look / Take / Use / Talk buttons (keys 1–5) for classic play."],
      ["Inventory", "Click an item, then click where to use it. Esc cancels."],
      ["Keyboard", "WASD / arrows walk · Tab cycles hotspots · Enter interacts."],
      ["I / H / M", "Journal · Hint (three deepening levels) · Mute."],
      ["No dead ends", "Wrong ideas earn clues. Ask Pell."]
    ]; rows.forEach(function (row, i) {
      var y = b.y + 108 + i * 46; ctx.fillStyle = "#ffd98a"; ctx.font = "bold 18px Georgia, serif";
      ctx.fillText(row[0], b.x + 42, y); ctx.fillStyle = "#eaf4ff"; ctx.font = "17.5px Georgia, serif";
      wrap(ctx, row[1], b.x + 196, y, b.w - 238, 22, 2); }); ctx.fillStyle = "#9db8cc"; ctx.font = "italic 15px Georgia, serif";
    ctx.fillText("Esc closes", b.x + 42, b.y + b.h - 24); }
  function drawWin(ctx, state, t) {
    var b = overlayBox(ctx, 720, 430); ctx.textAlign = "center";
    ctx.fillStyle = "#ffd98a"; ctx.font = "bold 22px Georgia, serif";
    ctx.fillText("✦  GULLSPIRE LIGHT BURNS AGAIN  ✦", 640, b.y + 58);
    ctx.fillStyle = "#fff6df"; ctx.font = "bold 44px Georgia, serif";
    ctx.fillText("The Alder is safe.", 640, b.y + 118); ctx.fillStyle = "#dcecf7"; ctx.font = "19px Georgia, serif";
    wrap(ctx, "The beam sweeps the reef, the mail boat answers with her horn, and somewhere " +
      "below a cat is pretending she did it all. Well kept, keeper — in " + state.moves + " moves.",
      b.x + 70, b.y + 164, b.w - 140, 28, 3); ctx.font = "italic 17px Georgia, serif"; ctx.fillStyle = "#9db8cc";
    ctx.fillText("Thanks for playing.", 640, b.y + 272);
    button(ctx, 640 - 130, b.y + 302, 260, 56, "↻  Play again", true);
    ctx.fillStyle = "rgba(255,217,138," + (0.5 + 0.4 * Math.sin(t * 3)) + ")";
    ctx.font = "15px Georgia, serif"; ctx.fillText("Esc keeps exploring", 640, b.y + 396);
  }
  function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
  function topButtonAt(x, y) {
    for (var i = 0; i < L.buttons.length; i++) if (inRect(x, y, L.buttons[i])) return L.buttons[i].id;
    return null; }
  function verbAt(x, y) {
    for (var v = 0; v < VERBS.length; v++) {
      var r = { x: L.verbs.x + v * (L.verbs.w + L.verbs.gap), y: L.verbs.y, w: L.verbs.w, h: L.verbs.h };
      if (inRect(x, y, r)) return VERBS[v].id;
    } return null; }
  function inventoryAt(x, y, state) {
    for (var s = 0; s < L.inv.count; s++) {
      var r = { x: L.inv.x + s * (L.inv.slot + L.inv.gap), y: L.inv.y + 16, w: L.inv.slot, h: 44 };
      if (inRect(x, y, r)) return state.inventory[s] || null;
    } return null; }
  function overlayButtonAt(x, y, overlay) {
    if (overlay === "title") return inRect(x, y, { x: 64, y: 492, w: 330, h: 68 }) ? "start" : null;
    if (overlay === "win") return inRect(x, y, { x: 510, y: 447, w: 260, h: 56 }) ? "restart" : null;
    return null; } LPC.UI = { draw: draw, LAYOUT: L, VERBS: VERBS, topButtonAt: topButtonAt,
             verbAt: verbAt, inventoryAt: inventoryAt, overlayButtonAt: overlayButtonAt };
})(typeof window !== "undefined" ? window : globalThis);
