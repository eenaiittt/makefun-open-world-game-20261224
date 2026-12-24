// The landmarks: big silhouettes that read at a glance in a screenshot
// and pull the player across the vale toward the next quest.
import { shadow } from "./sprites.js";

function label(ctx, x, y, text) {
  ctx.font = "bold 15px Georgia, serif";
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = "rgba(24,34,44,0.72)";
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - 13, w, 26, 13);
  ctx.fill();
  ctx.strokeStyle = "rgba(232,182,76,0.85)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = "#f3e9cf";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 1);
}

export function drawLandmark(ctx, mark, time, state) {
  const x = mark.gx * 32 + 16, y = mark.gy * 32 + 28;
  if (mark.id === "lighthouse") {
    shadow(ctx, x, y + 6, 34, 11);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? "#c94f4f" : "#f3ead8";
      const w = 44 - i * 5;
      ctx.fillRect(x - w / 2, y - 26 - i * 30, w, 30);
    }
    ctx.fillStyle = "#22303c";
    ctx.fillRect(x - 17, y - 196, 34, 22);
    const beam = 0.5 + Math.sin(time * 0.9) * 0.5;
    ctx.fillStyle = `rgba(255,224,150,${0.16 + beam * 0.2})`;
    ctx.beginPath();
    ctx.moveTo(x, y - 185);
    ctx.lineTo(x - 230, y - 230 + beam * 60);
    ctx.lineTo(x - 230, y - 150 + beam * 60);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd98a";
    ctx.beginPath(); ctx.arc(x, y - 185, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#a64b3a";
    ctx.beginPath();
    ctx.moveTo(x - 22, y - 196); ctx.lineTo(x, y - 226); ctx.lineTo(x + 22, y - 196);
    ctx.closePath(); ctx.fill();
  } else if (mark.id === "windmill") {
    shadow(ctx, x, y + 6, 38, 12);
    ctx.fillStyle = "#e9dcc0";
    ctx.beginPath();
    ctx.moveTo(x - 30, y); ctx.lineTo(x - 17, y - 118);
    ctx.lineTo(x + 17, y - 118); ctx.lineTo(x + 30, y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8a5a34";
    ctx.beginPath();
    ctx.moveTo(x - 24, y - 114); ctx.lineTo(x, y - 146); ctx.lineTo(x + 24, y - 114);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6e4a2f";
    ctx.fillRect(x - 9, y - 34, 18, 34);
    ctx.fillStyle = "#ffd98a";
    ctx.fillRect(x - 7, y - 88, 14, 16);
    // four sails turning slow enough to count
    ctx.save();
    ctx.translate(x, y - 128);
    ctx.rotate(time * 0.45);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = "#f3e9cf";
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(10, -18); ctx.lineTo(16, -78); ctx.lineTo(2, -84);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#8a6a42"; ctx.lineWidth = 2.4; ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = "#5d3d24";
    ctx.beginPath(); ctx.arc(x, y - 128, 7, 0, Math.PI * 2); ctx.fill();
  } else if (mark.id === "stones") {
    shadow(ctx, x, y + 8, 92, 20);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const sx = x + Math.cos(a) * 74, sy = y + Math.sin(a) * 30;
      const h = 52 + ((i * 37) % 26);
      ctx.fillStyle = i % 2 ? "#8b8d90" : "#7a7d82";
      ctx.beginPath();
      ctx.moveTo(sx - 13, sy + 6);
      ctx.lineTo(sx - 9, sy - h);
      ctx.lineTo(sx + 8, sy - h - 7);
      ctx.lineTo(sx + 13, sy + 6);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(sx - 9, sy - h, 6, h);
    }
    const pulse = 0.5 + Math.sin(time * 2.2) * 0.5;
    ctx.strokeStyle = `rgba(150,220,255,${0.35 + pulse * 0.4})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y + 4, 74, 30, 0, 0, Math.PI * 2); ctx.stroke();
  }
  label(ctx, x, y + 34, mark.name);
}

// Second half of the landmark set, dispatched from drawLandmarkBig below.
function drawFalls(ctx, x, y, time) {
  shadow(ctx, x, y + 10, 70, 16);
  ctx.fillStyle = "#7d7f83";
  ctx.beginPath();
  ctx.moveTo(x - 78, y + 6); ctx.lineTo(x - 52, y - 118);
  ctx.lineTo(x + 52, y - 118); ctx.lineTo(x + 78, y + 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8f9296";
  ctx.beginPath();
  ctx.moveTo(x - 52, y - 118); ctx.lineTo(x + 52, y - 118);
  ctx.lineTo(x + 34, y - 88); ctx.lineTo(x - 34, y - 88);
  ctx.closePath(); ctx.fill();
  // three ribbons of falling water with moving foam
  for (const [dx, w] of [[-30, 20], [0, 26], [30, 20]]) {
    const grad = ctx.createLinearGradient(x, y - 112, x, y + 4);
    grad.addColorStop(0, "#cfeaf6");
    grad.addColorStop(1, "#5da3c4");
    ctx.fillStyle = grad;
    ctx.fillRect(x + dx - w / 2, y - 112, w, 116);
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      const fy = y - 104 + ((time * 130 + i * 31 + dx) % 108);
      ctx.beginPath();
      ctx.moveTo(x + dx - w / 2 + 3, fy);
      ctx.lineTo(x + dx + w / 2 - 3, fy + 7);
      ctx.stroke();
    }
  }
  ctx.fillStyle = "rgba(230,246,252,0.85)";
  for (let i = 0; i < 7; i++) {
    const t = (time * 0.8 + i / 7) % 1;
    ctx.beginPath();
    ctx.arc(x - 44 + i * 15, y + 6 - t * 16, 5 + t * 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDragon(ctx, x, y, time) {
  shadow(ctx, x, y + 12, 96, 20);
  const stone = "#6f7a72", dark = "#59645c", moss = "#5c8f45";
  // coiled body
  ctx.fillStyle = stone;
  ctx.beginPath(); ctx.ellipse(x, y - 26, 84, 40, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath(); ctx.ellipse(x - 8, y - 40, 62, 30, 0, 0, Math.PI * 2); ctx.fill();
  // neck rising to a horned head with one ember eye
  ctx.strokeStyle = stone; ctx.lineWidth = 34; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x + 44, y - 44);
  ctx.quadraticCurveTo(x + 84, y - 96, x + 66, y - 142);
  ctx.stroke();
  ctx.fillStyle = stone;
  ctx.beginPath(); ctx.ellipse(x + 62, y - 150, 30, 19, -0.35, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 88, y - 140, 17, 10, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = 6;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(x + 48, y - 164);
    ctx.quadraticCurveTo(x + 30, y - 188 + s * 4, x + 16, y - 184 + s * 10);
    ctx.stroke();
  }
  const ember = 0.65 + Math.sin(time * 3.4) * 0.35;
  ctx.fillStyle = `rgba(255,150,60,${ember})`;
  ctx.beginPath(); ctx.arc(x + 70, y - 156, 4.6, 0, Math.PI * 2); ctx.fill();
  // folded wings with moss along the ribs
  for (const s of [-1, 1]) {
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(x + s * 10, y - 62);
    ctx.quadraticCurveTo(x + s * 96, y - 138, x + s * 118, y - 66);
    ctx.quadraticCurveTo(x + s * 70, y - 82, x + s * 58, y - 40);
    ctx.quadraticCurveTo(x + s * 30, y - 58, x + s * 10, y - 62);
    ctx.fill();
    ctx.strokeStyle = moss; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + s * 16, y - 64);
    ctx.quadraticCurveTo(x + s * 80, y - 118, x + s * 112, y - 70);
    ctx.stroke();
  }
  // hoard glinting at its feet
  for (let i = 0; i < 26; i++) {
    const hx = x - 70 + ((i * 53) % 140), hy = y + 8 + ((i * 29) % 18);
    ctx.fillStyle = i % 3 ? "#e8b64c" : "#f6d67c";
    ctx.beginPath(); ctx.arc(hx, hy, 3.4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBeacon(ctx, x, y, time, lit) {
  shadow(ctx, x, y + 6, 30, 10);
  ctx.fillStyle = "#8b8d90";
  ctx.beginPath();
  ctx.moveTo(x - 24, y); ctx.lineTo(x - 13, y - 92);
  ctx.lineTo(x + 13, y - 92); ctx.lineTo(x + 24, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 24 + i * 3, y - i * 23);
    ctx.lineTo(x + 24 - i * 3, y - i * 23);
    ctx.stroke();
  }
  ctx.fillStyle = "#3c4650";
  ctx.beginPath(); ctx.ellipse(x, y - 98, 21, 8, 0, 0, Math.PI * 2); ctx.fill();
  if (lit) {
    const flick = Math.sin(time * 11) * 4;
    const grad = ctx.createRadialGradient(x, y - 116, 4, x, y - 116, 44);
    grad.addColorStop(0, "rgba(255,214,130,0.95)");
    grad.addColorStop(1, "rgba(255,140,50,0)");
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(x, y - 116, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff9a3c";
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 98);
    ctx.quadraticCurveTo(x - 6, y - 132 + flick, x, y - 146 + flick);
    ctx.quadraticCurveTo(x + 8, y - 130 - flick, x + 13, y - 98);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd98a";
    ctx.beginPath();
    ctx.moveTo(x - 6, y - 98);
    ctx.quadraticCurveTo(x, y - 122 + flick, x + 6, y - 98);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = "#5d3d24";
    ctx.fillRect(x - 12, y - 104, 24, 7);
  }
}

// Ruins and shrine and mine mouth: smaller, but each unmistakable.
function drawSite(ctx, place, time) {
  const x = place.gx * 32 + 16, y = place.gy * 32 + 28;
  if (place.kind === "ruins") {
    shadow(ctx, x, y + 8, 86, 18);
    for (let i = 0; i < 6; i++) {
      const cx = x - 72 + i * 29, h = [88, 54, 104, 40, 76, 60][i];
      ctx.fillStyle = "#ddd2b8";
      ctx.fillRect(cx - 9, y - h, 18, h);
      ctx.fillStyle = "#c9bb9c";
      ctx.fillRect(cx - 12, y - h - 8, 24, 9);
      ctx.fillRect(cx - 12, y - 8, 24, 8);
    }
    ctx.fillStyle = "#ddd2b8";
    ctx.fillRect(x - 84, y - 118, 92, 13);
    const glow = 0.5 + Math.sin(time * 2.6) * 0.5;
    ctx.fillStyle = `rgba(232,182,76,${0.5 + glow * 0.5})`;
    ctx.beginPath(); ctx.arc(x, y - 34, 9, 0, Math.PI * 2); ctx.fill();
  } else if (place.kind === "shrine") {
    shadow(ctx, x, y + 6, 44, 12);
    ctx.fillStyle = "#e8edf2";
    ctx.fillRect(x - 30, y - 16, 60, 16);
    ctx.fillRect(x - 22, y - 30, 44, 14);
    ctx.fillStyle = "#7a86a8";
    ctx.beginPath();
    ctx.moveTo(x - 36, y - 62); ctx.lineTo(x, y - 92); ctx.lineTo(x + 36, y - 62);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#a64b3a";
    ctx.fillRect(x - 26, y - 62, 8, 32);
    ctx.fillRect(x + 18, y - 62, 8, 32);
    ctx.fillStyle = "#ffd98a";
    ctx.beginPath(); ctx.arc(x, y - 44, 7, 0, Math.PI * 2); ctx.fill();
  } else if (place.kind === "mine") {
    shadow(ctx, x, y + 6, 58, 14);
    ctx.fillStyle = "#6b6e73";
    ctx.beginPath();
    ctx.moveTo(x - 62, y); ctx.lineTo(x - 30, y - 74);
    ctx.lineTo(x + 34, y - 74); ctx.lineTo(x + 62, y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#241a12";
    ctx.beginPath();
    ctx.moveTo(x - 20, y); ctx.lineTo(x - 20, y - 34);
    ctx.quadraticCurveTo(x, y - 54, x + 20, y - 34);
    ctx.lineTo(x + 20, y);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#8a5a34"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(x - 24, y); ctx.lineTo(x - 24, y - 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 24, y); ctx.lineTo(x + 24, y - 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 28, y - 42); ctx.lineTo(x + 28, y - 42); ctx.stroke();
    ctx.fillStyle = "#e8b64c";
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("EMBER MINE", x, y - 56);
  }
  label(ctx, x, y + 34, place.name);
}

export function drawLandmarkBig(ctx, mark, time, state) {
  const x = mark.gx * 32 + 16, y = mark.gy * 32 + 28;
  if (mark.id === "falls") { drawFalls(ctx, x, y, time); label(ctx, x, y + 34, mark.name); }
  else if (mark.id === "dragon") { drawDragon(ctx, x, y, time); label(ctx, x, y + 40, mark.name); }
  else if (mark.id.startsWith("beacon")) {
    drawBeacon(ctx, x, y, time, state.beacons.has(mark.id));
    label(ctx, x, y + 34, mark.name + (state.beacons.has(mark.id) ? " — lit" : ""));
  } else drawLandmark(ctx, mark, time, state);
}

export { drawSite, label as drawPlaceLabel };
