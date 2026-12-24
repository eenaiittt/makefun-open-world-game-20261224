// Living things: the hero, the horse, villagers, slimes and wolves,
// and the particles they kick up crossing the vale.
import { PLACES, NPC_NAMES } from "./config.js";
import { isWalkable, tileCenter } from "./world.js";
import { makeRng, clamp, dist2 } from "./rng.js";

export function makePlayer(world) {
  const start = tileCenter(PLACES[0].gx, PLACES[0].gy + 2);
  return {
    x: start.x, y: start.y, vx: 0, vy: 0, facing: 1, aim: 0,
    moving: false, mounted: false, swing: 0, swingCd: 0,
    hp: 100, maxHp: 100, xp: 0, level: 1, gold: 25, herbs: 0,
    hurtCd: 0, name: "Wren the Cartographer",
  };
}

export function makeHorse(world) {
  const p = tileCenter(PLACES[0].gx + 3, PLACES[0].gy + 2);
  return { x: p.x, y: p.y, facing: 1, near: true, name: "Biscuit" };
}

const NPC_COLORS = ["#41618c", "#7a4a6e", "#2e7d74", "#a64b3a", "#c98f2e",
                    "#5c7a3a", "#6e4a2f", "#845ec2", "#b5654d", "#3a6ea5"];
const NPC_HAIR = ["#4a3220", "#222222", "#8a6a42", "#c9c9c9", "#7a3a22"];

export function makeNpcs(world) {
  const rng = makeRng(world.seed + "-npcs");
  const npcs = [];
  NPC_NAMES.forEach((name, i) => {
    const place = PLACES[i % PLACES.length];
    const home = tileCenter(place.gx + rng.int(-4, 4), place.gy + rng.int(-3, 3));
    npcs.push({
      name, x: home.x, y: home.y, homeX: home.x, homeY: home.y,
      tx: home.x, ty: home.y, wait: rng.range(0, 3), moving: false,
      color: NPC_COLORS[i % NPC_COLORS.length],
      hair: NPC_HAIR[i % NPC_HAIR.length],
      hat: i % 3 === 0, seed: rng.next(), questMark: false,
      line: [
        "Roads here remember every foot that trusts them.",
        "The beacons have been dark since the autumn storms.",
        "Silverleaf by the lake, if your boots do not mind the marsh.",
        "Mind the slimes near the mine; they bounce first, ask later.",
        "From Frostpeak you can see the whole vale deciding to be beautiful.",
        "The Dragon statue? Old Tam swears one eye still glows.",
      ][i % 6],
    });
  });
  return npcs;
}

export function makeEnemies(world) {
  const rng = makeRng(world.seed + "-foes");
  const enemies = [];
  const spawn = (kind, gx, gy, hp) => {
    const p = tileCenter(gx, gy);
    enemies.push({ kind, x: p.x + rng.range(-30, 30), y: p.y + rng.range(-30, 30),
                   homeX: p.x, homeY: p.y, hp, maxHp: hp, facing: 1,
                   seed: rng.next(), hop: rng.range(0, 2), biteCd: 0 });
  };
  for (let i = 0; i < 9; i++) spawn("slime", 62 + rng.int(-4, 4), 50 + rng.int(-3, 4), 34);
  for (let i = 0; i < 6; i++) spawn("slime", 70 + rng.int(-5, 5), 16 + rng.int(-3, 3), 40);
  for (let i = 0; i < 7; i++) spawn("wolf", 40 + rng.int(-8, 8), 14 + rng.int(-3, 4), 46);
  for (let i = 0; i < 5; i++) spawn("wolf", 80 + rng.int(-4, 5), 36 + rng.int(-4, 5), 52);
  return enemies;
}

// Movement with weight: velocity eases toward intent, water and house
// walls refuse passage, and the horse is simply faster everywhere.
export function moveHero(game, input, dt) {
  const p = game.player;
  const speed = p.mounted ? 340 : input.run ? 245 : 168;
  const len = Math.hypot(input.mx, input.my) || 1;
  const tx = (input.mx / len) * (input.mx || input.my ? speed : 0);
  const ty = (input.my / len) * (input.mx || input.my ? speed : 0);
  const ease = p.mounted ? 3.2 : 7;
  p.vx += (tx - p.vx) * Math.min(1, ease * dt);
  p.vy += (ty - p.vy) * Math.min(1, ease * dt);
  const tryMove = (nx, ny) => {
    if (!isWalkable(game.world, nx, ny + 10)) return false;
    for (const h of game.world.houses) {
      const hx = h.gx * 32 + 16, hy = h.gy * 32 + 30;
      if (Math.abs(nx - hx) < h.w * 16 && ny > hy - 40 && ny < hy + 8) return false;
    }
    p.x = nx; p.y = ny;
    return true;
  };
  tryMove(p.x + p.vx * dt, p.y) || tryMove(p.x, p.y + p.vy * dt);
  tryMove(p.x, p.y + p.vy * dt);
  p.x = clamp(p.x, 24, 3072 - 24);
  p.y = clamp(p.y, 24, 2048 - 24);
  p.moving = Math.hypot(p.vx, p.vy) > 24;
  if (Math.abs(p.vx) > 12) p.facing = Math.sign(p.vx);
  p.swing = Math.max(0, p.swing - dt);
  p.swingCd = Math.max(0, p.swingCd - dt);
  p.hurtCd = Math.max(0, p.hurtCd - dt);
  if (p.mounted) {
    game.horse.x = p.x; game.horse.y = p.y; game.horse.facing = p.facing;
    if (p.moving && Math.random() < 0.55)
      spawnParticle(game, p.x - p.facing * 22, p.y + 12, "rgba(210,190,150,0.8)", 4.5, 0.7);
  } else if (p.moving && Math.random() < 0.2) {
    spawnParticle(game, p.x, p.y + 13, "rgba(200,205,170,0.7)", 3, 0.5);
  }
}

export function updateNpcs(game, dt) {
  for (const npc of game.npcs) {
    npc.wait -= dt;
    const dx = npc.tx - npc.x, dy = npc.ty - npc.y;
    const d = Math.hypot(dx, dy);
    if (d < 6) {
      npc.moving = false;
      if (npc.wait <= 0) {
        npc.tx = npc.homeX + (Math.random() - 0.5) * 260;
        npc.ty = npc.homeY + (Math.random() - 0.5) * 180;
        npc.wait = 1.5 + Math.random() * 3.5;
      }
    } else {
      npc.moving = true;
      const step = 52 * dt;
      const nx = npc.x + (dx / d) * step, ny = npc.y + (dy / d) * step;
      if (isWalkable(game.world, nx, ny + 10)) { npc.x = nx; npc.y = ny; }
      else { npc.tx = npc.homeX; npc.ty = npc.homeY; }
    }
  }
}

// Enemies notice the hero inside a ring, chase with their own gait,
// and bite on a cooldown the hero can play around.
export function updateEnemies(game, dt, onBite) {
  const p = game.player;
  for (const e of game.enemies) {
    if (e.hp <= 0) continue;
    e.biteCd = Math.max(0, e.biteCd - dt);
    const d2 = dist2(e.x, e.y, p.x, p.y);
    const aggro = e.kind === "wolf" ? 300 : 230;
    let tx = e.homeX, ty = e.homeY, speed = 34;
    if (d2 < aggro * aggro) { tx = p.x; ty = p.y; speed = e.kind === "wolf" ? 128 : 82; }
    const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
    if (d > 34) {
      e.hop -= dt;
      const hopBoost = e.kind === "slime" ? (e.hop % 0.9 < 0.45 ? 1.7 : 0.25) : 1;
      const nx = e.x + (dx / d) * speed * hopBoost * dt;
      const ny = e.y + (dy / d) * speed * hopBoost * dt;
      if (isWalkable(game.world, nx, ny + 8)) { e.x = nx; e.y = ny; }
      if (Math.abs(dx) > 8) e.facing = Math.sign(dx);
    } else if (d2 < 52 * 52 && e.biteCd <= 0 && p.hurtCd <= 0) {
      e.biteCd = 1.15;
      onBite(e);
    }
  }
}

export function spawnParticle(game, x, y, color, size, life) {
  game.particles.push({
    x, y, color, size, life, maxLife: life,
    vx: (Math.random() - 0.5) * 36, vy: -18 - Math.random() * 30,
  });
  if (game.particles.length > 340) game.particles.splice(0, game.particles.length - 340);
}

export function updateParticles(game, dt) {
  for (const pt of game.particles) {
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy -= 12 * dt;
  }
  game.particles = game.particles.filter((pt) => pt.life > 0);
}

// A sword swing is an arc: everything hostile inside it takes the hit.
export function swingSword(game, onKill) {
  const p = game.player;
  if (p.swingCd > 0) return false;
  p.swing = 0.28;
  p.swingCd = 0.42;
  let hit = false;
  for (const e of game.enemies) {
    if (e.hp <= 0) continue;
    const d = Math.hypot(e.x - p.x, e.y - p.y);
    if (d > 78) continue;
    const ang = Math.atan2(e.y - p.y, e.x - p.x);
    let diff = Math.abs(ang - p.aim) % (Math.PI * 2);
    if (diff > Math.PI) diff = Math.PI * 2 - diff;
    if (diff > 1.25) continue;
    hit = true;
    e.hp -= 17 + p.level * 3;
    e.x += Math.cos(ang) * 22;
    e.y += Math.sin(ang) * 16;
    for (let i = 0; i < 7; i++)
      spawnParticle(game, e.x, e.y - 12, e.kind === "slime" ? "#ffb066" : "#cfd8dc", 3.6, 0.55);
    if (e.hp <= 0) onKill(e);
  }
  return hit;
}
