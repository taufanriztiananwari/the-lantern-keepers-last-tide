
(function (root) {
  "use strict"; var LPC = root.LPC = root.LPC || {};
  var S = function () { return LPC.State; };
  function res(message, opts) {
    opts = opts || {}; return { message: message, speaker: opts.speaker || "Mira",
             sound: opts.sound || "click", travel: opts.travel || null,
             spawn: opts.spawn || null, win: !!opts.win, changed: !!opts.changed,
             fail: !!opts.fail }; }
  function missingLampParts(state) {
    var m = []; if (!state.flags.lensClean) m.push("the lens is filmed with storm salt");
    if (!state.flags.oilFilled) m.push("the reservoir is dry");
    if (!state.flags.crankInstalled) m.push("the winch has no crank to turn the lens");
    return m; }
  function takeItem(state, hotspotId, itemId, message) {
    if (state.taken[hotspotId]) return res("Already in my bag. A keeper travels prepared.");
    state.taken[hotspotId] = true; S().give(state, itemId);
    return res(message, { sound: "pickup", changed: true });
  }
  function useItem(state, id, item) {
    var f = state.flags, has = S().has; if (id === "rocks" && item === "driftwood") {
      if (f.crankFreed) return res("The rocks have given up their secret already.");
      f.crankFreed = true; state.taken.rocks = true; S().give(state, "crank");
      return res("Lever, breathe, heave — the driftwood pries the rocks apart and the winch crank pops free. Got it!", { sound: "success", changed: true });
    } if (id === "barrel" && item === "oil_can") {
      S().replace(state, "oil_can", "oil_can_full");
      return res("Glug, glug, glug. The can fills with golden lamp oil, right to the brim.", { sound: "pour", changed: true });
    } if (id === "barrel" && item === "oil_can_full")
      return res("It's already full. Any more and I'll be wearing the rest.");
    if (id === "lamp_door" && item === "brass_key") {
      if (f.doorUnlocked) return res("Already unlocked. The tower is waiting.");
      f.doorUnlocked = true;
      return res("The brass key turns with a deep, satisfied clunk. The lamp room is open!", { sound: "unlock", changed: true });
    } if (id === "lens" && item === "rag") {
      if (f.lensClean) return res("The lens already shines like bottled moonlight.");
      f.lensClean = true;
      return res("Round and round with the lens rag. Storm salt melts away and every prism sparkles.", { sound: "polish", changed: true });
    } if (id === "reservoir" && item === "oil_can_full") {
      if (f.oilFilled) return res("The reservoir is full. The lamp will burn all night.");
      f.oilFilled = true; S().replace(state, "oil_can_full", "oil_can");
      return res("Oil glugs into the reservoir until the gauge needle kisses FULL. One job done.", { sound: "pour", changed: true });
    } if (id === "reservoir" && item === "oil_can")
      return res("An empty can into an empty reservoir. The barrel on the cliff path can fix the first half of that.");
    if (id === "winch" && item === "crank") {
      if (f.crankInstalled) return res("The crank is seated and ready to turn.");
      f.crankInstalled = true; S().remove(state, "crank");
      return res("The crank slides onto the winch shaft with a perfect, mechanical sigh. It fits!", { sound: "unlock", changed: true });
    } if ((id === "lamp" || id === "lens") && item === "matches") return lightLamp(state);
    if (id === "fireplace" && item === "matches")
      return res("The fire is already doing beautifully. Save the matches for the lamp, Mira.");
    if (id === "cat" && item === "rag")
      return res("Pell accepts the rag as a throne, sits on it for exactly one second, then leaves. Cats.", { speaker: "Mira" });
    if (id === "gull" && item === "matches")
      return res("The gull looks at the matches the way admirals look at weather. No.", { speaker: "Mira" });
    var itemName = S().ITEMS[item] ? S().ITEMS[item].name.toLowerCase() : "that";
    return res("Using the " + itemName + " here would make a fine story and a poor solution. Think, keeper.",
               { sound: "fail", fail: true });
  }
  function lightLamp(state) {
    var missing = missingLampParts(state); if (state.flags.lampLit) return res("It burns! Gullspire is awake again.");
    if (!S().has(state, "matches"))
      return res("A lamp, oil, and no way to light it. The matchbox by the cottage fire — that's the missing spark.",
                 { sound: "fail", fail: true });
    if (missing.length)
      return res("Not yet. First: " + missing.join("; ") + ". Then we strike the match.",
                 { sound: "fail", fail: true });
    state.flags.lampLit = true; state.won = true;
    return res("The match flares, the wick catches, the crank turns the lens — and Gullspire Light throws its beam across the water. Out in the dark, the Alder answers with her horn. Safe. She's safe!", { sound: "win", win: true, changed: true });
  } var LOOK = {
    window: "Black water, white teeth of rock, and the mail boat Alder feeling her way home. Without our light, she'll never thread the reef.",
    books: "Forty years of keepers' handwriting. The last entry, in Uncle Bram's hand: 'Storm took the light. Trust Mira.' No pressure, then.",
    cat: "Pell, senior lighthouse cat, undefeated champion of warm chairs.",
    chart: "The tide chart. High water at midnight — exactly when the Alder reaches the reef. And a note: 'Oil in the cliff barrel. Lens will need a polish after salt weather.'",
    rag: "My lens rag, lemon-scented and lint-free. A dirty lens makes a dim light, and a dim light helps no one.",
    oilcan: "The brass oil can. Empty, of course. The cliff barrel holds the reserve oil.",
    matches: "Dry matches on the mantel. The final spark, once everything else is ready.",
    fireplace: "A good fire, a kettle, and the smell of pine resin. The cottage is doing its half of the job.",
    door_out: "The cliff path: cottage behind me, tide pools below, Gullspire tower ahead.",
    sea: "There she is — the Alder, lanterns swinging, coming home through the reef channel. She needs our beam, and soon.",
    cottage_door: "Home: fire, kettle, cat, and every tool I forgot to bring.",
    gull: "A herring gull with the posture of a harbourmaster. It has seen things. Mostly chips.",
    driftwood: "A salt-polished length of driftwood. Sturdy enough to lever with.",
    rocks: "Tide-pool rocks, slick and stubborn. Something metal glints between them — the winch crank! It's wedged fast.",
    signpost: "'GULLSPIRE LIGHT — mind the third step, it's loose. — B.' Thanks, Uncle Bram.",
    barrel: "The reserve lamp-oil barrel, stencilled KEEP DRY, KEEP FULL, KEEP CALM.",
    bell: "The fog bell. For nights when light alone can't shout loud enough.",
    lamp_door: "The tower door. Locked, as always, against weather and wandering sheep.",
    stairs: "Ninety-one steps down to the cliff path. I counted as a child. Twice.",
    winch: "The winch turns the great lens so the beam sweeps the sea. Its crank socket is empty — the crank must be somewhere.",
    lamp: "The great lamp: wick, mantle and reservoir, waiting for oil and a spark.",
    lens: "The Fresnel lens, a cathedral of glass prisms. Storm salt has filmed it over — it needs a polish before it can shine.",
    reservoir: "The oil reservoir and its brass gauge. The needle rests on EMPTY with theatrical sadness.",
    window_lamp: "From up here the reef looks like a jaw, and the Alder like a brave little toothbrush. Hold on, old girl.",
    tube: "The speaking tube down to the cottage. Generations of keepers have shouted 'kettle's on!' through this."
  };
  function look(state, id) {
    if (id === "rug") {
      if (state.taken.rug) return res("The rug, slightly crooked now. Pell pretends not to notice.");
      if (!state.flags.keyRevealed)
        return res("A woven rug in lighthouse stripes. Pell keeps glancing at it, which for a cat is practically a signed confession.");
      state.taken.rug = true; S().give(state, "brass_key");
      return res("Under the rug: the brass lamp-room key, exactly where Pell 'hid' it. Got it!", { sound: "pickup", changed: true });
    } if (id === "chart" && !state.flags.chartRead) {
      state.flags.chartRead = true; return res(LOOK.chart, { sound: "page", changed: true });
    } if (id === "rocks" && state.flags.crankFreed)
      return res("The tide pool, calm again. A tiny crab applauds with both claws. Probably.");
    if (id === "lens" && state.flags.lensClean)
      return res("Clean prisms, edge to edge. Now it just needs light worth bending.");
    if (id === "reservoir" && state.flags.oilFilled)
      return res("Full to the brim. The gauge needle stands proud.");
    if (id === "winch" && state.flags.crankInstalled)
      return res("Crank seated, gears oiled, ready to turn the lens the moment the lamp is lit.");
    if (id === "lamp_door" && state.flags.doorUnlocked)
      return res("Unlocked and waiting. Ninety-one steps of destiny.");
    return res(LOOK[id] || "Worth a look. Everything here has a story.", { sound: "page" });
  }
  function talk(state, id) {
    var f = state.flags; if (id === "cat") {
      if (!f.catTalked) {
        f.catTalked = true; f.keyRevealed = true;
        return res("Mrrp. (Pell looks at the rug. Then at you. Then, pointedly, at the rug again. Something is hidden under there.)", { speaker: "Pell", sound: "meow", changed: true });
      } return res(catHint(state), { speaker: "Pell", sound: "meow" });
    } if (id === "gull") {
      f.gullTalked = true;
      return res("KAAAH. (Translation: the crank in the tide pool won't move by staring. Bring a lever.)", { speaker: "Gull", sound: "gull", changed: true });
    } if (id === "tube")
      return res("Hellooo down there! …Only my own echo answers, and it sounds smug.", { sound: "echo" });
    if (id === "sea" || id === "window" || id === "window_lamp")
      return res("Hold on, Alder. Your light is coming. I promise.", { sound: "page" });
    return res("I could talk to it, but keepers save their speeches for cats, gulls and ships.");
  }
  function catHint(state) {
    var o = objective(state); return "Mrrrow. (Pell approves of your current plan: " + o.title.toLowerCase() + ".)";
  }
  function take(state, id) {
    switch (id) {
      case "oilcan": return takeItem(state, id, "oil_can", "Got the empty oil can. Now for the cliff barrel.");
      case "rag": return takeItem(state, id, "rag", "Got the lens rag. Lemon-fresh and ready.");
      case "matches": return takeItem(state, id, "matches", "Got the matchbox. Dry and rattling with promise.");
      case "driftwood": return takeItem(state, id, "driftwood", "Got the driftwood. A fine lever, courtesy of the tide.");
      case "rug": return look(state, id); case "rocks":
        if (state.flags.crankFreed) return res("The crank is already in my bag.");
        return res("I pull. The rocks pull back. The crank is wedged — I need leverage, something long and sturdy.");
      case "cat": return res("Pell cannot be taken. Pell permits occasional worship, from a respectful distance.");
      case "gull": return res("Absolutely not. The gull has seniority.");
      default: return res("That stays where it is. A keeper takes tools, not furniture.");
    } }
  function use(state, id) {
    var f = state.flags, has = S().has; switch (id) {
      case "door_out":
        return res("Out into the salt wind, then. Mind the third step.", { sound: "door", travel: "cliff", spawn: { x: 230, y: 548 } });
      case "cottage_door":
        return res("Back to the fire for a moment. Pell will pretend I was gone for years.", { sound: "door", travel: "cottage", spawn: { x: 1100, y: 548 } });
      case "lamp_door":
        if (f.doorUnlocked)
          return res("Up the ninety-one steps, lantern in hand. The lamp room smells of brass and weather.", { sound: "door", travel: "lamp", spawn: { x: 250, y: 552 } });
        if (has(state, "brass_key")) {
          f.doorUnlocked = true;
          return res("Key in, deep clunk, door swings wide. Up we go — ninety-one steps of destiny.", { sound: "unlock", travel: "lamp", spawn: { x: 250, y: 552 }, changed: true });
        } return res("Locked fast. The brass key lives somewhere in the cottage… and Pell knows where.");
      case "stairs":
        return res("Down the winding steps, counting under my breath like always.", { sound: "door", travel: "cliff", spawn: { x: 1090, y: 552 } });
      case "barrel":
        if (has(state, "oil_can")) return useItem(state, id, "oil_can");
        if (has(state, "oil_can_full")) return res("My can is full already. The barrel can rest.");
        return res("Lamp oil, plenty of it — but I need a can to carry it. There's one on the cottage shelf.");
      case "rocks":
        if (f.crankFreed) return res("The pool is peaceful now. The crab has retired from applause.");
        if (has(state, "driftwood")) return useItem(state, id, "driftwood");
        return res("The crank is wedged between the rocks. Bare hands won't shift it — I need a lever. Driftwood, maybe?");
      case "lens":
        if (f.lensClean) return res("Clean and gleaming. It wants light, not more polishing.");
        if (has(state, "rag")) return useItem(state, id, "rag");
        return res("Storm salt all over the prisms. I need my lens rag from the cottage hook.");
      case "reservoir":
        if (f.oilFilled) return res("Full. The gauge agrees, proudly.");
        if (has(state, "oil_can_full")) return useItem(state, id, "oil_can_full");
        return res("Dry as a sermon. Fill the oil can at the cliff barrel, then pour it here.");
      case "winch":
        if (f.crankInstalled) return res("I give the crank a test turn. Gears purr, lens glides. Perfect.");
        if (has(state, "crank")) return useItem(state, id, "crank");
        return res("An empty socket where the crank should be. Last seen… wedged in the tide-pool rocks, I think.");
      case "lamp":
        if (f.lampLit) return res("It burns bright and steady. Gullspire lives.");
        return lightLamp(state); case "bell":
        f.bellRung = true;
        return res("BONG. The fog bell rolls its voice across the water. Somewhere, the Alder's lookout just stood up straighter.", { sound: "bell", changed: true });
      case "fireplace": return res("I warm my hands for exactly ten seconds. Keeper's privilege.");
      case "chart": return look(state, id); case "rug": return look(state, id);
      case "cat": return talk(state, id); case "gull": return talk(state, id);
      case "tube": return talk(state, id); default: return look(state, id);
    } }
  function interact(state, hotspotId, verb, itemId) {
    state.moves++; if (itemId && verb === "use") return useItem(state, hotspotId, itemId);
    if (verb === "look") return look(state, hotspotId);
    if (verb === "take") return take(state, hotspotId);
    if (verb === "talk") return talk(state, hotspotId);
    return use(state, hotspotId); }
  function combine(state, a, b) {
    var pair = [a, b].sort().join("+");
    if (pair === "matches+rag") return res("A burning rag is a torch, and a torch near lamp oil is a headline. No.", { sound: "fail", fail: true });
    if (pair === "driftwood+rag") return res("I could tie the rag to the driftwood, but the lens deserves a gentle hand, not a mop on a stick.", { sound: "fail", fail: true });
    if (pair === "brass_key+oil_can" || pair === "brass_key+oil_can_full")
      return res("Oiling the key? It already turns like it was born in that lock.", { sound: "fail", fail: true });
    return res("Those two refuse to become a third thing. Fair enough.", { sound: "fail", fail: true });
  }
  function objective(state) {
    var f = state.flags, has = S().has; var list = [
      { label: "Read the tide chart", done: f.chartRead },
      { label: "Gather tools in the cottage", done: has(state, "rag") && has(state, "matches") && (has(state, "oil_can") || has(state, "oil_can_full")) },
      { label: "Find the brass key (ask Pell)", done: has(state, "brass_key") || f.doorUnlocked },
      { label: "Free the winch crank", done: f.crankFreed },
      { label: "Fill the oil can", done: has(state, "oil_can_full") || f.oilFilled },
      { label: "Unlock the lamp room", done: f.doorUnlocked },
      { label: "Clean the lens", done: f.lensClean },
      { label: "Fill the reservoir", done: f.oilFilled },
      { label: "Fit the crank", done: f.crankInstalled },
      { label: "Light the great lamp", done: f.lampLit }
    ]; var stage, title, detail;
    if (f.lampLit) { stage = "won"; title = "The Alder is safe"; detail = "Gullspire Light burns again. Well kept, keeper."; }
    else if (!f.chartRead) { stage = "chart"; title = "Read the tide chart"; detail = "The storm killed the light. The chart table will tell me what tonight demands."; }
    else if (!has(state, "rag") || !has(state, "matches") || (!has(state, "oil_can") && !has(state, "oil_can_full"))) {
      stage = "gather"; title = "Gather your tools"; detail = "Oil can from the shelf, lens rag from its hook, matches from the mantel.";
    }
    else if (!has(state, "brass_key") && !f.doorUnlocked) { stage = "key"; title = "Find the brass key"; detail = "The lamp room is locked. Someone small and furry knows where the key sleeps."; }
    else if (!f.crankFreed || (!has(state, "oil_can_full") && !f.oilFilled)) {
      stage = "cliff"; title = "Work the cliff path"; detail = "Free the crank from the tide pool and fill the oil can at the barrel.";
    }
    else if (!f.doorUnlocked) { stage = "unlock"; title = "Unlock the lamp room"; detail = "Brass key, tower door, ninety-one steps."; }
    else if (!f.lensClean || !f.oilFilled || !f.crankInstalled) {
      stage = "prepare"; title = "Prepare the great lamp"; detail = "Clean lens, full reservoir, crank fitted — then the match.";
    }
    else { stage = "light"; title = "Light the great lamp"; detail = "Everything is ready. Strike the match, keeper."; }
    return { stage: stage, title: title, detail: detail, checklist: list };
  } var HINTS = {
    chart: ["Start with the chart table in the cottage — keepers plan before they panic.",
            "Click the tide chart table. Smart-click reads it.",
            "The chart says: oil is in the cliff barrel, and the lens needs polishing."],
    gather: ["Three tools live in this cottage: shelf, hook, and mantel.",
             "Take the oil can (shelf), the lens rag (hook) and the matches (mantel).",
             "Use the Take verb, or just smart-click each item — Mira picks it up."],
    key: ["Pell the cat is guarding a secret. Talk to her.",
          "Talk to Pell, then look at the rug she keeps glancing at.",
          "The brass key is under the woven rug. Click the rug after talking to Pell."],
    cliff: ["Two jobs on the cliff path: the tide pool and the oil barrel.",
            "Take the driftwood and use it on the tide-pool rocks to free the crank. Use the empty oil can on the barrel to fill it.",
            "Select the driftwood in your inventory, then click the rocks. Select the oil can, then click the barrel. Smart-click works too."],
    unlock: ["The tower door wants its brass key.",
             "Select the brass key and click the lighthouse door — or smart-click the door while carrying it.",
             "Then climb: the lamp room is one click through the door."],
    prepare: ["Three preparations: lens, reservoir, winch.",
              "Rag on the lens, full oil can on the reservoir, crank on the winch socket.",
              "Select each item in the inventory, then click its partner. Order doesn't matter."],
    light: ["Everything is ready. One spark to go.",
            "Use the matches on the great lamp.",
            "Select the matchbox, click the lamp, and watch Gullspire wake."],
    won: ["You did it, keeper. The Alder is safe.", "Enjoy the beam.", "Play again from the title screen any time."]
  };
  function hint(state) {
    var o = objective(state); if (state.hintStage !== o.stage) { state.hintStage = o.stage; state.hintLevel = 0; }
    var lines = HINTS[o.stage] || HINTS.chart;
    var line = lines[Math.min(state.hintLevel, lines.length - 1)];
    state.hintLevel = Math.min(state.hintLevel + 1, lines.length - 1);
    return { stage: o.stage, text: line, level: state.hintLevel + 1 };
  } LPC.Puzzles = { interact: interact, combine: combine, objective: objective,
                  hint: hint, missingLampParts: missingLampParts };
})(typeof window !== "undefined" ? window : globalThis);
