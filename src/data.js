export const COLS = 7;
export const ROWS = 8;
export const SAVE_KEY = "lane-lights-save-v1";
export const ENERGY_MAX = 80;
export const ENERGY_REGEN_MS = 4000;

export const CHAINS = {
  lantern: {
    id: "lantern",
    name: "灯笼",
    color: "#ff4d6d",
    glow: "#ffd166",
    items: [
      { name: "竹丝", glyph: "bamboo" },
      { name: "灯骨", glyph: "frame" },
      { name: "素灯", glyph: "plain" },
      { name: "红灯笼", glyph: "red" },
      { name: "彩绘灯", glyph: "paint" },
      { name: "流苏宫灯", glyph: "palace" },
      { name: "龙凤灯王", glyph: "king" },
    ],
  },
  pastry: {
    id: "pastry",
    name: "点心",
    color: "#ff9f1c",
    glow: "#ffe08a",
    items: [
      { name: "面粉", glyph: "flour" },
      { name: "面团", glyph: "dough" },
      { name: "生坯", glyph: "raw" },
      { name: "小笼包", glyph: "bao" },
      { name: "蟹黄包", glyph: "crab" },
      { name: "八宝盒", glyph: "box" },
      { name: "百味宴", glyph: "feast" },
    ],
  },
  flower: {
    id: "flower",
    name: "花艺",
    color: "#2ee6a6",
    glow: "#d4ff7a",
    items: [
      { name: "花籽", glyph: "seed" },
      { name: "嫩芽", glyph: "sprout" },
      { name: "花苞", glyph: "bud" },
      { name: "茉莉", glyph: "jasmine" },
      { name: "桂花束", glyph: "osman" },
      { name: "花篮", glyph: "basket" },
      { name: "满庭芳", glyph: "garden" },
    ],
  },
  tea: {
    id: "tea",
    name: "茶器",
    color: "#4cc9f0",
    glow: "#b8f2ff",
    items: [
      { name: "陶土", glyph: "clay" },
      { name: "杯坯", glyph: "blank" },
      { name: "青瓷杯", glyph: "cup" },
      { name: "茶壶", glyph: "pot" },
      { name: "茶盘", glyph: "tray" },
      { name: "茶席", glyph: "seat" },
      { name: "御茶宴", glyph: "banquet" },
    ],
  },
};

export const GENERATORS = [
  {
    id: "paper",
    name: "纸坊",
    chain: "lantern",
    unlockOrders: 0,
    spawn: [1, 1, 1, 2],
  },
  {
    id: "dough",
    name: "面案",
    chain: "pastry",
    unlockOrders: 0,
    spawn: [1, 1, 1, 2],
  },
  {
    id: "bloom",
    name: "花桶",
    chain: "flower",
    unlockOrders: 1,
    spawn: [1, 1, 1, 2],
  },
  {
    id: "kiln",
    name: "陶轮",
    chain: "tea",
    unlockOrders: 3,
    spawn: [1, 1, 1, 2],
  },
];

export const SCENE_STAGES = [
  {
    at: 0,
    title: "熄灯的巷口",
    line: "巷口的灯灭了很久。你支起纸坊，想把这条巷子重新点亮。",
  },
  {
    at: 1,
    title: "第一盏灯",
    line: "第一盏灯亮了。阿婆站在门口，说巷子好像醒了一点。",
  },
  {
    at: 2,
    title: "面摊支起",
    line: "热气从笼屉里冒出来。路过的人开始在巷口停步。",
  },
  {
    at: 4,
    title: "花摊开张",
    line: "茉莉和桂花摆上木架，夜色一下子有了香味。",
  },
  {
    at: 6,
    title: "茶馆开门",
    line: "青瓷杯碰在一起。茶馆的木门终于推开了。",
  },
  {
    at: 8,
    title: "整巷通明",
    line: "灯笼一串串亮到巷尾。孩子们追着光跑。",
  },
  {
    at: 11,
    title: "夜市开幕",
    line: "鼓点响起。熄灯的巷口，重新成了夜里最亮的地方。",
  },
];

export const CAMPAIGN = [
  {
    id: "o1",
    who: "阿婆",
    want: [{ chain: "lantern", tier: 2, n: 1 }],
    coins: 18,
    energy: 6,
    story: "阿婆要一盏素灯，挂在自家门楣上。",
  },
  {
    id: "o2",
    who: "面摊阿强",
    want: [{ chain: "pastry", tier: 3, n: 1 }],
    coins: 22,
    energy: 4,
    story: "第一笼小笼包出锅，巷口有了热气。",
  },
  {
    id: "o3",
    who: "花匠小满",
    want: [{ chain: "flower", tier: 3, n: 1 }],
    coins: 24,
    energy: 6,
    story: "小满把茉莉摆上架，花摊就算开张了。",
  },
  {
    id: "o4",
    who: "灯匠老周",
    want: [
      { chain: "lantern", tier: 4, n: 1 },
      { chain: "pastry", tier: 2, n: 1 },
    ],
    coins: 36,
    energy: 8,
    story: "红灯笼挂上巷口，夜路不再黑。",
  },
  {
    id: "o5",
    who: "茶娘青禾",
    want: [{ chain: "tea", tier: 3, n: 1 }],
    coins: 30,
    energy: 6,
    story: "第一只青瓷杯烧好，茶馆有了开门的理由。",
  },
  {
    id: "o6",
    who: "阿婆",
    want: [
      { chain: "flower", tier: 4, n: 1 },
      { chain: "lantern", tier: 3, n: 1 },
    ],
    coins: 40,
    energy: 8,
    story: "阿婆把花和灯一起摆上窗台。",
  },
  {
    id: "o7",
    who: "面摊阿强",
    want: [{ chain: "pastry", tier: 5, n: 1 }],
    coins: 44,
    energy: 8,
    story: "蟹黄包成了巷口的招牌。",
  },
  {
    id: "o8",
    who: "灯匠老周",
    want: [{ chain: "lantern", tier: 5, n: 1 }],
    coins: 48,
    energy: 10,
    story: "彩绘灯一盏接一盏，巷腰也亮了。",
  },
  {
    id: "o9",
    who: "茶娘青禾",
    want: [
      { chain: "tea", tier: 4, n: 1 },
      { chain: "pastry", tier: 4, n: 1 },
    ],
    coins: 56,
    energy: 10,
    story: "茶香混着包子香，客人坐满了条凳。",
  },
  {
    id: "o10",
    who: "花匠小满",
    want: [{ chain: "flower", tier: 6, n: 1 }],
    coins: 60,
    energy: 10,
    story: "花篮挂上檐角，夜市有了颜色。",
  },
  {
    id: "o11",
    who: "巷口众人",
    want: [
      { chain: "lantern", tier: 6, n: 1 },
      { chain: "tea", tier: 5, n: 1 },
      { chain: "flower", tier: 5, n: 1 },
    ],
    coins: 88,
    energy: 16,
    story: "整条巷子亮起来。熄灯的日子结束了。",
  },
];

export function itemKey(chain, tier) {
  return `${chain}:${tier}`;
}

export function parseKey(key) {
  const [chain, tier] = key.split(":");
  return { chain, tier: Number(tier) };
}

export function itemInfo(chain, tier) {
  const c = CHAINS[chain];
  const item = c.items[tier - 1];
  return { chain, tier, chainName: c.name, color: c.color, glow: c.glow, ...item };
}

export function sellValue(tier) {
  return 2 ** (tier - 1);
}

export function sceneFor(completed) {
  let stage = SCENE_STAGES[0];
  for (const s of SCENE_STAGES) {
    if (completed >= s.at) stage = s;
  }
  return stage;
}

export function nextScene(completed) {
  return SCENE_STAGES.find((s) => s.at > completed) || null;
}
