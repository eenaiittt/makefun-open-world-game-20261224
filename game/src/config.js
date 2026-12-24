// The vale on one page: size, palette, places and the quest chain.
// Everything named here is drawn on the map, so names stay short and proud.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const TILE = 32;
export const GRID_W = 96;              // 3072 px of world, west to east
export const GRID_H = 64;              // 2048 px, north to south
export const WORLD_W = GRID_W * TILE;
export const WORLD_H = GRID_H * TILE;
export const SEED = "emberfall-vale-1";

export const PALETTE = {
  ink: "#22303c", parchment: "#f3e9cf", parchmentDim: "#d9c9a3",
  gold: "#e8b64c", ember: "#d96f32", leaf: "#4d7c3a", pine: "#2f5d3a",
  water: "#3d7ea6", waterDeep: "#2b5f82", sand: "#e3cf9e", rock: "#8b8d90",
  snow: "#eef2f2", roofRed: "#a64b3a", roofBlue: "#41618c", roofGold: "#c98f2e",
};

// Seven settlements the road network must join. gx/gy are tile anchors.
export const PLACES = [
  { id: "emberfall", name: "Emberfall Town", kind: "town",    gx: 20, gy: 38, houses: 14, roof: "#a64b3a" },
  { id: "pinewatch", name: "Pinewatch",      kind: "village", gx: 34, gy: 18, houses: 8,  roof: "#41618c" },
  { id: "lakemira",  name: "Lake Mira",      kind: "village", gx: 52, gy: 34, houses: 9,  roof: "#2e7d74" },
  { id: "sunspire",  name: "Sunspire Ruins", kind: "ruins",   gx: 70, gy: 16, houses: 0,  roof: "#c98f2e" },
  { id: "frostpeak", name: "Frostpeak Shrine", kind: "shrine", gx: 84, gy: 30, houses: 3, roof: "#7a86a8" },
  { id: "embermine", name: "Ember Mine",     kind: "mine",    gx: 62, gy: 50, houses: 6,  roof: "#6e4a2f" },
  { id: "gullharbor", name: "Harbor of Gulls", kind: "harbor", gx: 14, gy: 54, houses: 10, roof: "#41618c" },
];

// Landmarks that pull the eye across the horizon and anchor the map.
export const LANDMARKS = [
  { id: "lighthouse", name: "Gullwing Lighthouse", gx: 8,  gy: 60 },
  { id: "windmill",   name: "Old Barley Windmill", gx: 27, gy: 30 },
  { id: "stones",     name: "The Nine Stones",     gx: 44, gy: 24 },
  { id: "falls",      name: "Mira Falls",          gx: 56, gy: 26 },
  { id: "dragon",     name: "Dragon of Emberfall", gx: 76, gy: 42 },
  { id: "beacon1",    name: "West Beacon",         gx: 24, gy: 12 },
  { id: "beacon2",    name: "East Beacon",         gx: 78, gy: 10 },
];

// Roads the generator carves between anchors; bridges appear where a road
// crosses water, so every named place is reachable on foot and on horseback.
export const ROADS = [
  ["emberfall", "pinewatch"], ["emberfall", "gullharbor"],
  ["emberfall", "lakemira"], ["pinewatch", "stones"],
  ["stones", "sunspire"], ["lakemira", "falls"],
  ["lakemira", "embermine"], ["sunspire", "frostpeak"],
  ["embermine", "dragon"], ["dragon", "frostpeak"],
  ["gullharbor", "lighthouse"], ["emberfall", "windmill"],
  ["windmill", "beacon1"], ["sunspire", "beacon2"],
];

// The quest chain: each step names its giver, its target and its reward,
// and the tracker always shows the road to the next one.
export const QUESTS = [
  { id: "letter", title: "A Letter for Pinewatch", giver: "Mayor Brin",
    text: "Carry the mayor's sealed letter north to Pinewatch.",
    target: "pinewatch", reward: 40, xp: 30 },
  { id: "herbs", title: "Mira's Bitter Herbs", giver: "Herbalist Sella",
    text: "Gather 5 silverleaf herbs around Lake Mira.",
    target: "lakemira", need: 5, reward: 60, xp: 45 },
  { id: "beacons", title: "Light the Beacons", giver: "Warden Odo",
    text: "Light the West and East beacons so the vale can see itself.",
    target: "beacon1", need: 2, reward: 90, xp: 70 },
  { id: "slimes", title: "Slimes in the Mine", giver: "Foreman Rusk",
    text: "Drive 6 ember slimes out of the Ember Mine yard.",
    target: "embermine", need: 6, reward: 110, xp: 90 },
  { id: "escort", title: "The Cartographer's Road", giver: "Cartographer Ilya",
    text: "Escort Ilya's survey cart from Emberfall to the Harbor of Gulls.",
    target: "gullharbor", reward: 140, xp: 110 },
  { id: "treasure", title: "What the Dragon Guards", giver: "Old Tam",
    text: "Follow the old map to the Dragon of Emberfall and claim its hoard.",
    target: "dragon", reward: 220, xp: 160 },
];

export const NPC_NAMES = [
  "Mayor Brin", "Herbalist Sella", "Warden Odo", "Foreman Rusk",
  "Cartographer Ilya", "Old Tam", "Fisher Ana", "Smith Petra",
  "Baker Jon", "Sister Wren", "Ferryman Cole", "Tinker Mae",
];

export const LORE = [
  "The vale was a lake until the Dragon drank it dry, politely.",
  "Emberfall's first mayor won the job by out-staring a goat.",
  "Silverleaf only grows where the lake wind has argued with the shore.",
  "The Nine Stones count the years; nobody agrees on the total.",
  "A beacon lit at dusk can be seen from every roof in the vale.",
  "Slimes love ember dust the way cats love a warm windowsill.",
];
