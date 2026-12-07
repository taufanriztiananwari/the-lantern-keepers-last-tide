
(function (root) {
  "use strict"; var LPC = root.LPC = root.LPC || {};
  var ITEMS = {
    oil_can:      { name: "Empty oil can",  short: "Oil can",  icon: "can",     blurb: "A dented brass oil can. Empty, and thirsty." },
    oil_can_full: { name: "Full oil can",   short: "Oil can",  icon: "canfull", blurb: "Heavy with lamp oil. It sloshes like a tiny sea." },
    rag:          { name: "Lens rag",       short: "Rag",      icon: "rag",     blurb: "Soft, lint-free, and faintly smelling of lemon." },
    matches:      { name: "Matchbox",       short: "Matches",  icon: "matches", blurb: "Dry matches, kept by the fire where they belong." },
    brass_key:    { name: "Brass key",      short: "Key",      icon: "key",     blurb: "The lamp-room key. Pell was sleeping on its secret." },
    driftwood:    { name: "Driftwood",      short: "Driftwood",icon: "wood",    blurb: "A sturdy, salt-polished lever the tide left behind." },
    crank:        { name: "Winch crank",    short: "Crank",    icon: "crank",   blurb: "The lamp winch crank, rescued from the tide pool." }
  };
  function createState() {
    return {
      scene: "cottage",
      started: false,
      won: false,
      moves: 0,
      inventory: [],
      flags: {
        chartRead: false, catTalked: false, keyRevealed: false,
        crankFreed: false, doorUnlocked: false,
        lensClean: false, oilFilled: false, crankInstalled: false,
        lampLit: false, bellRung: false, gullTalked: false
      },
      taken: {},
      hintStage: "", hintLevel: 0
    }; }
  function has(state, itemId) { return state.inventory.indexOf(itemId) >= 0; }
  function give(state, itemId) {
    if (!has(state, itemId)) state.inventory.push(itemId);
  }
  function remove(state, itemId) {
    var i = state.inventory.indexOf(itemId); if (i >= 0) state.inventory.splice(i, 1);
  }
  function replace(state, fromId, toId) {
    var i = state.inventory.indexOf(fromId); if (i >= 0) state.inventory[i] = toId; else give(state, toId);
  }
  function applyPreset(state, scene, stage) {
    state.started = true; if (scene) state.scene = scene;
    if (stage === "mid") {
      give(state, "oil_can"); give(state, "rag"); give(state, "matches");
      give(state, "brass_key"); give(state, "driftwood");
      state.taken = { oilcan: true, rag: true, matches: true, rug: true, driftwood: true };
      state.flags.chartRead = true; state.flags.catTalked = true; state.flags.keyRevealed = true;
    } else if (stage === "late") {
      give(state, "oil_can_full"); give(state, "rag"); give(state, "matches");
      give(state, "crank"); give(state, "driftwood");
      state.taken = { oilcan: true, rag: true, matches: true, rug: true, driftwood: true, rocks: true };
      state.flags.chartRead = true; state.flags.catTalked = true; state.flags.keyRevealed = true;
      state.flags.crankFreed = true; state.flags.doorUnlocked = true; state.flags.lensClean = true;
    } else if (stage === "won") {
      applyPreset(state, scene || "lamp", "late");
      state.scene = scene || "lamp"; state.flags.oilFilled = true; state.flags.crankInstalled = true;
      state.flags.lampLit = true; state.won = true;
      remove(state, "oil_can_full"); give(state, "oil_can"); remove(state, "crank");
    } return state;
  } LPC.State = {
    ITEMS: ITEMS, createState: createState, has: has,
    give: give, remove: remove, replace: replace, applyPreset: applyPreset
  }; })(typeof window !== "undefined" ? window : globalThis);
