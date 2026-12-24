import {
  CAMPAIGN,
  CHAINS,
  COLS,
  ENERGY_MAX,
  ENERGY_REGEN_MS,
  GENERATORS,
  ROWS,
  SAVE_KEY,
  itemKey,
  parseKey,
  sellValue,
} from "./data.js";

export function emptyBoard() {
  return Array.from({ length: ROWS * COLS }, () => null);
}

function starterBoard() {
  const board = emptyBoard();
  const seeds = [
    [0, itemKey("marble", 1)],
    [1, itemKey("marble", 1)],
    [2, itemKey("marble", 1)],
    [3, itemKey("marble", 1)],
    [7, itemKey("hoop", 1)],
    [8, itemKey("hoop", 1)],
    [9, itemKey("hoop", 1)],
    [10, itemKey("hoop", 1)],
  ];
  for (const [i, key] of seeds) board[i] = key;
  return board;
}

export function freshState() {
  const now = Date.now();
  return {
    board: starterBoard(),
    energy: 64,
    coins: 24,
    energyAt: now,
    completed: 0,
    campaignIndex: 0,
    extraOrders: [],
    discovered: {
      [itemKey("marble", 1)]: true,
      [itemKey("hoop", 1)]: true,
    },
    seenStory: 0,
    muted: false,
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return freshState();
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.board) || data.board.length !== ROWS * COLS) {
      return freshState();
    }
    const state = { ...freshState(), ...data };
    regenEnergy(state);
    return state;
  } catch {
    return freshState();
  }
}

export function saveState(state) {
  const copy = { ...state };
  localStorage.setItem(SAVE_KEY, JSON.stringify(copy));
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
    return 0;
  }
  const elapsed = now - (state.energyAt || now);
  const gained = Math.floor(elapsed / ENERGY_REGEN_MS);
  if (gained <= 0) return 0;
  state.energy = Math.min(ENERGY_MAX, state.energy + gained);
  state.energyAt += gained * ENERGY_REGEN_MS;
  if (state.energy >= ENERGY_MAX) state.energyAt = now;
  return gained;
}

export function msToNextEnergy(state, now = Date.now()) {
  if (state.energy >= ENERGY_MAX) return 0;
  const elapsed = now - (state.energyAt || now);
  return Math.max(0, ENERGY_REGEN_MS - (elapsed % ENERGY_REGEN_MS));
}

export function firstEmpty(board) {
  return board.findIndex((c) => !c);
}

export function countOnBoard(board, key) {
  return board.filter((c) => c === key).length;
}

export function generatorUnlocked(gen, completed) {
  return completed >= gen.unlockOrders;
}

export function spawnFrom(state, genId) {
  regenEnergy(state);
  const gen = GENERATORS.find((g) => g.id === genId);
  if (!gen || !generatorUnlocked(gen, state.completed)) {
    return { ok: false, reason: "locked" };
  }
  if (state.energy < 1) return { ok: false, reason: "energy" };
  const slot = firstEmpty(state.board);
  if (slot < 0) return { ok: false, reason: "full" };
  const tier = gen.spawn[Math.floor(Math.random() * gen.spawn.length)];
  const key = itemKey(gen.chain, tier);
  state.energy -= 1;
  if (state.energy === ENERGY_MAX - 1) state.energyAt = Date.now();
  state.board[slot] = key;
  state.discovered[key] = true;
  return { ok: true, slot, key };
}

export function applyDrop(state, from, to) {
  if (from === to || from < 0 || to < 0) return { ok: false };
  const a = state.board[from];
  const b = state.board[to];
  if (!a) return { ok: false };
  if (!b) {
    state.board[to] = a;
    state.board[from] = null;
    return { ok: true, type: "move" };
  }
  if (a === b) {
    const { chain, tier } = parseKey(a);
    const max = CHAINS[chain].items.length;
    if (tier >= max) return { ok: false, reason: "max" };
    const next = itemKey(chain, tier + 1);
    state.board[from] = null;
    state.board[to] = next;
    state.discovered[next] = true;
    return { ok: true, type: "merge", key: next, chain, tier: tier + 1 };
  }
  state.board[from] = b;
  state.board[to] = a;
  return { ok: true, type: "swap" };
}

export function sellAt(state, index) {
  const key = state.board[index];
  if (!key) return { ok: false };
  const { tier } = parseKey(key);
  const coins = sellValue(tier);
  state.board[index] = null;
  state.coins += coins;
  return { ok: true, coins };
}

function randomOrder(completed) {
  const chains = ["marble", "hoop"];
  if (completed >= 2) chains.push("tape");
  if (completed >= 4) chains.push("car");
  const chain = chains[Math.floor(Math.random() * chains.length)];
  const maxTier = Math.min(7, 3 + Math.floor(completed / 2));
  const tier = 2 + Math.floor(Math.random() * (maxTier - 1));
  const n = tier <= 3 && Math.random() > 0.6 ? 2 : 1;
  return {
    id: `x${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
    who: ["同桌阿宁", "隔壁大毛", "巷口小孩", "小卖部阿姨"][Math.floor(Math.random() * 4)],
    want: [{ chain, tier, n }],
    coins: 12 + tier * 8 * n,
    energy: 4 + tier,
    story: "暑假的巷口又热闹了一点。",
  };
}

export function currentOrders(state) {
  const list = [];
  if (state.campaignIndex < CAMPAIGN.length) {
    list.push(CAMPAIGN[state.campaignIndex]);
    if (state.campaignIndex + 1 < CAMPAIGN.length) {
      list.push(CAMPAIGN[state.campaignIndex + 1]);
    }
  }
  for (const o of state.extraOrders) list.push(o);
  while (list.length < 2) {
    const extra = randomOrder(state.completed);
    state.extraOrders.push(extra);
    list.push(extra);
  }
  return list.slice(0, 2);
}

export function canFulfill(state, order) {
  return order.want.every((w) => countOnBoard(state.board, itemKey(w.chain, w.tier)) >= w.n);
}

export function fulfill(state, orderId) {
  const orders = currentOrders(state);
  const order = orders.find((o) => o.id === orderId);
  if (!order || !canFulfill(state, order)) return { ok: false };
  const isCurrentCampaign =
    state.campaignIndex < CAMPAIGN.length && CAMPAIGN[state.campaignIndex].id === order.id;
  const isFutureCampaign = CAMPAIGN.some((o) => o.id === order.id) && !isCurrentCampaign;
  if (isFutureCampaign) return { ok: false };
  for (const w of order.want) {
    let left = w.n;
    const key = itemKey(w.chain, w.tier);
    for (let i = 0; i < state.board.length && left > 0; i++) {
      if (state.board[i] === key) {
        state.board[i] = null;
        left -= 1;
      }
    }
  }
  state.coins += order.coins;
  state.energy = Math.min(ENERGY_MAX, state.energy + (order.energy || 0));
  state.completed += 1;
  if (isCurrentCampaign) {
    state.campaignIndex += 1;
  } else {
    state.extraOrders = state.extraOrders.filter((o) => o.id !== order.id);
  }
  currentOrders(state);
  return { ok: true, order };
}

