// Rendering: the ground is painted once onto an offscreen canvas the size
// of the world; each frame blits the camera window and draws what lives.
import { GRID_W, GRID_H, TILE, WORLD_W, WORLD_H, PLACES, LANDMARKS } from "./config.js";
import { T } from "./world.js";
import { makeRng } from "./rng.js";
import { drawHero, drawHorse, drawNpc, drawEnemy, drawHouse, drawProp } from "./sprites.js";
import { drawLandmarkBig, drawSite, drawPlaceLabel } from "./landmarks.js";

const TILE_COLORS = {
  [T.GRASS]: ["#79a85b", "#74a356", "#7fae60"],
  [T.FOREST]: ["#5d8a4a", "#578245", "#639150"],
  [T.SAND]: ["#e3cf9e", "#dec794", "#e8d6a8"],
  [T.WATER]: ["#3d7ea6", "#39779e", "#4387b0"],
  [T.ROCK]: ["#8b8d90", "#82858a", "#94969a"],
  [T.SNOW]: ["#eef2f2", "#e6eded", "#f4f7f7"],
  [T.ROAD]: ["#c9a86a", "#c2a05f", "#d0b174"],
  [T.BRIDGE]: ["#9a6f42", "#91663c", "#a3794c"],
  [T.PLAZA]: ["#cbb68f", "#c4b28c", "#d2be96"],
  [T.FIELD]: ["#a8a04e", "#9f9747", "#b1a856"],
  [T.MARSH]: ["#6d9c6a", "#659361", "#75a572"],
};

export function paintGround(world) {
  const canvas = document.createElement("canvas");
  canvas.width = WORLD_W;
  canvas.height = WORLD_H;
  const ctx = canvas.getContext("2d");
  const rng = makeRng(world.seed + "-ground");
  for (let gy = 0; gy < GRID_H; gy++) {
    for (let gx = 0; gx < GRID_W; gx++) {
      const t = world.tiles[gy * GRID_W + gx];
      const shades = TILE_COLORS[t] || TILE_COLORS[T.GRASS];
      ctx.fillStyle = shades[Math.floor(rng.next() * 3)];
      ctx.fillRect(gx * TILE, gy * TILE, TILE, TILE);
      // speckle so flat colour never reads as a spreadsheet
      ctx.fillStyle = "rgba(255,255,255,0.07)";
      for (let i = 0; i < 3; i++)
        ctx.fillRect(gx * TILE + rng.next() * 28, gy * TILE + rng.next() * 28, 3, 2);
      ctx.fillStyle = "rgba(20,40,24,0.08)";
      for (let i = 0; i < 2; i++)
        ctx.fillRect(gx * TILE + rng.next() * 28, gy * TILE + rng.next() * 28, 3, 2);
      if (t === T.ROAD || t === T.PLAZA) {
        ctx.strokeStyle = "rgba(110,80,44,0.35)";
        ctx.lineWidth = 2;
        ctx.strokeRect(gx * TILE + 3, gy * TILE + 3, TILE - 6, TILE - 6);
      }
      if (t === T.BRIDGE) {
        ctx.strokeStyle = "rgba(70,45,22,0.55)";
        ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(gx * TILE, gy * TILE + 5 + i * 8);
          ctx.lineTo(gx * TILE + TILE, gy * TILE + 5 + i * 8);
          ctx.stroke();
        }
      }
      if (t === T.FIELD) {
        ctx.strokeStyle = "rgba(90,84,30,0.5)";
        ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(gx * TILE, gy * TILE + 6 + i * 10);
          ctx.lineTo(gx * TILE + TILE, gy * TILE + 6 + i * 10);
          ctx.stroke();
        }
      }
    }
  }
  // shoreline foam where water meets land
  ctx.strokeStyle = "rgba(240,250,252,0.8)";
  ctx.lineWidth = 3;
  for (let gy = 0; gy < GRID_H; gy++) {
    for (let gx = 0; gx < GRID_W; gx++) {
      if (world.tiles[gy * GRID_W + gx] !== T.WATER) continue;
      const land = (x, y) => x >= 0 && y >= 0 && x < GRID_W && y < GRID_H &&
        world.tiles[y * GRID_W + x] !== T.WATER && world.tiles[y * GRID_W + x] !== T.BRIDGE;
      ctx.beginPath();
      if (land(gx, gy - 1)) { ctx.moveTo(gx * TILE, gy * TILE + 2); ctx.lineTo(gx * TILE + TILE, gy * TILE + 2); }
      if (land(gx, gy + 1)) { ctx.moveTo(gx * TILE, gy * TILE + TILE - 2); ctx.lineTo(gx * TILE + TILE, gy * TILE + TILE - 2); }
      if (land(gx - 1, gy)) { ctx.moveTo(gx * TILE + 2, gy * TILE); ctx.lineTo(gx * TILE + 2, gy * TILE + TILE); }
      if (land(gx + 1, gy)) { ctx.moveTo(gx * TILE + TILE - 2, gy * TILE); ctx.lineTo(gx * TILE + TILE - 2, gy * TILE + TILE); }
      ctx.stroke();
    }
  }
  return canvas;
}

// Animated water sparkle over the visible window only: cheap, alive.
function drawWaterSparkle(ctx, world, cam, time) {
  ctx.strokeStyle = "rgba(220,242,250,0.55)";
  ctx.lineWidth = 2.4;
  const x0 = Math.max(0, Math.floor(cam.x / TILE)), x1 = Math.min(GRID_W - 1, x0 + 42);
  const y0 = Math.max(0, Math.floor(cam.y / TILE)), y1 = Math.min(GRID_H - 1, y0 + 25);
  for (let gy = y0; gy <= y1; gy++) {
    for (let gx = x0; gx <= x1; gx++) {
      if (world.tiles[gy * GRID_W + gx] !== T.WATER) continue;
      const phase = Math.sin(time * 2 + gx * 1.7 + gy * 2.3);
      if (phase < 0.25) continue;
      const px = gx * TILE + 6 + ((gx * 13 + gy * 7) % 16);
      const py = gy * TILE + 9 + ((gx * 5 + gy * 11) % 14);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(px + 7, py - 3.5, px + 14, py);
      ctx.stroke();
    }
  }
}

// The quest route: a dashed gold road from the hero to the objective,
// drawn over the world so the next destination is never in doubt.
export function drawRoute(ctx, from, to, time) {
  ctx.save();
  ctx.strokeStyle = "rgba(255,214,110,0.95)";
  ctx.lineWidth = 5;
  ctx.setLineDash([16, 13]);
  ctx.lineDashOffset = -time * 46;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  const midX = (from.x + to.x) / 2, midY = (from.y + to.y) / 2 - 60;
  ctx.quadraticCurveTo(midX, midY, to.x, to.y);
  ctx.stroke();
  ctx.setLineDash([]);
  const pulse = 1 + Math.sin(time * 4.5) * 0.18;
  ctx.fillStyle = "#e8b64c";
  ctx.beginPath(); ctx.arc(to.x, to.y - 26, 13 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#22303c";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText("!", to.x, to.y - 25);
  ctx.strokeStyle = "rgba(232,182,76,0.8)";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.ellipse(to.x, to.y + 8, 34 * pulse, 12 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawCollectibles(ctx, world, cam, time) {
  const near = (x, y) => x > cam.x - 60 && x < cam.x + 1340 && y > cam.y - 60 && y < cam.y + 780;
  for (const herb of world.herbs) {
    if (herb.taken || !near(herb.x, herb.y)) continue;
    const sway = Math.sin(time * 2.4 + herb.seed * 20) * 2;
    ctx.strokeStyle = "#8fb573"; ctx.lineWidth = 2.6;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(herb.x + i * 5, herb.y + 6);
      ctx.quadraticCurveTo(herb.x + i * 7 + sway, herb.y - 8, herb.x + i * 9 + sway, herb.y - 16);
      ctx.stroke();
    }
    ctx.fillStyle = "#e9f2e2";
    ctx.beginPath(); ctx.arc(herb.x + sway, herb.y - 17, 3.6, 0, Math.PI * 2); ctx.fill();
  }
  for (const stone of world.loreStones) {
    if (!near(stone.x, stone.y)) continue;
    ctx.fillStyle = stone.read ? "#9aa39c" : "#7d8b84";
    ctx.beginPath();
    ctx.moveTo(stone.x - 10, stone.y + 8);
    ctx.lineTo(stone.x - 7, stone.y - 20);
    ctx.lineTo(stone.x + 7, stone.y - 24);
    ctx.lineTo(stone.x + 10, stone.y + 8);
    ctx.closePath(); ctx.fill();
    if (!stone.read) {
      ctx.fillStyle = `rgba(150,220,255,${0.55 + Math.sin(time * 3 + stone.seed * 9) * 0.4})`;
      ctx.font = "bold 14px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("✦", stone.x, stone.y - 8);
    }
  }
  for (const chest of world.chests) {
    if (!near(chest.x, chest.y)) continue;
    ctx.fillStyle = "#6e4a2f";
    ctx.beginPath(); ctx.roundRect(chest.x - 17, chest.y - 12, 34, 22, 4); ctx.fill();
    ctx.fillStyle = chest.opened ? "#4a3220" : "#8a5a34";
    ctx.beginPath(); ctx.roundRect(chest.x - 17, chest.y - (chest.opened ? 24 : 19), 34, 10, 5); ctx.fill();
    ctx.fillStyle = "#e8b64c";
    ctx.fillRect(chest.x - 4, chest.y - 13, 8, 11);
    if (!chest.opened) {
      ctx.fillStyle = `rgba(255,224,150,${0.5 + Math.sin(time * 4) * 0.35})`;
      ctx.font = "15px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("✦", chest.x + 14, chest.y - 22);
    }
  }
}

// One frame of the living vale. Draw order is painter's: ground, water,
// route, collectibles, then everything standing sorted by its feet.
export function drawWorld(ctx, game) {
  const { world, cam, time, player, npcs, enemies, particles, night } = game;
  ctx.drawImage(game.ground, cam.x, cam.y, 1280, 720, 0, 0, 1280, 720);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawWaterSparkle(ctx, world, cam, time);
  if (game.routeTarget) drawRoute(ctx, player, game.routeTarget, time);
  drawCollectibles(ctx, world, cam, time);

  const standing = [];
  const inView = (x, y, pad = 130) =>
    x > cam.x - pad && x < cam.x + 1280 + pad && y > cam.y - pad - 120 && y < cam.y + 720 + pad;
  for (const p of world.props) if (inView(p.x, p.y)) standing.push({ y: p.y, draw: () => drawProp(ctx, p, time) });
  for (const h of world.houses) {
    const hx = h.gx * 32 + 16, hy = h.gy * 32 + 30;
    if (inView(hx, hy, 170)) standing.push({ y: hy, draw: () => drawHouse(ctx, h, time, night) });
  }
  for (const mark of LANDMARKS) {
    const mx = mark.gx * 32 + 16, my = mark.gy * 32 + 28;
    if (inView(mx, my, 320)) standing.push({ y: my + 6, draw: () => drawLandmarkBig(ctx, mark, time, game) });
  }
  for (const place of PLACES) {
    const px = place.gx * 32 + 16, py = place.gy * 32 + 28;
    if (!inView(px, py, 260)) continue;
    if (place.kind === "ruins" || place.kind === "shrine" || place.kind === "mine")
      standing.push({ y: py + 4, draw: () => drawSite(ctx, place, time) });
    else standing.push({ y: py - 190, draw: () => drawPlaceLabel(ctx, px, py - 196, place.name) });
  }
  for (const npc of npcs) if (inView(npc.x, npc.y)) standing.push({ y: npc.y, draw: () => drawNpc(ctx, npc, time) });
  for (const e of enemies) if (e.hp > 0 && inView(e.x, e.y)) standing.push({ y: e.y, draw: () => drawEnemy(ctx, e, time) });
  if (!player.mounted && game.horse.near)
    standing.push({ y: game.horse.y, draw: () => drawHorse(ctx, game.horse.x, game.horse.y, game.horse.facing, time) });
  standing.push({ y: player.y + 2, draw: () => drawHero(ctx, player, time) });
  standing.sort((a, b) => a.y - b.y);
  for (const item of standing) item.draw();

  for (const pt of particles) {
    ctx.fillStyle = pt.color;
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // Dusk and night wash, plus a warm vignette that holds the eye centre.
  if (night > 0.02) {
    ctx.fillStyle = `rgba(18,26,54,${night * 0.42})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
  if (game.dusk > 0.02) {
    ctx.fillStyle = `rgba(255,140,70,${game.dusk * 0.16})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
  const vig = ctx.createRadialGradient(640, 360, 420, 640, 360, 820);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(16,22,28,0.34)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1280, 720);
  // drifting cloud shadows: the world breathes even when the hero rests
  ctx.fillStyle = "rgba(30,48,40,0.10)";
  for (let i = 0; i < 4; i++) {
    const cx = ((time * 14 + i * 430) % 1700) - 220;
    const cy = 90 + i * 160 + Math.sin(time * 0.3 + i) * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 210, 52, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
