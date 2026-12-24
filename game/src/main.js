// Emberfall Vale: boot, the game loop, interactions and the day cycle.
// Static files only — open game/index.html in a desktop browser and play.
import { WORLD_W, WORLD_H, LORE } from "./config.js";
import { generateWorld, tileCenter } from "./world.js";
import { paintGround, drawWorld } from "./render.js";
import { makePlayer, makeHorse, makeNpcs, makeEnemies, moveHero,
         updateNpcs, updateEnemies, updateParticles, swingSword, spawnParticle } from "./entities.js";
import { makeQuestState, currentQuest, questTarget, questProgress,
         acceptQuest, completeQuest, checkArrival, gainXp } from "./quests.js";
import { makeInput, aimAngle } from "./input.js";
import { makeAudio } from "./audio.js";
import { paintMap, drawHud, drawMinimap, drawDialogue, drawFullMap, drawTitle, drawHelp } from "./hud.js";
import { applyShot } from "./shots.js";
import { clamp } from "./rng.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const input = makeInput(canvas);
const audio = makeAudio();
const params = new URLSearchParams(location.search);

const world = generateWorld(params.get("seed") || undefined);
const game = {
  world,
  ground: paintGround(world),
  mapCanvas: paintMap(world),
  player: makePlayer(world),
  horse: makeHorse(world),
  npcs: makeNpcs(world),
  enemies: makeEnemies(world),
  particles: [],
  quests: makeQuestState(),
  beacons: new Set(),
  cam: { x: 0, y: 0 },
  camFocus: null,
  time: 0,
  dayTime: 0.36,               // 0 dawn … 0.5 noon … 0.78 dusk … 1 night
  night: 0, dusk: 0, clockLabel: "☀ morning",
  mode: "title",               // title | play | map | help | paused
  dialogue: null, toast: null, prompt: null,
  routeTarget: null, escorting: false, shotMode: null,
  loreRead: 0, kills: 0,
};

function toast(text) {
  game.toast = { text, until: game.time + 4.2 };
}

function nearestNpc() {
  let best = null, bestD = 92;
  for (const npc of game.npcs) {
    const d = Math.hypot(npc.x - game.player.x, npc.y - game.player.y);
    if (d < bestD) { best = npc; bestD = d; }
  }
  return best;
}

// One key, E, does whatever the vale offers here: talk, gather, light,
// open, read, rest. The prompt always names it before it happens.
function interact() {
  const p = game.player;
  const quest = currentQuest(game.quests);
  const npc = nearestNpc();
  if (game.dialogue) { game.dialogue = null; return; }
  if (npc) {
    if (quest && game.quests.stage === "offer" && npc.name === quest.giver) {
      acceptQuest(game.quests);
      if (quest.id === "escort") game.escorting = true;
      game.dialogue = { who: npc.name, text: `${quest.text} Follow the gold route — and mind the roads at dusk.` };
      audio.quest();
      toast(`Quest accepted: ${quest.title}`);
    } else {
      game.dialogue = { who: npc.name, text: npc.line };
    }
    return;
  }
  for (const herb of world.herbs) {
    if (!herb.taken && Math.hypot(herb.x - p.x, herb.y - p.y) < 46) {
      herb.taken = true;
      p.herbs += 1;
      audio.coin();
      toast(`Silverleaf gathered (${p.herbs})`);
      if (questProgress(game.quests, "herb") === "complete") finishQuest();
      return;
    }
  }
  for (const id of ["beacon1", "beacon2"]) {
    const anchor = world.anchors[id];
    const c = tileCenter(anchor.gx, anchor.gy);
    if (!game.beacons.has(id) && Math.hypot(c.x - p.x, c.y - p.y) < 96) {
      game.beacons.add(id);
      audio.quest();
      for (let i = 0; i < 30; i++)
        spawnParticle(game, c.x, c.y - 110, "#ffb066", 4.4, 1.1);
      toast(`${anchor.name} lit — the vale can see itself`);
      if (questProgress(game.quests, "beacon") === "complete") finishQuest();
      return;
    }
  }
  for (const chest of world.chests) {
    if (!chest.opened && Math.hypot(chest.x - p.x, chest.y - p.y) < 56) {
      chest.opened = true;
      p.gold += chest.gold;
      audio.coin();
      toast(`Chest opened: +${chest.gold} gold`);
      return;
    }
  }
  for (const stone of world.loreStones) {
    if (!stone.read && Math.hypot(stone.x - p.x, stone.y - p.y) < 52) {
      stone.read = true;
      game.loreRead += 1;
      if (gainXp(game, 12)) audio.level();
      game.dialogue = { who: `Lore stone ${game.loreRead} / ${world.loreStones.length}`,
                        text: LORE[game.loreRead % LORE.length] };
      return;
    }
  }
  const inn = world.houses.find((h) => h.kind === "inn");
  if (inn && Math.hypot(inn.gx * 32 + 16 - p.x, inn.gy * 32 + 30 - p.y) < 110) {
    p.hp = p.maxHp;
    audio.quest();
    toast("Rested at The Gull Inn — health restored");
  }
}

function finishQuest() {
  const done = completeQuest(game);
  if (!done) return;
  audio.quest();
  toast(`Quest complete: ${done.title}  (+${done.reward} gold)`);
  if (done.id === "escort") game.escorting = false;
}

function updatePrompt() {
  const p = game.player;
  const npc = nearestNpc();
  if (game.dialogue) { game.prompt = null; return; }
  if (npc) { game.prompt = `E — talk to ${npc.name}`; return; }
  const near = (x, y, d) => Math.hypot(x - p.x, y - p.y) < d;
  if (world.herbs.some((h) => !h.taken && near(h.x, h.y, 46))) { game.prompt = "E — gather silverleaf"; return; }
  for (const id of ["beacon1", "beacon2"]) {
    const a = world.anchors[id], c = tileCenter(a.gx, a.gy);
    if (!game.beacons.has(id) && near(c.x, c.y, 96)) { game.prompt = `E — light the ${a.name}`; return; }
  }
  if (world.chests.some((c) => !c.opened && near(c.x, c.y, 56))) { game.prompt = "E — open the chest"; return; }
  if (world.loreStones.some((s) => !s.read && near(s.x, s.y, 52))) { game.prompt = "E — read the lore stone"; return; }
  if (!p.mounted && near(game.horse.x, game.horse.y, 84)) { game.prompt = "R — ride Biscuit"; return; }
  game.prompt = null;
}

function update(dt) {
  game.time += dt;
  // A full day turns in six minutes; dusk gilds the vale on the way.
  if (!game.shotMode) game.dayTime = (game.dayTime + dt / 360) % 1;
  const t = game.dayTime;
  game.night = t > 0.84 ? Math.min(1, (t - 0.84) / 0.1) : t < 0.08 ? 1 - t / 0.08 : 0;
  game.dusk = Math.max(0, 1 - Math.abs(t - 0.78) / 0.09);
  game.clockLabel = t < 0.14 ? "☀ dawn" : t < 0.45 ? "☀ morning" :
    t < 0.68 ? "☀ afternoon" : t < 0.86 ? "☀ dusk" : "☾ night";
  audio.update(game.time);

  if (input.consume("KeyM")) game.mode = game.mode === "map" ? "play" : "map";
  if (input.consume("KeyH")) game.mode = game.mode === "help" ? "play" : "help";
  if (input.consume("KeyP")) game.mode = game.mode === "paused" ? "play" : "paused";
  if (input.consume("KeyN")) toast(audio.toggleMute() ? "Tune muted" : "Tune playing");
  if (game.mode === "title" && (input.consume("Enter") || input.consume("MouseSwing"))) {
    game.mode = "play";
    audio.unlock();
    toast("Speak with Mayor Brin in Emberfall Town");
  }
  if (game.mode !== "play") return;
  if (game.shotMode) {
    // Screenshot poses hold still: animation runs, nobody wanders off.
    game.routeTarget = questTarget(world, game.quests);
    updateParticles(game, dt);
    return;
  }

  input.update();
  game.player.aim = aimAngle(input, game.player, game.cam);
  moveHero(game, input, dt);
  updateNpcs(game, dt);
  updateEnemies(game, dt, (enemy) => {
    const p = game.player;
    p.hp -= enemy.kind === "wolf" ? 11 : 8;
    p.hurtCd = 0.8;
    audio.hurt();
    toast(enemy.kind === "wolf" ? "A vale wolf bites!" : "An ember slime splashes you!");
    if (p.hp <= 0) {
      const start = tileCenter(20, 40);
      p.x = start.x; p.y = start.y; p.hp = p.maxHp; p.mounted = false;
      toast("You wake at The Gull Inn, bruised but breathing");
    }
  });
  updateParticles(game, dt);

  if (input.consume("MouseSwing") || input.consume("KeyF")) {
    audio.unlock();
    if (swingSword(game, onKill)) audio.hit(); else audio.swing();
  }
  if (input.consume("KeyE")) interact();
  if (input.consume("KeyR")) {
    const p = game.player;
    if (p.mounted) {
      p.mounted = false;
      game.horse.x = p.x + 40; game.horse.y = p.y + 10;
      toast("Dismounted — Biscuit waits nearby");
    } else if (Math.hypot(game.horse.x - p.x, game.horse.y - p.y) < 110) {
      p.mounted = true;
      audio.neigh();
      toast("Riding Biscuit — Shift is not needed, he is fast");
    } else toast("Biscuit is not close enough to mount");
  }

  // The escort walks the road behind you until the harbour.
  if (game.escorting) {
    const ilya = game.npcs.find((n) => n.name === "Cartographer Ilya");
    const d = Math.hypot(ilya.x - game.player.x, ilya.y - game.player.y);
    if (d > 74) {
      ilya.x += (game.player.x - ilya.x) / d * 215 * dt;
      ilya.y += (game.player.y - ilya.y) / d * 215 * dt;
      ilya.moving = true;
    } else ilya.moving = false;
  }

  const quest = currentQuest(game.quests);
  for (const npc of game.npcs)
    npc.questMark = Boolean(quest && game.quests.stage === "offer" && npc.name === quest.giver);
  game.routeTarget = questTarget(world, game.quests);
  if (checkArrival(game)) finishQuest();
  updatePrompt();
}

function onKill(enemy) {
  game.kills += 1;
  const gold = enemy.kind === "wolf" ? 14 : 9;
  game.player.gold += gold;
  if (gainXp(game, enemy.kind === "wolf" ? 26 : 18)) {
    audio.level();
    toast(`Level ${game.player.level}! The vale feels smaller`);
  } else toast(`${enemy.kind === "wolf" ? "Wolf" : "Slime"} defeated (+${gold} gold)`);
  if (enemy.kind === "slime" && questProgress(game.quests, "slime") === "complete")
    finishQuest();
}

function draw() {
  const focus = game.camFocus && game.mode === "title" ? game.camFocus : game.player;
  game.cam.x = clamp(focus.x - 640, 0, WORLD_W - 1280);
  game.cam.y = clamp(focus.y - 360, 0, WORLD_H - 720);
  drawWorld(ctx, game);
  if (game.mode === "title") { drawTitle(ctx, game); return; }
  drawHud(ctx, game);
  drawMinimap(ctx, game);
  drawDialogue(ctx, game);
  if (game.mode === "map") drawFullMap(ctx, game);
  if (game.mode === "help") drawHelp(ctx, game);
  if (game.mode === "paused") {
    ctx.fillStyle = "rgba(14,20,28,0.55)";
    ctx.fillRect(0, 0, 1280, 720);
    ctx.fillStyle = "#f3e9cf";
    ctx.font = "bold 44px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Paused — P to resume", 640, 370);
    ctx.textAlign = "left";
  }
}

const shot = params.get("shot");
if (shot) {
  applyShot(game, shot);
  document.getElementById("hint").style.display = "none";
}
game.routeTarget = questTarget(world, game.quests);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for play-testing: the whole game, inspectable.
window.__emberfall = game;
