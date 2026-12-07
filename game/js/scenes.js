
(function (root) {
  "use strict"; var LPC = root.LPC = root.LPC || {};
  function hs(id, name, x, y, w, h, sx, sy, smart) {
    return { id: id, name: name, x: x, y: y, w: w, h: h,
             stand: { x: sx, y: sy }, smart: smart || "use" };
  } var SCENES = {
    cottage: {
      title: "Keeper's Cottage",
      walk: { x1: 90, y1: 468, x2: 1190, y2: 582 },
      spawn: { x: 640, y: 545 },
      hotspots: [
        hs("window",   "Window & the dark sea", 118, 92, 238, 212, 240, 528, "look"),
        hs("books",    "Keeper's logbooks",     58, 330, 118, 150, 150, 548, "look"),
        hs("cat",      "Pell the cat",          292, 348, 168, 152, 398, 556, "talk"),
        hs("chart",    "Tide chart table",      452, 322, 216, 128, 560, 548, "look"),
        hs("rug",      "Woven rug",             478, 502, 292, 66, 624, 572, "look"),
        hs("rag",      "Lens rag on a hook",    688, 292, 84, 124, 730, 540, "take"),
        hs("oilcan",   "Oil can on the shelf",  796, 138, 150, 118, 872, 528, "take"),
        hs("matches",  "Matchbox on the mantel",958, 208, 128, 58, 1022, 548, "take"),
        hs("fireplace","Fireplace",             928, 272, 252, 212, 1030, 556, "look"),
        hs("door_out", "Door to the cliff path",1166, 176, 92, 308, 1186, 548, "use")
      ]
    },
    cliff: {
      title: "Cliff Path & Tide Pools",
      walk: { x1: 70, y1: 452, x2: 1210, y2: 582 },
      spawn: { x: 220, y: 545 },
      hotspots: [
        hs("sea",        "The mail boat Alder",  452, 108, 400, 176, 650, 522, "look"),
        hs("cottage_door","Cottage door",        78, 292, 122, 204, 178, 550, "use"),
        hs("gull",       "A very serious gull",  212, 318, 96, 176, 268, 552, "talk"),
        hs("driftwood",  "Driftwood",            318, 502, 178, 54, 408, 568, "take"),
        hs("rocks",      "Tide-pool rocks",      512, 452, 248, 112, 636, 566, "use"),
        hs("signpost",   "Weathered signpost",   782, 318, 92, 164, 828, 550, "look"),
        hs("barrel",     "Lamp-oil barrel",      884, 382, 112, 148, 940, 556, "use"),
        hs("bell",       "Fog bell",             1012, 402, 78, 112, 1050, 556, "use"),
        hs("lamp_door",  "Lighthouse door",      1102, 300, 126, 224, 1158, 552, "use")
      ]
    },
    lamp: {
      title: "Gullspire Lamp Room",
      walk: { x1: 80, y1: 458, x2: 1200, y2: 582 },
      spawn: { x: 240, y: 550 },
      hotspots: [
        hs("stairs",  "Stairs down",            76, 386, 142, 188, 168, 556, "use"),
        hs("winch",   "Winch & crank socket",   252, 366, 186, 146, 348, 558, "use"),
        hs("lamp",    "The great lamp",         586, 216, 112, 128, 642, 552, "use"),
        hs("lens",    "Fresnel lens",           462, 104, 360, 336, 642, 556, "use"),
        hs("reservoir","Oil reservoir",         856, 352, 156, 142, 932, 558, "use"),
        hs("window_lamp","Window & the Alder",  1036, 104, 196, 238, 1124, 548, "look"),
        hs("tube",    "Speaking tube",          1086, 372, 92, 132, 1128, 558, "talk")
      ]
    } };
  function scene(id) { return SCENES[id]; }
  function hotspot(sceneId, hotspotId) {
    var list = SCENES[sceneId].hotspots;
    for (var i = 0; i < list.length; i++) if (list[i].id === hotspotId) return list[i];
    return null; }
  function hit(sceneId, x, y) {
    var list = SCENES[sceneId].hotspots, best = null, bestArea = Infinity;
    for (var i = 0; i < list.length; i++) {
      var h = list[i]; if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
        var area = h.w * h.h; if (area < bestArea) { best = h; bestArea = area; }
      } }
    return best; }
  function clampWalk(sceneId, x, y) {
    var w = SCENES[sceneId].walk; return {
      x: Math.max(w.x1, Math.min(w.x2, x)),
      y: Math.max(w.y1, Math.min(w.y2, y))
    }; }
  LPC.Scenes = { SCENES: SCENES, scene: scene, hotspot: hotspot, hit: hit, clampWalk: clampWalk };
})(typeof window !== "undefined" ? window : globalThis);
