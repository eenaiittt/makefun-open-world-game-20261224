// Every sprite is drawn with canvas shapes at runtime: no image files,
// no network, and each one carries a soft shadow so the world has weight.

export function shadow(ctx, x, y, rx, ry = rx * 0.36) {
  ctx.fillStyle = "rgba(24,36,28,0.28)";
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// The cartographer-hero: ember cloak, satchel, sword arm that swings.
export function drawHero(ctx, p, time) {
  const bob = p.moving ? Math.abs(Math.sin(time * (p.mounted ? 9 : 11))) * 3 : Math.sin(time * 2) * 0.8;
  const y = p.y - bob;
  shadow(ctx, p.x, p.y + 14, p.mounted ? 26 : 13);
  if (p.mounted) drawHorse(ctx, p.x, p.y, p.facing, time, true);
  const baseY = p.mounted ? y - 34 : y;
  // cloak
  ctx.fillStyle = "#b6492e";
  ctx.beginPath();
  ctx.moveTo(p.x - 11, baseY + 14);
  ctx.quadraticCurveTo(p.x - 13, baseY - 12, p.x, baseY - 16);
  ctx.quadraticCurveTo(p.x + 13, baseY - 12, p.x + 11, baseY + 14);
  ctx.quadraticCurveTo(p.x, baseY + 19, p.x - 11, baseY + 14);
  ctx.fill();
  // tunic + belt + satchel
  ctx.fillStyle = "#e8dcc0";
  roundRect(ctx, p.x - 7, baseY - 10, 14, 20, 5); ctx.fill();
  ctx.fillStyle = "#6e4a2f";
  ctx.fillRect(p.x - 7, baseY + 3, 14, 4);
  ctx.fillStyle = "#8a5a34";
  roundRect(ctx, p.x + 6, baseY + 2, 8, 10, 2); ctx.fill();
  // head, hair, scarf
  ctx.fillStyle = "#f0c297";
  ctx.beginPath(); ctx.arc(p.x, baseY - 19, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#4a3220";
  ctx.beginPath(); ctx.arc(p.x, baseY - 22, 8.5, Math.PI * 1.02, Math.PI * 2.02); ctx.fill();
  ctx.fillStyle = "#e8b64c";
  ctx.fillRect(p.x - 8, baseY - 14, 16, 4.5);
  // sword arm: rests at the hip, sweeps an arc when swinging
  const swing = p.swing > 0 ? (0.28 - p.swing) / 0.28 : 0;
  const ang = p.aim + (p.swing > 0 ? -1.9 + swing * 3.4 : 0.9);
  const hx = p.x + Math.cos(ang) * 13, hy = baseY - 2 + Math.sin(ang) * 13;
  ctx.strokeStyle = "#e8dcc0"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(p.x, baseY - 4); ctx.lineTo(hx, hy); ctx.stroke();
  ctx.strokeStyle = "#cfd8dc"; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(hx, hy);
  ctx.lineTo(hx + Math.cos(ang) * 21, hy + Math.sin(ang) * 21); ctx.stroke();
  ctx.strokeStyle = "#6e4a2f"; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(hx - Math.cos(ang + Math.PI / 2) * 5, hy - Math.sin(ang + Math.PI / 2) * 5);
  ctx.lineTo(hx + Math.cos(ang + Math.PI / 2) * 5, hy + Math.sin(ang + Math.PI / 2) * 5);
  ctx.stroke();
  if (p.swing > 0) {
    ctx.strokeStyle = "rgba(255,244,200,0.75)"; ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(p.x, baseY - 2, 34, p.aim - 1.7 + swing * 2.6, p.aim - 0.7 + swing * 2.6);
    ctx.stroke();
  }
}

// A chestnut horse with a cream mane: the vale's fastest way across.
export function drawHorse(ctx, x, y, facing, time, ridden = false) {
  const dir = facing >= 0 ? 1 : -1;
  const gait = Math.sin(time * 10);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.strokeStyle = "#5d3d24"; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (const [lx, ph] of [[-16, 0], [-9, Math.PI], [12, Math.PI], [19, 0]]) {
    ctx.beginPath();
    ctx.moveTo(lx, -16);
    ctx.lineTo(lx + Math.sin(gait + ph) * 7, 12);
    ctx.stroke();
  }
  ctx.fillStyle = "#8a5a34";
  ctx.beginPath(); ctx.ellipse(0, -24, 27, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7a4e2c";
  ctx.beginPath(); ctx.ellipse(24, -38, 13, 8, -0.7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#8a5a34";
  ctx.beginPath(); ctx.ellipse(35, -44, 9, 6.5, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f3e9cf";                       // mane and tail
  ctx.beginPath(); ctx.ellipse(18, -44, 12, 5, -0.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-26, -30);
  ctx.quadraticCurveTo(-38, -14 + gait * 3, -32, 4);
  ctx.quadraticCurveTo(-24, -8, -20, -24);
  ctx.fill();
  ctx.fillStyle = "#22303c";
  ctx.beginPath(); ctx.arc(37, -46, 1.8, 0, Math.PI * 2); ctx.fill();
  if (ridden) {
    ctx.fillStyle = "#a64b3a";
    roundRect(ctx, -13, -40, 26, 9, 4); ctx.fill();
    ctx.fillStyle = "#e8b64c";
    ctx.fillRect(-13, -33, 26, 2.5);
  }
  ctx.restore();
}

// Villagers wear their trade's colour; a gold ! marks a quest waiting.
export function drawNpc(ctx, npc, time) {
  const bob = npc.moving ? Math.abs(Math.sin(time * 9 + npc.seed * 9)) * 2.4 : 0;
  const y = npc.y - bob;
  shadow(ctx, npc.x, npc.y + 13, 12);
  ctx.fillStyle = npc.color;
  ctx.beginPath();
  ctx.moveTo(npc.x - 10, y + 14);
  ctx.quadraticCurveTo(npc.x - 11, y - 10, npc.x, y - 14);
  ctx.quadraticCurveTo(npc.x + 11, y - 10, npc.x + 10, y + 14);
  ctx.quadraticCurveTo(npc.x, y + 18, npc.x - 10, y + 14);
  ctx.fill();
  ctx.fillStyle = "#f0c297";
  ctx.beginPath(); ctx.arc(npc.x, y - 19, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = npc.hair;
  ctx.beginPath(); ctx.arc(npc.x, y - 21.5, 8, Math.PI, Math.PI * 2); ctx.fill();
  if (npc.hat) {
    ctx.fillStyle = "#c98f2e";
    ctx.beginPath(); ctx.ellipse(npc.x, y - 24, 13, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(npc.x, y - 27, 7.5, 5, 0, Math.PI, Math.PI * 2); ctx.fill();
  }
  if (npc.questMark) {
    const pulse = 1 + Math.sin(time * 5) * 0.14;
    ctx.save();
    ctx.translate(npc.x, y - 46);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "#e8b64c";
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#8a5a1e"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#22303c";
    ctx.font = "bold 15px Georgia, serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("!", 0, 1);
    ctx.restore();
  }
}

// Ember slimes hop and glow; vale wolves pace with their hackles up.
export function drawEnemy(ctx, e, time) {
  shadow(ctx, e.x, e.y + 11, e.kind === "wolf" ? 17 : 13);
  if (e.kind === "slime") {
    const squash = 1 + Math.sin(time * 7 + e.seed * 20) * 0.16;
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.scale(2 - squash, squash);
    const grad = ctx.createRadialGradient(-4, -12, 3, 0, -6, 20);
    grad.addColorStop(0, "#ffb066");
    grad.addColorStop(1, "#d96f32");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-15, 8);
    ctx.quadraticCurveTo(-16, -14, 0, -17);
    ctx.quadraticCurveTo(16, -14, 15, 8);
    ctx.quadraticCurveTo(0, 13, -15, 8);
    ctx.fill();
    ctx.fillStyle = "#5d2c12";
    ctx.beginPath(); ctx.arc(-5, -6, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(5, -6, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else {
    const dir = e.facing >= 0 ? 1 : -1;
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.scale(dir, 1);
    ctx.strokeStyle = "#4a4f57"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
    for (const lx of [-13, -7, 9, 15]) {
      ctx.beginPath(); ctx.moveTo(lx, -12); ctx.lineTo(lx + Math.sin(time * 12 + lx) * 4, 10); ctx.stroke();
    }
    ctx.fillStyle = "#62676f";
    ctx.beginPath(); ctx.ellipse(0, -18, 21, 10.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(21, -26, 10, 7, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#4a4f57";
    ctx.beginPath(); ctx.moveTo(15, -34); ctx.lineTo(19, -43); ctx.lineTo(23, -33); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-20, -22);
    ctx.quadraticCurveTo(-32, -14, -29, -2); ctx.quadraticCurveTo(-21, -10, -16, -16); ctx.fill();
    ctx.fillStyle = "#e8b64c";
    ctx.beginPath(); ctx.arc(25, -27, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (e.hp < e.maxHp) {
    ctx.fillStyle = "rgba(20,28,34,0.65)";
    roundRect(ctx, e.x - 16, e.y - 40, 32, 5, 2.5); ctx.fill();
    ctx.fillStyle = "#e4572e";
    roundRect(ctx, e.x - 15, e.y - 39, 30 * Math.max(0, e.hp / e.maxHp), 3, 1.5); ctx.fill();
  }
}

// A cottage with a steep roof, lit windows and a chimney that smokes.
export function drawHouse(ctx, h, time, night) {
  const w = h.w * 34, x = h.gx * 32 + 16 - w / 2, y = h.gy * 32 + 30;
  shadow(ctx, x + w / 2, y + 4, w * 0.58, 10);
  ctx.fillStyle = "#efe3c8";
  roundRect(ctx, x, y - 44, w, 46, 3); ctx.fill();
  ctx.fillStyle = "rgba(120,90,50,0.18)";
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 4, y - 38 + i * 11, w - 8, 2);
  // roof: two slabs meeting at a ridge, shingles suggested by stripes
  ctx.fillStyle = h.roof;
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 42);
  ctx.lineTo(x + w / 2, y - 78);
  ctx.lineTo(x + w + 8, y - 42);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.22)"; ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    const t = i / 4;
    ctx.beginPath();
    ctx.moveTo(x - 8 + (w / 2 + 8) * t, y - 42 - 36 * t);
    ctx.lineTo(x + w + 8 - (w / 2 + 8) * t, y - 42 - 36 * t);
    ctx.stroke();
  }
  // door, windows (warm at night), chimney smoke
  ctx.fillStyle = "#6e4a2f";
  roundRect(ctx, x + w / 2 - 8, y - 26, 16, 28, 6); ctx.fill();
  ctx.fillStyle = night > 0.25 ? "#ffd98a" : "#bcd6e2";
  for (const wx of [x + 10, x + w - 24]) {
    roundRect(ctx, wx, y - 34, 14, 14, 2); ctx.fill();
    ctx.strokeStyle = "#6e4a2f"; ctx.lineWidth = 2;
    ctx.strokeRect(wx, y - 34, 14, 14);
    ctx.beginPath();
    ctx.moveTo(wx + 7, y - 34); ctx.lineTo(wx + 7, y - 20);
    ctx.stroke();
  }
  const cx = x + w - 16, cy = y - 66;
  ctx.fillStyle = "#9a8f85";
  ctx.fillRect(cx - 5, cy - 12, 10, 18);
  for (let i = 0; i < 3; i++) {
    const t = ((time * 0.35 + h.seed + i / 3) % 1);
    ctx.fillStyle = `rgba(240,240,240,${0.5 * (1 - t)})`;
    ctx.beginPath();
    ctx.arc(cx + Math.sin(t * 6 + h.seed * 9) * 5, cy - 16 - t * 30, 4 + t * 7, 0, Math.PI * 2);
    ctx.fill();
  }
  if (h.kind === "inn") {
    ctx.fillStyle = "#22303c";
    roundRect(ctx, x + w / 2 - 34, y - 96, 68, 17, 4); ctx.fill();
    ctx.fillStyle = "#e8b64c";
    ctx.font = "bold 12px Georgia, serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("THE GULL INN", x + w / 2, y - 87);
  }
}

// Trees, rocks and the small furniture of a lived-in vale.
export function drawProp(ctx, p, time) {
  const s = p.s;
  if (p.kind === "pine") {
    shadow(ctx, p.x, p.y + 4, 17 * s);
    ctx.fillStyle = "#5d3d24";
    ctx.fillRect(p.x - 3 * s, p.y - 14 * s, 6 * s, 16 * s);
    for (let i = 0; i < 3; i++) {
      const w = (30 - i * 7) * s, top = p.y - (26 + i * 17) * s;
      ctx.fillStyle = ["#2f5d3a", "#386b42", "#417a4b"][i];
      ctx.beginPath();
      ctx.moveTo(p.x - w / 2, top + 22 * s);
      ctx.lineTo(p.x, top);
      ctx.lineTo(p.x + w / 2, top + 22 * s);
      ctx.closePath(); ctx.fill();
    }
  } else if (p.kind === "oak" || p.kind === "willow") {
    shadow(ctx, p.x, p.y + 5, 20 * s);
    ctx.strokeStyle = "#5d3d24"; ctx.lineWidth = 7 * s; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(p.x, p.y + 2); ctx.lineTo(p.x, p.y - 22 * s); ctx.stroke();
    const sway = Math.sin(time * 1.3 + p.seed * 12) * 2;
    const greens = p.kind === "willow" ? ["#6d9c52", "#7fae5f", "#93c173"] : ["#4d7c3a", "#5c8f45", "#6da354"];
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + p.seed * 6;
      ctx.fillStyle = greens[i % 3];
      ctx.beginPath();
      ctx.arc(p.x + Math.cos(a) * 13 * s + sway, p.y - 34 * s + Math.sin(a) * 8 * s, 15 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    if (p.kind === "oak" && p.seed > 0.6) {
      ctx.fillStyle = "#e4572e";
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(p.x + Math.sin(p.seed * 40 + i * 2.4) * 16 * s,
                p.y - 34 * s + Math.cos(p.seed * 31 + i * 1.7) * 10 * s, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (p.kind === "palm") {
    shadow(ctx, p.x, p.y + 4, 16 * s);
    ctx.strokeStyle = "#8a6a42"; ctx.lineWidth = 5 * s; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.quadraticCurveTo(p.x + 6 * s, p.y - 26 * s, p.x + 13 * s, p.y - 40 * s);
    ctx.stroke();
    ctx.strokeStyle = "#4d8f45"; ctx.lineWidth = 4 * s;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI * 0.15 - i * 0.42;
      ctx.beginPath();
      ctx.moveTo(p.x + 13 * s, p.y - 40 * s);
      ctx.quadraticCurveTo(p.x + 13 * s + Math.cos(a) * 18 * s, p.y - 40 * s + Math.sin(a) * 14 * s - 6,
                           p.x + 13 * s + Math.cos(a) * 27 * s, p.y - 40 * s + Math.sin(a) * 22 * s + 8);
      ctx.stroke();
    }
  } else if (p.kind === "boulder" || p.kind === "rock") {
    shadow(ctx, p.x, p.y + 3, 14 * s);
    ctx.fillStyle = p.kind === "boulder" ? "#7d7f83" : "#96938c";
    ctx.beginPath();
    ctx.moveTo(p.x - 14 * s, p.y + 3);
    ctx.lineTo(p.x - 9 * s, p.y - 13 * s);
    ctx.lineTo(p.x + 3 * s, p.y - 19 * s);
    ctx.lineTo(p.x + 14 * s, p.y - 6 * s);
    ctx.lineTo(p.x + 12 * s, p.y + 3);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.beginPath();
    ctx.moveTo(p.x - 9 * s, p.y - 13 * s);
    ctx.lineTo(p.x + 3 * s, p.y - 19 * s);
    ctx.lineTo(p.x + 6 * s, p.y - 8 * s);
    ctx.lineTo(p.x - 4 * s, p.y - 6 * s);
    ctx.closePath(); ctx.fill();
  } else if (p.kind === "crystal") {
    const glow = 0.6 + Math.sin(time * 3 + p.seed * 20) * 0.4;
    ctx.fillStyle = `rgba(150,220,255,${0.35 * glow})`;
    ctx.beginPath(); ctx.arc(p.x, p.y - 10 * s, 17 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#a8dcf0";
    for (const [dx, h] of [[-7, 16], [0, 24], [7, 13]]) {
      ctx.beginPath();
      ctx.moveTo(p.x + (dx - 4) * s, p.y);
      ctx.lineTo(p.x + dx * s, p.y - h * s);
      ctx.lineTo(p.x + (dx + 4) * s, p.y);
      ctx.closePath(); ctx.fill();
    }
  } else if (p.kind === "flowers") {
    const cols = ["#e88bb0", "#f2d06b", "#ffffff", "#b49ce0"];
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = cols[(i + (p.seed * 10 | 0)) % 4];
      ctx.beginPath();
      ctx.arc(p.x + Math.sin(p.seed * 50 + i * 2.2) * 12 * s,
              p.y + Math.cos(p.seed * 44 + i * 1.9) * 7 * s, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p.kind === "bush" || p.kind === "reed") {
    ctx.fillStyle = p.kind === "bush" ? "#557f3e" : "#7d9c52";
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(p.x + (i - 1.5) * 7 * s, p.y - 5 * s - (i % 2) * 4 * s, 8 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    if (p.kind === "bush") {
      ctx.fillStyle = "#c94f6d";
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(p.x + Math.sin(p.seed * 60 + i * 2.6) * 11 * s, p.y - 8 * s + Math.cos(i * 2.1) * 5 * s, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (p.kind === "lamp") {
    ctx.strokeStyle = "#3c4650"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(p.x, p.y + 14); ctx.lineTo(p.x, p.y - 16); ctx.stroke();
    const glow = 0.55 + Math.sin(time * 6 + p.seed * 30) * 0.12;
    ctx.fillStyle = `rgba(255,205,110,${glow * 0.5})`;
    ctx.beginPath(); ctx.arc(p.x, p.y - 20, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffd98a";
    roundRect(ctx, p.x - 4.5, p.y - 25, 9, 11, 2); ctx.fill();
    ctx.strokeStyle = "#3c4650"; ctx.lineWidth = 1.8;
    ctx.strokeRect(p.x - 4.5, p.y - 25, 9, 11);
  } else if (p.kind === "shell") {
    ctx.fillStyle = "#f2e3d5";
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 5 * s, 3.6 * s, p.seed * 3, 0, Math.PI * 2); ctx.fill();
  }
}
