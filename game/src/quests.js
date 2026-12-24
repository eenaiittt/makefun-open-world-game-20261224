// The quest chain as a small state machine. Each quest knows its giver,
// its target anchor and what counts as progress; the tracker and the
// gold route on the ground both read from here, so they never disagree.
import { QUESTS } from "./config.js";
import { tileCenter } from "./world.js";

export function makeQuestState() {
  return { index: 0, stage: "offer", progress: 0, done: [] };
}

export function currentQuest(state) {
  return state.index < QUESTS.length ? QUESTS[state.index] : null;
}

export function questTarget(world, state) {
  const quest = currentQuest(state);
  if (!quest) return null;
  if (state.stage === "offer") {
    const giverHome = { letter: "emberfall", herbs: "lakemira", beacons: "emberfall",
                        slimes: "embermine", escort: "emberfall", treasure: "emberfall" };
    const anchor = world.anchors[giverHome[quest.id]];
    return tileCenter(anchor.gx, anchor.gy);
  }
  if (quest.id === "beacons" && state.progress >= 1) {
    const east = world.anchors.beacon2;
    return tileCenter(east.gx, east.gy);
  }
  const anchor = world.anchors[quest.target];
  return tileCenter(anchor.gx, anchor.gy);
}

export function questSummary(state) {
  const quest = currentQuest(state);
  if (!quest) return { title: "The Vale Is Yours", text: "Every road walked, every beacon lit. Free-roam the vale, finish the lore stones, and ride where you please." };
  const need = quest.need ? `  (${state.progress}/${quest.need})` : "";
  const verb = state.stage === "offer" ? `Speak with ${quest.giver}.` : quest.text;
  return { title: quest.title, text: verb + need, giver: quest.giver };
}

// Progress events arrive from the world: herbs gathered, beacons lit,
// slimes driven off. Returns "complete" when the chain should advance.
export function questProgress(state, kind) {
  const quest = currentQuest(state);
  if (!quest || state.stage !== "active") return null;
  const counts = { herbs: "herb", beacons: "beacon", slimes: "slime" };
  if (counts[quest.id] !== kind) return null;
  state.progress += 1;
  return state.progress >= (quest.need || 1) ? "complete" : "progress";
}

export function acceptQuest(state) {
  if (state.stage === "offer") state.stage = "active";
}

export function completeQuest(game) {
  const state = game.quests;
  const quest = currentQuest(state);
  if (!quest) return null;
  game.player.gold += quest.reward;
  gainXp(game, quest.xp);
  state.done.push(quest.id);
  state.index += 1;
  state.stage = "offer";
  state.progress = 0;
  return quest;
}

export function gainXp(game, amount) {
  const p = game.player;
  p.xp += amount;
  const need = p.level * 100;
  if (p.xp >= need) {
    p.xp -= need;
    p.level += 1;
    p.maxHp += 14;
    p.hp = p.maxHp;
    return true;
  }
  return false;
}

// Arrival quests finish by reaching their anchor; the escort finishes
// only while the cartographer walks with you, which the caller tracks.
export function checkArrival(game) {
  const state = game.quests;
  const quest = currentQuest(state);
  if (!quest || state.stage !== "active" || quest.need) return false;
  const target = questTarget(game.world, state);
  const d = Math.hypot(game.player.x - target.x, game.player.y - target.y);
  if (quest.id === "escort" && !game.escorting) return false;
  return d < 110;
}

export const QUEST_COUNT = QUESTS.length;
