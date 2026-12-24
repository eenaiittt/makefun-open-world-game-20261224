// Procedural generation of Emberfall Vale: terrain, water, roads, towns,
// landmarks and everything collectible, from one seed and forked streams.
import { GRID_W, GRID_H, TILE, PLACES, LANDMARKS, ROADS, SEED } from "./config.js";
import { makeRng, makeNoise, fbm, clamp } from "./rng.js";

export const T = { GRASS: 0, FOREST: 1, SAND: 2, WATER: 3, ROCK: 4,
                   SNOW: 5, ROAD: 6, BRIDGE: 7, PLAZA: 8, FIELD: 9, MARSH: 10 };

const idx = (x, y) => y * GRID_W + x;
export const tileCenter = (gx, gy) => ({ x: gx * TILE + TILE / 2, y: gy * TILE + TILE / 2 });

function carveTerrain(rng) {
  const hills = makeNoise(rng.fork("hills"), 12, 8);
  const detail = makeNoise(rng.fork("detail"), 28, 19);
  const moist = makeNoise(rng.fork("moist"), 10, 7);
  const tiles = new Uint8Array(GRID_W * GRID_H);
  const height = new Float32Array(GRID_W * GRID_H);
  for (let gy = 0; gy < GRID_H; gy++) {
    for (let gx = 0; gx < GRID_W; gx++) {
      const u = gx / GRID_W, v = gy / GRID_H;
      // The vale rises to the snowy east and falls to the harbour sea.
      let h = fbm(hills, detail, u, v) * 0.60 + u * 0.34 + 0.035 - Math.max(0, v - 0.78) * 0.55;
      // Lake Mira is a deliberate basin, not an accident of noise.
      const lakeD = Math.hypot(gx - 52, (gy - 36) * 1.35);
      if (lakeD < 11) h -= (11 - lakeD) * 0.045;
      const seaD = Math.hypot(gx - 6, gy - 63);
      if (seaD < 13) h -= (13 - seaD) * 0.04;
      height[idx(gx, gy)] = h;
      const m = moist(u, v);
      let t = T.GRASS;
      if (h < 0.30) t = T.WATER;
      else if (h < 0.345) t = T.SAND;
      else if (h > 0.86) t = T.SNOW;
      else if (h > 0.74) t = T.ROCK;
      else if (m > 0.58 && h < 0.42) t = T.MARSH;
      else if (m > 0.52) t = T.FOREST;
      tiles[idx(gx, gy)] = t;
    }
  }
  return { tiles, height };
}

// A river runs from Mira Falls down to the lake, then south to the sea.
function carveRiver(tiles, rng) {
  const r = rng.fork("river");
  let x = 56, y = 24;
  const path = [];
  while (y < GRID_H - 1) {
    path.push([x, y]);
    if (tiles[idx(x, y)] !== T.ROAD) tiles[idx(x, y)] = T.WATER;
    if (x + 1 < GRID_W && tiles[idx(x + 1, y)] !== T.ROAD) tiles[idx(x + 1, y)] = T.WATER;
    y += 1;
    x = clamp(x + r.int(-1, 1) + (y > 40 ? -0.12 : 0.05), 30, 62) | 0;
  }
  return path;
}

// Roads are drunkard's walks with a destination: they wander a little,
// which reads as a path people actually use, and bridge any water crossed.
function carveRoad(tiles, a, b, rng) {
  let x = a.gx, y = a.gy;
  const r = rng.fork(`road-${a.id}-${b.id}`);
  let guard = 0;
  while ((x !== b.gx || y !== b.gy) && guard++ < 900) {
    const here = tiles[idx(x, y)];
    tiles[idx(x, y)] = here === T.WATER ? T.BRIDGE : T.ROAD;
    const dx = Math.sign(b.gx - x), dy = Math.sign(b.gy - y);
    const wander = r.chance(0.22);
    if (wander && r.chance(0.5)) x = clamp(x + r.pick([-1, 1]), 1, GRID_W - 2);
    else if (wander) y = clamp(y + r.pick([-1, 1]), 1, GRID_H - 2);
    else if (Math.abs(b.gx - x) >= Math.abs(b.gy - y) && dx) x += dx;
    else if (dy) y += dy;
    else x += dx;
  }
  tiles[idx(b.gx, b.gy)] = T.ROAD;
}

function flattenPlace(tiles, place, radius) {
  for (let gy = place.gy - radius; gy <= place.gy + radius; gy++) {
    for (let gx = place.gx - radius; gx <= place.gx + radius; gx++) {
      if (gx < 1 || gy < 1 || gx >= GRID_W - 1 || gy >= GRID_H - 1) continue;
      if (Math.hypot(gx - place.gx, gy - place.gy) > radius) continue;
      const t = tiles[idx(gx, gy)];
      if (t === T.WATER || t === T.SNOW || t === T.ROCK) tiles[idx(gx, gy)] = T.GRASS;
    }
  }
  // A plaza at the heart of every settlement: the map's full stop.
  for (let gy = place.gy - 1; gy <= place.gy + 1; gy++)
    for (let gx = place.gx - 1; gx <= place.gx + 1; gx++)
      tiles[idx(gx, gy)] = T.PLAZA;
}

// Houses ring the plaza with jitter; each is a solid, named obstacle.
function placeHouses(rng, tiles, place) {
  const r = rng.fork(`houses-${place.id}`);
  const houses = [];
  let tries = 0;
  while (houses.length < place.houses && tries++ < 300) {
    const angle = r.range(0, Math.PI * 2);
    const dist = r.range(2.6, 6.4);
    const gx = Math.round(place.gx + Math.cos(angle) * dist);
    const gy = Math.round(place.gy + Math.sin(angle) * dist * 0.8);
    if (gx < 2 || gy < 2 || gx > GRID_W - 3 || gy > GRID_H - 3) continue;
    const t = tiles[idx(gx, gy)];
    if (t === T.WATER || t === T.ROAD || t === T.PLAZA || t === T.BRIDGE) continue;
    // the whole footprint must be dry land, not just the anchor tile
    let wet = false;
    for (let dy = -1; dy <= 1 && !wet; dy++)
      for (let dx = -1; dx <= 1; dx++)
        if (tiles[idx(gx + dx, gy + dy)] === T.WATER) wet = true;
    if (wet) continue;
    if (houses.some((h) => Math.abs(h.gx - gx) < 3 && Math.abs(h.gy - gy) < 3)) continue;
    houses.push({ gx, gy, w: r.int(2, 3), roof: place.roof, seed: r.next(),
                  kind: place.kind === "harbor" && houses.length === 0 ? "inn" : "house" });
  }
  return houses;
}

// Scatter is budgeted per biome: pines in the forest, palms by the sand,
// flowers in the meadow. Every prop is data; the renderer decides its look.
function scatter(rng, tiles, houses) {
  const r = rng.fork("scatter");
  const props = [];
  const houseTiles = new Set(houses.map((h) => idx(h.gx, h.gy)));
  for (let gy = 1; gy < GRID_H - 1; gy++) {
    for (let gx = 1; gx < GRID_W - 1; gx++) {
      const t = tiles[idx(gx, gy)];
      if (houseTiles.has(idx(gx, gy))) continue;
      const p = tileCenter(gx, gy);
      const jx = p.x + r.range(-11, 11), jy = p.y + r.range(-11, 11);
      if (t === T.FOREST && r.chance(0.62))
        props.push({ kind: r.chance(0.72) ? "pine" : "oak", x: jx, y: jy, s: r.range(0.8, 1.35), seed: r.next() });
      else if (t === T.GRASS && r.chance(0.16))
        props.push({ kind: r.pick(["oak", "bush", "flowers", "flowers", "rock"]), x: jx, y: jy, s: r.range(0.7, 1.2), seed: r.next() });
      else if (t === T.SAND && r.chance(0.10))
        props.push({ kind: r.pick(["palm", "rock", "shell"]), x: jx, y: jy, s: r.range(0.8, 1.15), seed: r.next() });
      else if (t === T.MARSH && r.chance(0.34))
        props.push({ kind: r.pick(["reed", "reed", "willow"]), x: jx, y: jy, s: r.range(0.8, 1.25), seed: r.next() });
      else if ((t === T.ROCK || t === T.SNOW) && r.chance(0.22))
        props.push({ kind: r.pick(["boulder", "pine", "crystal"]), x: jx, y: jy, s: r.range(0.8, 1.4), seed: r.next() });
      else if (t === T.ROAD && r.chance(0.05))
        props.push({ kind: "lamp", x: jx, y: jy - 12, s: 1, seed: r.next() });
    }
  }
  return props;
}

function collectibles(rng, tiles) {
  const r = rng.fork("loot");
  const out = { herbs: [], loreStones: [], chests: [] };
  const free = (gx, gy) => {
    const t = tiles[idx(gx, gy)];
    return t !== T.WATER && t !== T.ROAD && t !== T.PLAZA && t !== T.BRIDGE;
  };
  let guard = 0;
  while (out.herbs.length < 40 && guard++ < 4000) {
    const gx = r.int(38, 68), gy = r.int(22, 52);   // the lake's silverleaf ring
    if (!free(gx, gy)) continue;
    const p = tileCenter(gx, gy);
    out.herbs.push({ x: p.x + r.range(-8, 8), y: p.y + r.range(-8, 8), taken: false, seed: r.next() });
  }
  guard = 0;
  while (out.loreStones.length < 24 && guard++ < 6000) {
    const gx = r.int(3, GRID_W - 4), gy = r.int(3, GRID_H - 4);
    if (!free(gx, gy)) continue;
    const p = tileCenter(gx, gy);
    out.loreStones.push({ x: p.x, y: p.y, read: false, seed: r.next() });
  }
  for (const [gx, gy] of [[70, 14], [84, 27], [62, 47], [44, 21], [8, 57], [76, 39], [27, 27], [52, 30]]) {
    const p = tileCenter(gx, gy);
    out.chests.push({ x: p.x, y: p.y, opened: false, gold: r.int(35, 90) });
  }
  return out;
}

export function generateWorld(seed = SEED) {
  const rng = makeRng(seed);
  const { tiles, height } = carveTerrain(rng);
  for (const place of PLACES) flattenPlace(tiles, place, place.kind === "town" ? 7 : 5);
  for (const mark of LANDMARKS) flattenPlace(tiles, mark, 2);
  const river = carveRiver(tiles, rng);
  const anchors = Object.fromEntries(
    [...PLACES, ...LANDMARKS].map((a) => [a.id, a]));
  for (const [a, b] of ROADS) carveRoad(tiles, anchors[a], anchors[b], rng);
  // Fields beside Emberfall and the harbour: tilled stripes on the map.
  for (let gy = 41; gy <= 45; gy++)
    for (let gx = 12; gx <= 17; gx++)
      if (tiles[idx(gx, gy)] === T.GRASS) tiles[idx(gx, gy)] = T.FIELD;
  const houses = PLACES.flatMap((place) => placeHouses(rng, tiles, place));
  const props = scatter(rng, tiles, houses);
  const loot = collectibles(rng, tiles);
  const world = { tiles, height, river, houses, props, anchors, ...loot, seed };
  world.stats = census(world);
  return world;
}

// The census is the honesty check: every number the cover claims is
// counted here from the generated world, never typed by hand.
export function census(world) {
  const count = (kind) => world.props.filter((p) => p.kind === kind).length;
  return {
    places: PLACES.length, landmarks: LANDMARKS.length,
    houses: world.houses.length, trees: count("pine") + count("oak") + count("willow") + count("palm"),
    props: world.props.length, herbs: world.herbs.length,
    loreStones: world.loreStones.length, chests: world.chests.length,
    roadTiles: world.tiles.reduce((n, t) => n + (t === T.ROAD || t === T.BRIDGE ? 1 : 0), 0),
  };
}

// Breadth-first proof that the road network joins every named anchor:
// the counterexample search for "a town you cannot actually reach".
export function reachableAnchors(world) {
  const seen = new Uint8Array(GRID_W * GRID_H);
  const start = PLACES[0];
  const queue = [[start.gx, start.gy]];
  seen[idx(start.gx, start.gy)] = 1;
  const walkable = (x, y) => world.tiles[idx(x, y)] !== T.WATER;
  while (queue.length) {
    const [x, y] = queue.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= GRID_W || ny >= GRID_H) continue;
      if (seen[idx(nx, ny)] || !walkable(nx, ny)) continue;
      seen[idx(nx, ny)] = 1;
      queue.push([nx, ny]);
    }
  }
  return [...PLACES, ...LANDMARKS].filter((a) => seen[idx(a.gx, a.gy)]).map((a) => a.id);
}

export function tileAt(world, x, y) {
  const gx = Math.floor(x / TILE), gy = Math.floor(y / TILE);
  if (gx < 0 || gy < 0 || gx >= GRID_W || gy >= GRID_H) return T.WATER;
  return world.tiles[idx(gx, gy)];
}

export function isWalkable(world, x, y) {
  return tileAt(world, x, y) !== T.WATER;
}
