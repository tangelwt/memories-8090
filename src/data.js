export const COLS = 6;
export const ROWS = 6;
export const SAVE_KEY = "memories-8090-save-v2";
export const ENERGY_MAX = 80;
export const ENERGY_REGEN_MS = 4000;
export const AD_ENERGY_REWARD = 20;
export const BOOST_COST = 20;

export const CHAPTERS = [
  {
    year: 1988, title: "巷口弹珠赛", at: 0,
    line: "梧桐树底下，鞋跟拧个小坑，就算画好了赛场。天黑才散伙，裤兜鼓鼓的，走一步响一下。",
    game: "弹玻璃球",
  },
  {
    year: 1993, title: "铁环滚过大院", at: 4,
    line: "厂里下班的铃声一响，就得给自行车让路。大毛说，谁能一口气滚到乒乓球台，谁就先挑冰棍。",
    game: "推铁环",
  },
  {
    year: 1999, title: "小卖部换卡记", at: 8,
    line: "汽水瓶得留在店里，卡片却可以揣回家。姐姐的集卡册里，那张空了半个暑假的位置终于填上了。",
    game: "翻卡配对",
  },
  {
    year: 2001, title: "放学后的赛道", at: 12,
    line: "表弟趴在店门口，盯着导向轮过弯。等路灯一亮，围观的大孩子也蹲下来，帮他捡起飞出跑道的车。",
    game: "四驱车起跑",
  },
];

export const CHAINS = {
  marble: {
    name: "弹珠袋", at: 0, icon: 3, glow: "#60dbe5",
    items: [
      ["玻璃球", "食指抵住地，拇指一弹，瞄的是砖缝边的小土坑。"],
      ["花玻璃球", "对着太阳转一转，里面的彩瓣也跟着转。"],
      ["花布袋", "裁一块做衣裳剩下的碎布，袋口穿根棉绳。"],
      ["弹珠铁盒", "年节的糖吃完了，牡丹花铁盒正好装下一夏天的战利品。"],
    ],
  },
  hoop: {
    name: "玩具箱", at: 0, icon: 2, glow: "#ff9d63",
    items: [
      ["纸飞机", "从算术本最后撕一页，机头多折两道，飞起来更稳。"],
      ["木陀螺", "棉线缠紧了猛地一抽，底下那颗铁钉在地上直打转。"],
      ["鸡毛毽", "小垫圈叠在一块儿，插上几根公鸡尾巴毛。"],
      ["弹弓", "找根分叉的树枝，扎上两股皮筋，摆好空罐头当靶子。"],
      ["滚铁环", "用长钩托住铁环下沿，跟着它跑，拐弯时手腕往里带。"],
      ["铁皮青蛙", "上紧发条，往搪瓷脸盆里一放，满院都是咔哒声。"],
    ],
  },
  tape: {
    name: "小卖部", at: 8, icon: 2, glow: "#ffd65b",
    items: [
      ["橘子冰棍", "掀开木箱上的棉被，白气一下子冒出来。"],
      ["橘子汽水", "瓶盖在柜台边一撬，插根吸管，站在门口喝完还瓶。"],
      ["干脆面", "隔着袋子捏碎，倒进调料，捏紧袋口使劲摇。"],
      ["武将卡", "九十年代末，课间的小生意是拿两张重样的换一张缺的。"],
      ["录音磁带", "用铅笔穿过带芯慢慢转，把绞出来的带子收回去。"],
      ["随身听", "两个小耳塞一人一只，听完 A 面把磁带翻个面。"],
    ],
  },
  car: {
    name: "四驱车铺", at: 12, icon: 5, glow: "#93d993",
    items: [
      ["五号电池", "赛前总要留一对新电池，正负极得对准弹簧。"],
      ["小马达", "把铜片压到电池上，先听一耳朵马达的转速。"],
      ["传动齿轮", "齿轮咬合得太紧，跑起来就会吱吱响。"],
      ["四驱底盘", "前后轮都能转，车头的导向轮贴着跑道过弯。"],
      ["迷你四驱车", "扣好车壳，拨动底下的小开关，松手就跑。"],
      ["改装四驱车", "换马达、调导轮、试弯道。能稳稳跑完全程才算快。"],
    ],
  },
};

export const GENERATORS = Object.entries(CHAINS).map(([id, chain]) => ({
  id, name: chain.name, unlockOrders: chain.at, icon: chain.icon,
}));

export const FRIENDS = { ning: "阿宁", ya: "小丫", mao: "大毛" };

function order(friend, story, coins, ...items) {
  const want = items.map(([chain, tier, n = 1]) => ({ chain, tier, n }));
  return { friend, who: FRIENDS[friend], story, coins, energy: 5, want };
}

export const CAMPAIGN = [
  order("ning", "借我一颗花玻璃球，咱俩来一局！", 10, ["marble", 2]),
  order("ya", "袋口系紧点，别又滚进砖缝啦。", 12, ["marble", 3]),
  order("mao", "谁的陀螺转得久，谁先弹！", 12, ["hoop", 2, 2]),
  order("ning", "把赢来的弹珠都装进糖盒吧。", 18, ["marble", 4]),
  order("ya", "树荫底下踢毽子，掉了就换人！", 12, ["hoop", 3]),
  order("mao", "摆好空罐头，看看谁打得准。", 14, ["hoop", 4]),
  order("ning", "给我捎个毽子，再带上弹珠袋。", 16, ["hoop", 3], ["marble", 3]),
  order("mao", "铁钩配铁环，咱们绕院子跑一圈！", 22, ["hoop", 5]),
  order("ya", "买两瓶冰汽水，一人一瓶。", 12, ["tape", 2, 2]),
  order("ning", "帮我挑袋面，再来根冰棍！", 14, ["tape", 3], ["tape", 1]),
  order("mao", "我差一套武将卡，拿铁盒跟你换。", 18, ["tape", 4]),
  order("ya", "把录好的磁带带来，我有随身听！", 22, ["tape", 5]),
  order("mao", "拿个小马达来，接上电池试试。", 14, ["car", 2], ["car", 1]),
  order("ning", "两套齿轮，咱们比比哪个跑得快。", 16, ["car", 3, 2]),
  order("ya", "底盘装好，再喝瓶汽水等开赛。", 20, ["car", 4], ["tape", 2]),
  order("mao", "太阳要下山啦，就差你的四驱车！", 30, ["car", 5]),
].map((entry, index) => ({ ...entry, id: "o" + (index + 1) }));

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

export function itemInfo(chain, tier) {
  const c = CHAINS[chain];
  const [name, note] = c.items[tier - 1];
  return { chain, tier, name, note, glow: c.glow, art: itemArt(chain, tier), max: tier === c.items.length };
}

export function sellValue(tier) {
  return 2 ** (tier - 1);
}

export function chapterFor(index) {
  const number = CHAPTERS.findLastIndex(stage => stage.at <= index) + 1;
  const stage = CHAPTERS[number - 1];
  return { ...stage, number, art: `/art/${stage.year}.webp`, label: `第${number}章` };
}
