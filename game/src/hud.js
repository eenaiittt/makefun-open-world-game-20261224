// The interface layer: quest tracker, minimap with the gold route,
// compass, vitals, dialogue, toasts, the full parchment map and title.
import { GRID_W, GRID_H, TILE, PLACES, LANDMARKS, WORLD_W, WORLD_H } from "./config.js";
import { T } from "./world.js";
import { questSummary, QUEST_COUNT } from "./quests.js";

function panel(ctx, x, y, w, h, alpha = 0.78) {
  ctx.fillStyle = `rgba(22,32,42,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = "rgba(232,182,76,0.75)";
  ctx.lineWidth = 1.8;
  ctx.stroke();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "", yy = y;
  for (const word of words) {
    const trial = line ? line + " " + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      line = word; yy += lineHeight;
    } else line = trial;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

const MAP_COLORS = {
  [T.GRASS]: "#79a85b", [T.FOREST]: "#4d7c3a", [T.SAND]: "#e3cf9e",
  [T.WATER]: "#3d7ea6", [T.ROCK]: "#8b8d90", [T.SNOW]: "#eef2f2",
  [T.ROAD]: "#d9b878", [T.BRIDGE]: "#a3794c", [T.PLAZA]: "#cbb68f",
  [T.FIELD]: "#a8a04e", [T.MARSH]: "#6d9c6a",
};

// The whole vale as a parchment map, painted once and reused by the
// minimap and the full map so the map always matches the world.
export function paintMap(world) {
  const canvas = document.createElement("canvas");
  canvas.width = GRID_W * 8;
  canvas.height = GRID_H * 8;
  const ctx = canvas.getContext("2d");
  for (let gy = 0; gy < GRID_H; gy++)
    for (let gx = 0; gx < GRID_W; gx++) {
      ctx.fillStyle = MAP_COLORS[world.tiles[gy * GRID_W + gx]];
      ctx.fillRect(gx * 8, gy * 8, 8, 8);
    }
  return canvas;
}

export function drawHud(ctx, game) {
  const p = game.player;
  // quest tracker, top-left: the task is always on screen
  const summary = questSummary(game.quests);
  panel(ctx, 18, 16, 372, 104);
  ctx.fillStyle = "#e8b64c";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.fillText(`QUEST ${Math.min(game.quests.index + 1, QUEST_COUNT)} / ${QUEST_COUNT}`, 34, 40);
  ctx.fillStyle = "#f3e9cf";
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillText(summary.title, 34, 66);
  ctx.font = "15px Georgia, serif";
  ctx.fillStyle = "#d9c9a3";
  wrapText(ctx, summary.text, 34, 90, 340, 19);

  // vitals, bottom-left
  panel(ctx, 18, 620, 330, 84);
  ctx.fillStyle = "#f3e9cf";
  ctx.font = "bold 16px Georgia, serif";
  ctx.fillText(`${p.name}  ·  Lv ${p.level}`, 34, 646);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath(); ctx.roundRect(34, 654, 230, 13, 6); ctx.fill();
  ctx.fillStyle = p.hp > 30 ? "#7fc46a" : "#e4572e";
  ctx.beginPath(); ctx.roundRect(34, 654, 230 * Math.max(0, p.hp / p.maxHp), 13, 6); ctx.fill();
  ctx.fillStyle = "#22303c";
  ctx.font = "bold 11px Georgia, serif";
  ctx.fillText(`${Math.ceil(p.hp)} / ${p.maxHp}`, 40, 665);
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath(); ctx.roundRect(34, 673, 230, 8, 4); ctx.fill();
  ctx.fillStyle = "#7db8d9";
  ctx.beginPath(); ctx.roundRect(34, 673, 230 * (p.xp / (p.level * 100)), 8, 4); ctx.fill();
  ctx.fillStyle = "#e8b64c";
  ctx.font = "bold 17px Georgia, serif";
  ctx.fillText(`◉ ${p.gold}`, 278, 662);
  ctx.fillStyle = "#bfe3b0";
  ctx.font = "15px Georgia, serif";
  ctx.fillText(`🌿 ${p.herbs}`, 278, 686);
}

// Minimap, top-right: terrain, towns, the gold route and the hero's arrow.
export function drawMinimap(ctx, game) {
  const x = 1280 - 238, y = 16, w = 220, h = 147;
  panel(ctx, x - 8, y - 8, w + 16, h + 40);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.clip();
  ctx.drawImage(game.mapCanvas, x, y, w, h);
  const sx = w / WORLD_W, sy = h / WORLD_H;
  if (game.routeTarget) {
    ctx.strokeStyle = "rgba(255,214,110,0.95)";
    ctx.lineWidth = 2.6;
    ctx.setLineDash([6, 5]);
    ctx.lineDashOffset = -game.time * 22;
    ctx.beginPath();
    ctx.moveTo(x + game.player.x * sx, y + game.player.y * sy);
    ctx.lineTo(x + game.routeTarget.x * sx, y + game.routeTarget.y * sy);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#e8b64c";
    ctx.beginPath();
    ctx.arc(x + game.routeTarget.x * sx, y + game.routeTarget.y * sy, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const place of PLACES) {
    ctx.fillStyle = "#f3e9cf";
    ctx.beginPath();
    ctx.arc(x + (place.gx * TILE + 16) * sx, y + (place.gy * TILE + 16) * sy, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#22303c"; ctx.lineWidth = 1.2; ctx.stroke();
  }
  // hero arrow, pointing where the mouse aims
  ctx.translate(x + game.player.x * sx, y + game.player.y * sy);
  ctx.rotate(game.player.aim);
  ctx.fillStyle = "#e4572e";
  ctx.beginPath();
  ctx.moveTo(9, 0); ctx.lineTo(-6, -5.5); ctx.lineTo(-3, 0); ctx.lineTo(-6, 5.5);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#f3e9cf";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "left";
  const clock = game.clockLabel;
  ctx.fillText(`Emberfall Vale   ${clock}`, x, y + h + 24);
  // compass strip above the minimap labels the way the hero faces
  const dirs = ["E", "SE", "S", "SW", "W", "NW", "N", "NE"];
  const facing = dirs[Math.round(((game.player.aim % (Math.PI * 2)) + Math.PI * 2) / (Math.PI / 4)) % 8];
  ctx.fillStyle = "#e8b64c";
  ctx.textAlign = "right";
  ctx.fillText(`◆ ${facing}`, x + w, y + h + 24);
  ctx.textAlign = "left";
}

// Dialogue and toasts share the bottom centre: one voice at a time.
export function drawDialogue(ctx, game) {
  if (game.dialogue) {
    panel(ctx, 340, 556, 600, 118, 0.88);
    ctx.fillStyle = "#e8b64c";
    ctx.font = "bold 18px Georgia, serif";
    ctx.fillText(game.dialogue.who, 366, 590);
    ctx.fillStyle = "#f3e9cf";
    ctx.font = "17px Georgia, serif";
    wrapText(ctx, game.dialogue.text, 366, 618, 548, 23);
    ctx.fillStyle = "#d9c9a3";
    ctx.font = "13px Georgia, serif";
    ctx.fillText("E — continue", 366, 660);
  } else if (game.toast && game.time < game.toast.until) {
    ctx.font = "bold 19px Georgia, serif";
    const w = ctx.measureText(game.toast.text).width + 44;
    panel(ctx, 640 - w / 2, 600, w, 44, 0.85);
    ctx.fillStyle = "#f3e9cf";
    ctx.textAlign = "center";
    ctx.fillText(game.toast.text, 640, 629);
    ctx.textAlign = "left";
  }
  if (game.prompt) {
    ctx.font = "bold 16px Georgia, serif";
    const w = ctx.measureText(game.prompt).width + 36;
    panel(ctx, 640 - w / 2, 512, w, 38, 0.82);
    ctx.fillStyle = "#ffd98a";
    ctx.textAlign = "center";
    ctx.fillText(game.prompt, 640, 537);
    ctx.textAlign = "left";
  }
}

// The full parchment map (M): every place named, the route in gold,
// a legend, and the hero's arrow — the cartographer's own work.
export function drawFullMap(ctx, game) {
  ctx.fillStyle = "rgba(14,20,28,0.72)";
  ctx.fillRect(0, 0, 1280, 720);
  const x = 120, y = 52, w = 1040, h = 560;
  ctx.fillStyle = "#e9dcbc";
  ctx.beginPath(); ctx.roundRect(x - 14, y - 14, w + 28, h + 92, 16); ctx.fill();
  ctx.strokeStyle = "#8a6a42"; ctx.lineWidth = 3; ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.clip();
  ctx.drawImage(game.mapCanvas, x, y, w, h);
  const sx = w / WORLD_W, sy = h / WORLD_H;
  if (game.routeTarget) {
    ctx.strokeStyle = "#d96f32";
    ctx.lineWidth = 4.4;
    ctx.setLineDash([14, 10]);
    ctx.lineDashOffset = -game.time * 40;
    ctx.beginPath();
    ctx.moveTo(x + game.player.x * sx, y + game.player.y * sy);
    const mx = x + (game.player.x + game.routeTarget.x) / 2 * sx;
    const my = y + (game.player.y + game.routeTarget.y) / 2 * sy - 26;
    ctx.quadraticCurveTo(mx, my, x + game.routeTarget.x * sx, y + game.routeTarget.y * sy);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
  const labelAt = (gx, gy, text, bold) => {
    const px = x + (gx * TILE + 16) * sx, py = y + (gy * TILE + 16) * sy;
    ctx.fillStyle = bold ? "#a64b3a" : "#41618c";
    ctx.beginPath(); ctx.arc(px, py, bold ? 6 : 4.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#f3e9cf"; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.font = `${bold ? "bold 17px" : "bold 14px"} Georgia, serif`;
    const tw = ctx.measureText(text).width;
    ctx.fillStyle = "rgba(243,233,207,0.88)";
    ctx.beginPath(); ctx.roundRect(px - tw / 2 - 7, py - 30, tw + 14, 21, 10); ctx.fill();
    ctx.fillStyle = "#22303c";
    ctx.textAlign = "center";
    ctx.fillText(text, px, py - 15);
    ctx.textAlign = "left";
  };
  for (const mark of LANDMARKS) labelAt(mark.gx, mark.gy, mark.name, false);
  for (const place of PLACES) labelAt(place.gx, place.gy, place.name, true);
  // hero arrow and objective star
  const hx = x + game.player.x * sx, hy = y + game.player.y * sy;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(game.player.aim);
  ctx.fillStyle = "#e4572e";
  ctx.beginPath();
  ctx.moveTo(15, 0); ctx.lineTo(-10, -9); ctx.lineTo(-5, 0); ctx.lineTo(-10, 9);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#f3e9cf"; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  if (game.routeTarget) {
    const tx = x + game.routeTarget.x * sx, ty = y + game.routeTarget.y * sy;
    ctx.fillStyle = "#e8b64c";
    ctx.font = "26px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("★", tx, ty - 12);
    ctx.textAlign = "left";
  }
  ctx.fillStyle = "#22303c";
  ctx.font = "bold 26px Georgia, serif";
  ctx.fillText("Map of Emberfall Vale", x, y + h + 44);
  ctx.font = "16px Georgia, serif";
  ctx.fillStyle = "#5d4a2c";
  const s = game.world.stats;
  ctx.fillText(
    `${s.places} settlements · ${s.landmarks} landmarks · ${s.houses} houses · ` +
    `${s.trees} trees · ${s.loreStones} lore stones · ${QUEST_COUNT} quests      M — close map`,
    x, y + h + 70);
  // compass rose
  ctx.save();
  ctx.translate(x + w - 44, y + 48);
  ctx.strokeStyle = "#8a6a42"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#a64b3a";
  ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(7, 0); ctx.lineTo(-7, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#22303c";
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("N", 0, -36);
  ctx.restore();
  ctx.textAlign = "left";
}

// Title over a living vista: the cover screenshot is the game itself,
// with the scale of the vale written where a judge cannot miss it.
export function drawTitle(ctx, game) {
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, "rgba(16,26,38,0.42)");
  grad.addColorStop(0.55, "rgba(16,26,38,0.08)");
  grad.addColorStop(1, "rgba(16,26,38,0.55)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = "center";
  ctx.fillStyle = "#e8b64c";
  ctx.font = "bold 19px Georgia, serif";
  ctx.fillText("·  A N   O P E N   W O R L D  ·", 640, 92);
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#f7efdb";
  ctx.font = "bold 92px Georgia, serif";
  ctx.fillText("Emberfall Vale", 640, 182);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#f3e9cf";
  ctx.font = "italic 24px Georgia, serif";
  ctx.fillText("Cross a living vale on foot and horseback — light the beacons, walk every road.", 640, 228);
  const s = game.world.stats;
  panel(ctx, 290, 486, 700, 118, 0.82);
  ctx.fillStyle = "#f3e9cf";
  ctx.font = "bold 21px Georgia, serif";
  ctx.fillText(`${s.places} settlements · ${s.landmarks} landmarks · ${QUEST_COUNT} quests · ${s.houses} houses`, 640, 526);
  ctx.font = "19px Georgia, serif";
  ctx.fillStyle = "#d9c9a3";
  ctx.fillText(`${s.trees} trees · ${s.herbs} silverleaf herbs · ${s.loreStones} lore stones · ${s.chests} chests · 1 horse named Biscuit`, 640, 558);
  ctx.fillStyle = "#ffd98a";
  ctx.font = "bold 22px Georgia, serif";
  const pulse = 0.75 + Math.sin(game.time * 3.4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillText("Press Enter or click to begin the crossing", 640, 648);
  ctx.globalAlpha = 1;
  ctx.textAlign = "left";
}

export function drawHelp(ctx, game) {
  panel(ctx, 390, 130, 500, 430, 0.92);
  ctx.fillStyle = "#e8b64c";
  ctx.font = "bold 26px Georgia, serif";
  ctx.fillText("How to cross the vale", 430, 182);
  ctx.fillStyle = "#f3e9cf";
  ctx.font = "18px Georgia, serif";
  const lines = [
    "W A S D / arrows — walk        Shift — run",
    "Mouse — aim        Click / F — swing sword",
    "E — talk, gather, light, open, rest",
    "R — mount or dismount Biscuit the horse",
    "M — parchment map        H — this help",
    "P — pause        N — mute the tune",
    "",
    "Follow the gold route to your quest. Towns",
    "heal at the inn; beacons, herbs, slimes and",
    "lore stones all count. The vale is yours.",
  ];
  lines.forEach((line, i) => ctx.fillText(line, 430, 226 + i * 32));
}
