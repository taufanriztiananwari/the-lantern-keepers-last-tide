
(function (root) {
  "use strict"; var LPC = root.LPC = root.LPC || {}; if (typeof document === "undefined") return;
  var canvas = document.getElementById("game"); var ctx = canvas.getContext("2d"); var state = LPC.State.createState();
  var ui = {
    verb: "smart", selectedItem: null, overlay: "title", muted: false,
    hover: null, hoverName: "", mouse: { x: 640, y: 360 }, tabIndex: -1,
    fade: 0, time: 0,
    dialog: { speaker: "Mira", text: "The storm took the light an hour ago. The Alder is out there in the dark — and Gullspire is mine to relight." }
  }; var player = { x: 640, y: 545, tx: 640, ty: 545, facing: 1, phase: 0, moving: false,
                 pending: null, speed: 0, settle: 0, poseHold: false, pose: null };
  var keys = {}, stepTimer = 0; var PRESET_DIALOG = {
    cottage: { speaker: "Pell", text: "Mrrp. (Pell looks at the rug. Then at you. Then, pointedly, at the rug again.)" },
    cliff: { speaker: "Mira", text: "There's the winch crank, wedged in the tide-pool rocks. Driftwood should lever it free." },
    lamp: { speaker: "Mira", text: "Lens clean and shining. Fill the reservoir, fit the crank — then one small match." },
    won: { speaker: "Mira", text: "It burns! The beam is sweeping the reef and the Alder is answering her horn. Safe — she's safe!" }
  };
  function applyQuery() {
    var q = new URLSearchParams(root.location ? root.location.search : "");
    if (!q.has("scene") && !q.has("stage") && !q.has("shot")) return;
    var scene = q.get("scene") || "cottage"; var stage = q.get("stage") || "mid";
    LPC.State.applyPreset(state, scene, stage); ui.overlay = q.get("overlay") || null;
    ui.dialog = (stage === "won" ? PRESET_DIALOG.won : PRESET_DIALOG[state.scene]) || ui.dialog;
    LPC.Audio.setScene(state.scene); var spawn = LPC.Scenes.scene(state.scene).spawn;
    player.x = player.tx = Number(q.get("x")) || spawn.x + 130;
    player.y = player.ty = Number(q.get("y")) || spawn.y; var hoverId = q.get("hover"); if (hoverId) {
      var h = LPC.Scenes.hotspot(state.scene, hoverId); if (h) { ui.hover = h; ui.hoverName = h.name;
               ui.mouse = { x: h.x + h.w / 2, y: h.y + h.h / 2 }; }
    } if (q.get("item") && LPC.State.has(state, q.get("item"))) ui.selectedItem = q.get("item");
    if (q.get("flash")) ui.time = 4.18;
    if (q.get("pose")) {
      player.pose = q.get("pose"); player.poseHold = true; player.phase = Number(q.get("phase")) || 2.2;
      player.moving = player.pose === "walk"; } var focus = ui.hover
      ? { x: ui.hover.x + ui.hover.w / 2, y: ui.hover.y + ui.hover.h / 2 }
      : { x: player.x, y: player.y - 90 }; LPC.FX.seedShot(focus.x, focus.y,
      "Objective: " + LPC.Puzzles.objective(state).title); if (stage === "won") LPC.FX.confetti();
  }
  function say(speaker, text) { ui.dialog = { speaker: speaker, text: text }; }
  function interact(hotspot, verb, itemId) {
    var beforeObjective = LPC.Puzzles.objective(state); var beforeItems = state.inventory.slice();
    var result = LPC.Puzzles.interact(state, hotspot.id, verb, itemId);
    say(result.speaker, result.message); LPC.Audio.play(result.travel ? "travel" : result.sound);
    var hx = hotspot.x + hotspot.w / 2, hy = hotspot.y + hotspot.h / 2;
    if (result.fail) {
      LPC.FX.shake(3.2); LPC.FX.burst(hx, hy, "#9db8cc", 10, 80);
    } else if (result.changed || result.win) {
      LPC.FX.burst(hx, hy, result.win ? "#ffe9b0" : "#ffd98a", result.win ? 70 : 26, result.win ? 240 : 150);
      LPC.FX.ripple(hx, Math.min(hy + 30, 586), "143,216,168");
    } for (var i = 0; i < state.inventory.length; i++) {
      var gained = state.inventory[i]; if (beforeItems.indexOf(gained) < 0) {
        var slotX = LPC.UI.LAYOUT.inv.x + i * (LPC.UI.LAYOUT.inv.slot + LPC.UI.LAYOUT.inv.gap) + LPC.UI.LAYOUT.inv.slot / 2;
        LPC.FX.flyItem(LPC.State.ITEMS[gained].icon, hx, hy, slotX, LPC.UI.LAYOUT.inv.y + 38);
        LPC.FX.showToast("+ " + LPC.State.ITEMS[gained].name);
      } } if (result.changed || result.travel || result.win) ui.selectedItem = null;
    if (result.travel) {
      state.scene = result.travel; player.x = player.tx = result.spawn.x; player.y = player.ty = result.spawn.y;
      player.pending = null; player.speed = 0; ui.hover = null; ui.hoverName = ""; ui.tabIndex = -1;
      ui.fade = 1; LPC.Audio.setScene(state.scene); LPC.FX.showBanner(LPC.Scenes.scene(state.scene).title);
    } var afterObjective = LPC.Puzzles.objective(state);
    if (!result.travel && afterObjective.stage !== beforeObjective.stage && !result.win) {
      LPC.FX.showBanner("Objective: " + afterObjective.title);
      LPC.Audio.play("banner"); } if (result.win) {
      ui.overlay = "win"; LPC.FX.confetti(); LPC.FX.showBanner("The Alder is safe");
    } return result; }
  function walkTo(x, y, pending) {
    var p = LPC.Scenes.clampWalk(state.scene, x, y); player.tx = p.x; player.ty = p.y; player.pending = pending || null;
    if (Math.abs(p.x - player.x) > 4) player.facing = p.x > player.x ? 1 : -1;
  }
  function goInteract(hotspot) {
    var verb = ui.selectedItem ? "use" : (ui.verb === "smart" ? hotspot.smart : ui.verb);
    var itemId = ui.selectedItem; var dx = hotspot.stand.x - player.x, dy = hotspot.stand.y - player.y;
    if (Math.hypot(dx, dy) < 26) interact(hotspot, verb, itemId);
    else walkTo(hotspot.stand.x, hotspot.stand.y, { hotspot: hotspot, verb: verb, itemId: itemId });
  }
  function resetGame(startNow) {
    state = LPC.State.createState(); ui.verb = "smart"; ui.selectedItem = null; ui.tabIndex = -1;
    ui.hover = null; ui.hoverName = ""; player.x = player.tx = 640; player.y = player.ty = 545; player.pending = null;
    say("Mira", "The storm took the light an hour ago. The Alder is out there in the dark — and Gullspire is mine to relight.");
    ui.overlay = startNow ? null : "title"; ui.fade = startNow ? 1 : 0;
    LPC.Audio.setScene(state.scene); if (startNow) {
      state.started = true; LPC.FX.showBanner("Objective: Read the tide chart");
    } }
  function topAction(id) {
    LPC.Audio.ensure(); if (id === "journal") ui.overlay = ui.overlay === "journal" ? null : "journal";
    else if (id === "help") ui.overlay = ui.overlay === "help" ? null : "help";
    else if (id === "hint") {
      var h = LPC.Puzzles.hint(state); say("Hint " + h.level + " of 3", h.text); LPC.Audio.play("page");
    } else if (id === "sound") {
      ui.muted = LPC.Audio.toggleMute();
      say("Mira", ui.muted ? "Quiet, then. Just the sea and my thoughts." : "Sea, music-box, and a cat somewhere. Home.");
    } }
  function clickAt(x, y) {
    LPC.Audio.ensure(); LPC.FX.ripple(x, y); if (ui.overlay) {
      var ob = LPC.UI.overlayButtonAt(x, y, ui.overlay); if (ob === "start") {
        state.started = true; ui.overlay = null; ui.fade = 1;
        LPC.Audio.setScene(state.scene); LPC.Audio.play("success");
        LPC.FX.burst(x, y, "#ffd98a", 34, 190); LPC.FX.showBanner("Objective: Read the tide chart");
        return; } if (ob === "restart") { resetGame(true); LPC.Audio.play("success"); return; }
      if (ui.overlay === "journal" || ui.overlay === "help") {
        var tb = LPC.UI.topButtonAt(x, y); if (tb) topAction(tb); else ui.overlay = null;
      } return; } var top = LPC.UI.topButtonAt(x, y);
    if (top) { topAction(top); return; }
    var verb = LPC.UI.verbAt(x, y); if (verb) { ui.verb = verb; LPC.Audio.play("click"); return; }
    var item = LPC.UI.inventoryAt(x, y, state); if (item) {
      if (ui.selectedItem && ui.selectedItem !== item) {
        var r = LPC.Puzzles.combine(state, ui.selectedItem, item);
        say(r.speaker, r.message); LPC.Audio.play(r.sound);
        if (r.fail) { LPC.FX.shake(2.6); LPC.FX.burst(x, y, "#9db8cc", 10, 80); }
        ui.selectedItem = null; } else if (ui.selectedItem === item) ui.selectedItem = null;
      else {
        ui.selectedItem = item; say(LPC.State.ITEMS[item].name, LPC.State.ITEMS[item].blurb + " Now click where to use it.");
        LPC.Audio.play("click"); } return; }
    if (y >= LPC.UI.LAYOUT.panelY || y <= LPC.UI.LAYOUT.topH) return;
    var hotspot = LPC.Scenes.hit(state.scene, x, y); if (hotspot) goInteract(hotspot);
    else { ui.selectedItem = ui.selectedItem; walkTo(x, y, null); }
  }
  function canvasPos(ev) {
    var r = canvas.getBoundingClientRect(); return { x: (ev.clientX - r.left) * 1280 / r.width,
             y: (ev.clientY - r.top) * 720 / r.height }; } canvas.addEventListener("pointermove", function (ev) {
    var p = canvasPos(ev); ui.mouse = p; if (ui.overlay || p.y >= LPC.UI.LAYOUT.panelY) { ui.hover = null; ui.hoverName = ""; return; }
    ui.hover = LPC.Scenes.hit(state.scene, p.x, p.y); ui.hoverName = ui.hover
      ? (ui.selectedItem ? "Use " + LPC.State.ITEMS[ui.selectedItem].short + " on " + ui.hover.name
         : (ui.verb === "smart" ? "" : ui.verb[0].toUpperCase() + ui.verb.slice(1) + " ") + ui.hover.name)
      : ""; canvas.style.cursor = ui.hover ? "pointer" : "crosshair";
  }); canvas.addEventListener("pointerdown", function (ev) {
    canvas.focus(); var p = canvasPos(ev); ui.mouse = p; clickAt(p.x, p.y);
  }); canvas.addEventListener("contextmenu", function (ev) {
    ev.preventDefault(); ui.selectedItem = null; ui.verb = "smart";
  });
  function keyAction(key) {
    LPC.Audio.ensure(); var k = key.toLowerCase(); if (k === "escape") {
      if (ui.overlay && ui.overlay !== "title") ui.overlay = null;
      ui.selectedItem = null; return; } if (ui.overlay === "title" && (k === "enter" || k === " ")) { clickAt(229, 526); return; }
    if (ui.overlay === "win" && k === "enter") { clickAt(640, 475); return; }
    if (k === "i") topAction("journal");
    else if (k === "h") topAction("hint");
    else if (k === "m") topAction("sound");
    else if (k >= "1" && k <= "5") ui.verb = LPC.UI.VERBS[Number(k) - 1].id;
    else if (k === "tab") {
      var spots = LPC.Scenes.scene(state.scene).hotspots; ui.tabIndex = (ui.tabIndex + 1) % spots.length;
      ui.hover = spots[ui.tabIndex]; ui.hoverName = ui.hover.name;
      ui.mouse = { x: ui.hover.x + ui.hover.w / 2, y: ui.hover.y + ui.hover.h / 2 };
    } else if ((k === "enter" || k === " ") && ui.hover && !ui.overlay) goInteract(ui.hover);
  } root.addEventListener("keydown", function (ev) {
    if (["Tab", " ", "ArrowUp", "ArrowDown"].indexOf(ev.key) >= 0) ev.preventDefault();
    keys[ev.key.toLowerCase()] = true; if (!ev.repeat) keyAction(ev.key);
  }); root.addEventListener("keyup", function (ev) { keys[ev.key.toLowerCase()] = false; });
  var thunderCycle = -1;
  function update(dt) {
    ui.time += dt; LPC.FX.update(dt, ui.time);
    var cycle = Math.floor(ui.time / 9); if (cycle !== thunderCycle && LPC.Art.flashAt(ui.time) > 0.05 &&
        state.scene !== "cottage" && state.started) {
      thunderCycle = cycle; LPC.Audio.play("thunder"); } if (ui.fade > 0) ui.fade = Math.max(0, ui.fade - dt * 1.7);
    if (player.settle > 0) player.settle = Math.max(0, player.settle - dt * 2.1);
    if (ui.overlay === "title") { player.moving = false; return; }
    if (player.poseHold) { player.moving = player.pose === "walk"; return; }
    var vx = 0, vy = 0; if (keys["a"] || keys["arrowleft"]) vx -= 1;
    if (keys["d"] || keys["arrowright"]) vx += 1;
    if (keys["w"] || keys["arrowup"]) vy -= 1;
    if (keys["s"] || keys["arrowdown"]) vy += 1;
    if (vx || vy) {
      player.pending = null; player.speed += (262 - player.speed) * Math.min(1, dt * 6.5);
      var ox = player.x, oy = player.y; var p = LPC.Scenes.clampWalk(state.scene,
        player.x + vx * player.speed * dt, player.y + vy * player.speed * 0.66 * dt);
      player.x = player.tx = p.x; player.y = player.ty = p.y;
      if (vx) player.facing = vx > 0 ? 1 : -1;
      player.moving = true; player.phase += Math.hypot(player.x - ox, player.y - oy) / 17.5;
    } else {
      var dx = player.tx - player.x, dy = player.ty - player.y;
      var dist = Math.hypot(dx, dy); if (dist > 3) {
        var want = Math.min(302, 86 + dist * 1.55); player.speed += (want - player.speed) * Math.min(1, dt * 7);
        var step = Math.min(player.speed * dt, dist); player.x += dx / dist * step; player.y += dy / dist * step;
        player.moving = true; player.phase += step / 17.5; if (Math.abs(dx) > 4) player.facing = dx > 0 ? 1 : -1;
      } else {
        if (player.moving) player.settle = 1;
        player.moving = false; player.speed = 0; if (player.pending) {
          var pend = player.pending; player.pending = null;
          interact(pend.hotspot, pend.verb, pend.itemId); } }
    } if (player.moving) {
      stepTimer -= dt; if (stepTimer <= 0) { stepTimer = 0.34; LPC.Audio.play("step"); }
    } }
  function render(t) {
    var off = LPC.FX.shakeOffset(t); ctx.save(); ctx.translate(off.x, off.y); if (ui.overlay === "title") {
      LPC.UI.draw(ctx, state, ui, t); } else {
      LPC.Art.drawScene(ctx, state, t); if (ui.hover && !ui.overlay) LPC.Art.highlight(ctx, ui.hover, t);
      var scale = Math.max(1.0, Math.min(1.42, 1.0 + (player.y - 452) / 130 * 0.42));
      LPC.Art.drawMira(ctx, player.x, player.y, scale, player.facing, player.phase, player.moving, t, {
        wind: player.pose === "wind" ? 1.3 : state.scene === "cliff" ? 1.12 :
              state.scene === "cottage" ? 0.34 : 0.55,
        mood: state.flags.lampLit ? "won" : "storm", settle: player.settle
      }); LPC.Art.drawForeground(ctx, state, t); LPC.FX.draw(ctx, state, t); LPC.UI.draw(ctx, state, ui, t);
    } ctx.restore(); if (ui.fade > 0) {
      ctx.fillStyle = "rgba(3,8,16," + (ui.fade * 0.88) + ")";
      ctx.fillRect(0, 0, 1280, 720); } } var last = 0;
  function frame(now) {
    var dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now; update(dt); render(ui.time); root.requestAnimationFrame(frame); }
  applyQuery(); LPC.Game = { state: function () { return state; }, ui: ui, player: player,
               clickAt: clickAt, keyAction: keyAction, update: update,
               render: render, resetGame: resetGame, interact: interact };
  render(0); if (root.requestAnimationFrame) root.requestAnimationFrame(frame);
})(typeof window !== "undefined" ? window : globalThis);
