import {
  BOOST_COST, CAMPAIGN, CHAINS, COLS, ENERGY_MAX, ENERGY_REGEN_MS, FRIENDS, GENERATORS,
  ROWS, SAVE_KEY, itemKey, parseKey, sellValue,
} from "./data.js";

function starterBoard() {
  const board = Array(COLS * ROWS).fill(null);
  const seeds = {
    "marble:1": [1, 2, 13, 16, 24, 32],
    "marble:3": [10],
    "hoop:1": [4, 14, 19, 28],
    "hoop:2": [6, 8, 21, 33],
    "hoop:3": [11, 25],
    "hoop:4": [30],
  };
  for (const [key, cells] of Object.entries(seeds)) {
    for (const i of cells) board[i] = key;
  }
  return board;
}

export function freshState() {
  const board = starterBoard();
  return {
    board, gifts: [0, 23, 31],
    energy: 64, coins: 24, energyAt: Date.now(), campaignIndex: 0,
    discovered: Object.fromEntries(board.filter(Boolean).map(key => [key, true])),
    mode: "marbles", marbleLevel: 0, marbleStars: [],
    wins: [], muted: false, bonus: null,
  };
}

// Keep the v1 save intact. Carry old tiers over within each collection,
// converting overflow and tiers above the new cap at their original sale value.
function migrate(old) {
  const state = freshState();
  state.campaignIndex = [0, 1, 4, 5, 6, 8, 9, 12, 13, 14, 15, 16][old.campaignIndex] ?? 0;
  state.coins = old.coins;
  state.energy = old.energy;
  state.energyAt = old.energyAt;
  state.muted = old.muted;
  state.gifts = [];
  state.board.fill(null);
  state.discovered = {};
  let slot = 0;
  for (const key of Object.keys(old.discovered)) {
    const { chain, tier } = parseKey(key);
    state.discovered[itemKey(chain, Math.min(tier, CHAINS[chain].items.length))] = true;
  }
  for (const key of old.board.filter(Boolean)) {
    const { chain, tier } = parseKey(key);
    const next = Math.min(tier, CHAINS[chain].items.length);
    if (slot >= state.board.length) {
      state.coins += sellValue(tier);
    } else {
      state.board[slot++] = itemKey(chain, next);
      state.coins += sellValue(tier) - sellValue(next);
    }
  }
  return state;
}

export function loadState() {
  try {
    const data = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (data?.board?.length === COLS * ROWS) {
      return { mode: "marbles", marbleLevel: 0, marbleStars: [], ...data };
    }
    const old = JSON.parse(localStorage.getItem("memories-8090-save-v1"));
    if (old?.board?.length === 56) return migrate(old);
  } catch {
    return freshState();
  }
  return freshState();
}

export function saveState(state) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

export function grantEnergy(state, amount) {
  regenEnergy(state);
  const before = state.energy;
  state.energy = Math.min(ENERGY_MAX, state.energy + Math.max(0, amount));
  if (state.energy >= ENERGY_MAX) state.energyAt = Date.now();
  return state.energy - before;
}

export function regenEnergy(state, now = Date.now()) {
  if (state.energy >= ENERGY_MAX) {
    state.energyAt = now;
    return;
  }
  const gained = Math.floor((now - state.energyAt) / ENERGY_REGEN_MS);
  if (gained <= 0) return;
  state.energy = Math.min(ENERGY_MAX, state.energy + gained);
  state.energyAt += gained * ENERGY_REGEN_MS;
  if (state.energy >= ENERGY_MAX) state.energyAt = now;
}

export function spawnFrom(state, id, boost = false) {
  regenEnergy(state);
  const gen = GENERATORS.find(g => g.id === id);
  if (!gen || state.campaignIndex < gen.unlockOrders) return { ok: false, reason: "还没解锁" };
  if (boost && state.coins < BOOST_COST) return { ok: false, reason: "零花钱不够了" };
  if (!boost && !state.energy) return { ok: false, reason: "能量不足" };
  const slot = state.board.findIndex((key, i) => !key && !state.gifts.includes(i));
  if (slot < 0) return { ok: false, reason: "格子满了，先合成或出售" };
  const tier = boost ? 3 : Math.random() < 0.2 ? 2 : 1;
  const key = itemKey(id, tier);
  if (boost) state.coins -= BOOST_COST;
  else state.energy--;
  state.board[slot] = key;
  state.discovered[key] = true;
  return { ok: true, slot, key };
}

function adjacent(a, b) {
  const dx = Math.abs(a % COLS - b % COLS);
  const dy = Math.abs(Math.floor(a / COLS) - Math.floor(b / COLS));
  return dx + dy === 1;
}

export function applyDrop(state, from, to) {
  const board = state.board;
  if (from === to || !board[from] || to < 0 || to >= board.length || state.gifts.includes(to)) {
    return { ok: false };
  }
  if (board[from] !== board[to]) {
    [board[from], board[to]] = [board[to], board[from]];
    return { ok: true, type: "move" };
  }
  const { chain, tier } = parseKey(board[from]);
  if (tier >= CHAINS[chain].items.length) return { ok: false, reason: "已经是最高级了" };
  const key = itemKey(chain, tier + 1);
  board[from] = null;
  board[to] = key;
  state.discovered[key] = true;
  const gifts = state.gifts.filter(i => adjacent(i, to));
  for (const slot of gifts) board[slot] = key;
  state.gifts = state.gifts.filter(i => !gifts.includes(i));
  return { ok: true, type: "merge", key, chain, tier: tier + 1, gifts };
}

export function sellAt(state, index) {
  const key = state.board[index];
  if (!key) return 0;
  const coins = sellValue(parseKey(key).tier);
  state.board[index] = null;
  state.coins += coins;
  return coins;
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function bonusOrder() {
  const chain = pick(Object.keys(CHAINS));
  const tier = 2 + Math.floor(Math.random() * (CHAINS[chain].items.length - 1));
  const friend = pick(Object.keys(FRIENDS));
  return {
    id: "bonus", friend, who: FRIENDS[friend], story: "再找一件宝贝，放进咱们的回忆箱吧。",
    want: [{ chain, tier, n: 1 }], coins: tier * 6, energy: tier,
  };
}

export function currentOrder(state) {
  if (state.campaignIndex < CAMPAIGN.length) return CAMPAIGN[state.campaignIndex];
  state.bonus ??= bonusOrder();
  return state.bonus;
}

export function countOnBoard(board, key) {
  return board.filter(c => c === key).length;
}

export function canFulfill(state, order) {
  return order.want.every(w => countOnBoard(state.board, itemKey(w.chain, w.tier)) >= w.n);
}

export function fulfill(state, order) {
  if (currentOrder(state) !== order || !canFulfill(state, order)) return false;
  for (const { chain, tier, n } of order.want) {
    for (let i = 0; i < n; i++) {
      state.board[state.board.indexOf(itemKey(chain, tier))] = null;
    }
  }
  state.coins += order.coins;
  grantEnergy(state, order.energy);
  if (order === state.bonus) state.bonus = null;
  else {
    state.campaignIndex++;
    if (state.campaignIndex % 4 === 0) {
      const free = state.board.flatMap((key, i) => (!key && !state.gifts.includes(i) ? [i] : []));
      while (state.gifts.length < 3 && free.length > 6) {
        state.gifts.push(free.splice(Math.floor(Math.random() * free.length), 1)[0]);
      }
    }
  }
  return true;
}
