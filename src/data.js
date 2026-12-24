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
      { name: "竹篾" },
      { name: "灯架" },
      { name: "素纸灯" },
      { name: "红纱灯" },
      { name: "彩绘灯" },
      { name: "流苏宫灯" },
      { name: "灯会主灯" },
    ],
  },
  pastry: {
    id: "pastry",
    name: "夜食",
    color: "#ff9f1c",
    glow: "#ffe08a",
    items: [
      { name: "面粉" },
      { name: "面团" },
      { name: "生坯" },
      { name: "生煎" },
      { name: "锅贴" },
      { name: "蟹粉小笼" },
      { name: "灯会食盒" },
    ],
  },
  flower: {
    id: "flower",
    name: "花市",
    color: "#2ee6a6",
    glow: "#d4ff7a",
    items: [
      { name: "花籽" },
      { name: "嫩芽" },
      { name: "花苞" },
      { name: "茉莉" },
      { name: "桂花" },
      { name: "花篮" },
      { name: "满巷花" },
    ],
  },
  tea: {
    id: "tea",
    name: "茶器",
    color: "#4cc9f0",
    glow: "#b8f2ff",
    items: [
      { name: "陶土" },
      { name: "杯坯" },
      { name: "青瓷杯" },
      { name: "茶壶" },
      { name: "茶盘" },
      { name: "茶席" },
      { name: "灯会茶宴" },
    ],
  },
};

export const GENERATORS = [
  { id: "paper", name: "灯笼铺", chain: "lantern", unlockOrders: 0, spawn: [1, 1, 1, 2] },
  { id: "dough", name: "夜食摊", chain: "pastry", unlockOrders: 0, spawn: [1, 1, 1, 2] },
  { id: "bloom", name: "花市", chain: "flower", unlockOrders: 2, spawn: [1, 1, 1, 2] },
  { id: "kiln", name: "茶寮", chain: "tea", unlockOrders: 4, spawn: [1, 1, 1, 2] },
];

export const CHAPTERS = [
  {
    at: 0,
    title: "灯会停办",
    line: "灯会取消后，巷口只剩空绳和冷灶。你是新来的摊主，要把夜市一摊一摊带回来。",
    art: "/art/scene-0.jpg",
  },
  {
    at: 1,
    title: "第一盏灯",
    line: "你把第一盏灯挂上巷口。守巷的阿婆推开窗，说这条巷子好像醒了一点。",
    art: "/art/scene-1.jpg",
  },
  {
    at: 2,
    title: "面香回来",
    line: "夜食摊支起来，蒸笼冒出热气。路过的人开始在巷口停步。",
    art: "/art/scene-2.jpg",
  },
  {
    at: 3,
    title: "花灯相映",
    line: "花市开张。茉莉和桂花摆上木架，灯火里有了香味。",
    art: "/art/scene-3.jpg",
  },
  {
    at: 4,
    title: "红灯照路",
    line: "红纱灯一盏接一盏挂到巷腰，巷口更热闹了。",
    art: "/art/scene-3.jpg",
  },
  {
    at: 6,
    title: "茶烟升起",
    line: "茶寮开门。青瓷杯碰到一起，条凳上重新有人坐下。",
    art: "/art/scene-4.jpg",
  },
  {
    at: 8,
    title: "邻里归来",
    line: "搬走的人又回到巷口。孩子们追着灯光跑。",
    art: "/art/scene-4.jpg",
  },
  {
    at: 11,
    title: "灯会重开",
    line: "鼓点响起。停办的灯会重新开始，巷口又成了最热闹的地方。",
    art: "/art/scene-5.jpg",
  },
];

export const CAMPAIGN = [
  {
    id: "o1",
    who: "守巷阿婆",
    want: [{ chain: "lantern", tier: 2, n: 1 }],
    coins: 18,
    energy: 6,
    story: "阿婆要一只灯架，好把第一盏灯挂上门楣。",
  },
  {
    id: "o2",
    who: "夜食阿强",
    want: [{ chain: "pastry", tier: 3, n: 1 }],
    coins: 22,
    energy: 4,
    story: "阿强要一份生坯，夜食摊才能重新开火。",
  },
  {
    id: "o3",
    who: "花娘小满",
    want: [{ chain: "flower", tier: 3, n: 1 }],
    coins: 24,
    energy: 6,
    story: "小满要一枝花苞，花市就算真正开张。",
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
    story: "老周要一盏红纱灯，再配一团面团垫饥。",
  },
  {
    id: "o5",
    who: "茶娘青禾",
    want: [{ chain: "tea", tier: 3, n: 1 }],
    coins: 30,
    energy: 6,
    story: "青禾要一只青瓷杯，茶寮有了开门的理由。",
  },
  {
    id: "o6",
    who: "守巷阿婆",
    want: [
      { chain: "flower", tier: 4, n: 1 },
      { chain: "lantern", tier: 3, n: 1 },
    ],
    coins: 40,
    energy: 8,
    story: "阿婆要把茉莉和素纸灯一起摆上窗台。",
  },
  {
    id: "o7",
    who: "夜食阿强",
    want: [{ chain: "pastry", tier: 5, n: 1 }],
    coins: 44,
    energy: 8,
    story: "阿强要一盘锅贴，给回来的邻里垫肚子。",
  },
  {
    id: "o8",
    who: "灯匠老周",
    want: [{ chain: "lantern", tier: 5, n: 1 }],
    coins: 48,
    energy: 10,
    story: "老周要一盏彩绘灯，把巷腰也照亮。",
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
    story: "青禾要一把茶壶和一笼生煎，招待坐满的客人。",
  },
  {
    id: "o10",
    who: "花娘小满",
    want: [{ chain: "flower", tier: 6, n: 1 }],
    coins: 60,
    energy: 10,
    story: "小满要一只花篮，挂上灯会的檐角。",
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
    story: "众人要流苏宫灯、茶盘和桂花，灯会才能重开。",
  },
];

export function itemKey(chain, tier) {
  return `${chain}:${tier}`;
}

export function parseKey(key) {
  const [chain, tier] = key.split(":");
  return { chain, tier: Number(tier) };
}

export function itemArt(chain, tier) {
  return `/art/${chain}-${tier}.webp`;
}

export function stallArt(id) {
  return `/art/stall-${id}.webp`;
}

export function itemInfo(chain, tier) {
  const c = CHAINS[chain];
  const item = c.items[tier - 1];
  return { chain, tier, chainName: c.name, color: c.color, glow: c.glow, art: itemArt(chain, tier), ...item };
}

export function sellValue(tier) {
  return 2 ** (tier - 1);
}

export function sceneFor(completed) {
  let stage = CHAPTERS[0];
  for (const s of CHAPTERS) {
    if (completed >= s.at) stage = s;
  }
  return stage;
}

export function nextScene(completed) {
  return CHAPTERS.find((s) => s.at > completed) || null;
}
