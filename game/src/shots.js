// Screenshot poses (?shot=cover|play|map|ride). Each pose is a real
// state of the game — same world, same systems — arranged so the four
// screenshots prove map, character, route, landmarks, task and travel.
import { tileCenter } from "./world.js";
import { spawnParticle } from "./entities.js";

export function applyShot(game, name) {
  const p = game.player;
  const place = (id, dx = 0, dy = 0) => {
    const anchor = game.world.anchors[id];
    const c = tileCenter(anchor.gx, anchor.gy);
    p.x = c.x + dx; p.y = c.y + dy;
  };
  if (name === "cover") {
    // Title over Emberfall Town at golden hour, horse at the hero's side.
    game.mode = "title";
    game.dayTime = 0.72;
    place("emberfall", -30, 132);
    p.facing = 1; p.aim = -0.4;
    game.horse.x = p.x + 92; game.horse.y = p.y + 18; game.horse.facing = 1;
    game.camFocus = { x: p.x + 30, y: p.y - 46 };
  } else if (name === "play") {
    // Mid-quest in town: tracker, gold route, mayor, houses, windmill road.
    game.mode = "play";
    game.dayTime = 0.38;
    game.quests.index = 0;
    game.quests.stage = "active";
    place("emberfall", -16, 128);
    p.facing = 1; p.aim = -0.55; p.gold = 85; p.level = 2; p.hp = 92; p.maxHp = 114;
    game.horse.x = p.x - 128; game.horse.y = p.y + 30; game.horse.facing = 1;
    const mayor = game.npcs[0];
    mayor.x = p.x + 96; mayor.y = p.y - 30; mayor.questMark = true;
    game.toast = { text: "Quest accepted: A Letter for Pinewatch", until: game.time + 99 };
  } else if (name === "map") {
    game.mode = "map";
    game.dayTime = 0.42;
    game.quests.index = 2;
    game.quests.stage = "active";
    game.quests.progress = 1;
    game.beacons.add("beacon1");
    place("lakemira", -60, 120);
    p.aim = -0.9;
  } else if (name === "ride") {
    // Horseback over the river bridge toward Mira Falls at dusk.
    game.mode = "play";
    game.dayTime = 0.78;
    game.quests.index = 1;
    game.quests.stage = "active";
    game.quests.progress = 3;
    p.herbs = 3; p.gold = 140; p.level = 3; p.hp = 118; p.maxHp = 128;
    const road = tileCenter(47, 34);
    p.x = road.x; p.y = road.y + 6;
    p.mounted = true;
    p.facing = 1; p.aim = -0.35;
    p.vx = 300; p.moving = true;
    for (let i = 0; i < 26; i++)
      spawnParticle(game, p.x - 30 - i * 7, p.y + 14 + (i % 5), "rgba(220,198,160,0.85)", 4.6, 0.9);
    game.toast = { text: "Riding Biscuit — the falls road", until: game.time + 99 };
  }
  game.shotMode = name;
}

export const SHOT_NAMES = ["cover", "play", "map", "ride"];
