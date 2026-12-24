export const COLS = 7;
export const ROWS = 8;
export const SAVE_KEY = "memories-8090-save-v1";
export const ENERGY_MAX = 80;
export const ENERGY_REGEN_MS = 4000;
export const AD_ENERGY_REWARD = 20;

export const CHAINS = {
  marble: {
    id: "marble",
    name: "弹珠玩具",
    color: "#ff2d6a",
    glow: "#ffd166",
    items: [
      { name: "玻璃球" },
      { name: "花玻璃球" },
      { name: "弹珠袋" },
      { name: "豆子枪" },
      { name: "水枪" },
      { name: "激光灯" },
      { name: "声光激光枪", rare: true },
      { name: "掌上游戏机", rare: true },
    ],
  },
  hoop: {
    id: "hoop",
    name: "巷口玩具",
    color: "#ff8a00",
    glow: "#ffe08a",
    items: [
      { name: "铁丝" },
      { name: "铁环" },
      { name: "推环钩" },
      { name: "弹弓" },
      { name: "竹蜻蜓" },
      { name: "铁皮青蛙" },
      { name: "滚铁环套装", rare: true },
      { name: "铁皮火车", rare: true },
    ],
  },
  car: {
    id: "car",
    name: "四驱车",
    color: "#00b37a",
    glow: "#d4ff7a",
    items: [
      { name: "五号电池" },
      { name: "小马达" },
      { name: "传动齿轮" },
      { name: "四驱底盘" },
      { name: "四驱车" },
      { name: "改装四驱车" },
      { name: "冠军四驱车", rare: true },
      { name: "电镀四驱车", rare: true },
    ],
  },
  tape: {
    id: "tape",
    name: "课间宝贝",
    color: "#2f7dff",
    glow: "#b8f2ff",
    items: [
      { name: "干脆面" },
      { name: "干脆面卡" },
      { name: "贴纸" },
      { name: "游戏卡" },
      { name: "磁带" },
      { name: "随身听" },
      { name: "游戏机", rare: true },
      { name: "彩色掌机", rare: true },
    ],
  },
};

export const GENERATORS = [
  { id: "marble", name: "弹珠盒", chain: "marble", unlockOrders: 0, spawn: [1, 1, 1, 2] },
  { id: "hoop", name: "玩具摊", chain: "hoop", unlockOrders: 0, spawn: [1, 1, 1, 2] },
  { id: "tape", name: "小卖部", chain: "tape", unlockOrders: 2, spawn: [1, 1, 1, 2] },
  { id: "car", name: "四驱车铺", chain: "car", unlockOrders: 4, spawn: [1, 1, 1, 2] },
];

export const CHAPTERS = [
  {
    at: 0,
    title: "暑假开始",
    line: "八零九零的暑假刚开头。巷口还安静，纸箱里只有玻璃球和铁丝。",
    art: "/art/scene-0.jpg",
  },
  {
    at: 1,
    title: "弹珠开局",
    line: "阿宁收下花玻璃球。砖地上立刻围出一圈弹玻璃球的孩子。",
    art: "/art/scene-1.jpg",
  },
  {
    at: 2,
    title: "铁环出巷",
    line: "铁环在巷子里叮叮响。小卖部的卷帘门也拉开了。",
    art: "/art/scene-2.jpg",
  },
  {
    at: 3,
    title: "弹弓上树",
    line: "弹弓、竹蜻蜓和铁皮青蛙摆上玩具摊，课间比谁玩得响。",
    art: "/art/scene-2.jpg",
  },
  {
    at: 4,
    title: "小卖部开卡",
    line: "干脆面撕开，贴纸和游戏卡摊了一桌。四驱车铺也开门了。",
    art: "/art/scene-3.jpg",
  },
  {
    at: 6,
    title: "四驱车下地",
    line: "小马达装进底盘，第一辆四驱车冲过巷口的砖缝。",
    art: "/art/scene-4.jpg",
  },
  {
    at: 8,
    title: "随身听响了",
    line: "海绵耳机扣上，磁带转起来。巷口的暑假有了声音。",
    art: "/art/scene-4.jpg",
  },
  {
    at: 11,
    title: "暑假压轴",
    line: "掌上游戏机、电镀四驱车和彩色掌机摆上石阶。这些稀罕物件把暑假收进了回忆。",
    art: "/art/scene-5.jpg",
  },
];

export const CAMPAIGN = [
  {
    id: "o1",
    who: "同桌阿宁",
    want: [{ chain: "marble", tier: 2, n: 1 }],
    coins: 18,
    energy: 6,
    story: "阿宁要一颗花玻璃球，弹珠局才能开场。",
  },
  {
    id: "o2",
    who: "巷口小卖部",
    want: [{ chain: "marble", tier: 3, n: 1 }],
    coins: 22,
    energy: 4,
    story: "小卖部要一只弹珠袋，好把玻璃球重新摆上柜台。",
  },
  {
    id: "o3",
    who: "隔壁大毛",
    want: [{ chain: "hoop", tier: 2, n: 1 }],
    coins: 24,
    energy: 6,
    story: "大毛要一只铁环，巷子里才能响起叮叮声。",
  },
  {
    id: "o4",
    who: "体育委员",
    want: [
      { chain: "hoop", tier: 4, n: 1 },
      { chain: "marble", tier: 1, n: 1 },
    ],
    coins: 36,
    energy: 8,
    story: "体育委员要一把弹弓，再配一颗玻璃球当奖品。",
  },
  {
    id: "o5",
    who: "同桌阿宁",
    want: [{ chain: "marble", tier: 4, n: 1 }],
    coins: 30,
    energy: 6,
    story: "阿宁要一把豆子枪，课间操后要比谁打得准。",
  },
  {
    id: "o6",
    who: "隔壁大毛",
    want: [
      { chain: "tape", tier: 2, n: 1 },
      { chain: "tape", tier: 3, n: 1 },
    ],
    coins: 40,
    energy: 8,
    story: "大毛要一张干脆面卡和一张贴纸，贴进他的宝贝本。",
  },
  {
    id: "o7",
    who: "四驱车迷小杰",
    want: [{ chain: "car", tier: 4, n: 1 }],
    coins: 44,
    energy: 8,
    story: "小杰要一块四驱底盘，暑假作业先放到一边。",
  },
  {
    id: "o8",
    who: "四驱车迷小杰",
    want: [{ chain: "car", tier: 5, n: 1 }],
    coins: 48,
    energy: 10,
    story: "小杰要一辆装好的四驱车，巷口马上要比赛。",
  },
  {
    id: "o9",
    who: "同桌阿宁",
    want: [
      { chain: "marble", tier: 6, n: 1 },
      { chain: "hoop", tier: 5, n: 1 },
    ],
    coins: 56,
    energy: 10,
    story: "阿宁要一支激光灯和一只竹蜻蜓，晚上在院里玩。",
  },
  {
    id: "o10",
    who: "四驱车迷小杰",
    want: [
      { chain: "tape", tier: 6, n: 1 },
      { chain: "tape", tier: 4, n: 1 },
    ],
    coins: 60,
    energy: 10,
    story: "小杰要一台随身听和一张游戏卡，回家的路上听磁带。",
  },
  {
    id: "o11",
    who: "暑假伙伴们",
    want: [
      { chain: "marble", tier: 8, n: 1 },
      { chain: "car", tier: 8, n: 1 },
      { chain: "tape", tier: 8, n: 1 },
    ],
    coins: 88,
    energy: 16,
    story: "大家要掌上游戏机、电镀四驱车和彩色掌机，这些才是暑假里最稀罕的宝贝。",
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
  return { chain, tier, chainName: c.name, color: c.color, glow: c.glow, art: itemArt(chain, tier), rare: Boolean(item.rare), ...item };
}

export function sellValue(tier) {
  return 2 ** (tier - 1);
}

export function chapterFor(completed) {
  let index = 0;
  for (let i = 0; i < CHAPTERS.length; i++) {
    if (completed >= CHAPTERS[i].at) index = i;
  }
  const stage = CHAPTERS[index];
  return {
    ...stage,
    index,
    number: index + 1,
    label: `第${index + 1}章`,
  };
}

export function sceneFor(completed) {
  return chapterFor(completed);
}

export function nextScene(completed) {
  return CHAPTERS.find((s) => s.at > completed) || null;
}
