import "./style.css";
import {
  AD_ENERGY_REWARD,
  CHAINS,
  ENERGY_MAX,
  GENERATORS,
  chapterFor,
  itemArt,
  itemInfo,
  itemKey,
  parseKey,
  sellValue,
  stallArt,
  CAMPAIGN,
} from "./data.js";
import { sceneMarkup } from "./scene.js";
import {
  applyDrop,
  canFulfill,
  currentOrders,
  fulfill,
  generatorUnlocked,
  grantEnergy,
  loadState,
  regenEnergy,
  saveState,
  sellAt,
  spawnFrom,
  freshState,
} from "./state.js";
import { sfxDeny, sfxMerge, sfxOrder, sfxSpawn, unlockAudio } from "./audio.js";
import { EVENT, track } from "./analytics.js";
import { requestRewardedAd } from "./ads.js";

const app = document.getElementById("app");
let state = loadState();
let selected = -1;
let drag = null;
let toastTimer = 0;
let started = Boolean(localStorage.getItem("memories-8090-started"));

function persist() {
  if (!started) return;
  saveState(state);
}

function toast(text) {
  document.querySelectorAll(".toast").forEach((n) => n.remove());
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = text;
  document.body.appendChild(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 1100);
}

function burst(x, y, color) {
  for (let i = 0; i < 16; i++) {
    const p = document.createElement("i");
    p.className = "burst";
    const ang = (Math.PI * 2 * i) / 16;
    const dist = 28 + (i % 3) * 14;
    p.style.left = `${x}px`;
    p.style.top = `${y}px`;
    p.style.background = i % 2 ? color : "#ffb020";
    p.style.setProperty("--dx", `${Math.cos(ang) * dist}px`);
    p.style.setProperty("--dy", `${Math.sin(ang) * dist}px`);
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 620);
  }
}

function itemHtml(key, extra = "") {
  const { chain, tier } = parseKey(key);
  const info = itemInfo(chain, tier);
  return `<div class="item ${info.rare ? "rare" : ""} ${extra}" data-key="${key}" title="${info.name}">
    <img src="${info.art}" alt="${info.name}" draggable="false" />
    <span class="tier">${tier}</span>
  </div>`;
}

function renderTitle() {
  app.innerHTML = `
    <div class="title-screen">
      <h1>8090的回忆</h1>
      <p>打开一只旧纸箱，回到八零九零的暑假。玻璃球会合成豆子枪、激光灯，再往上是更稀罕的宝贝。铁环、四驱车和课间物件也各有八级。</p>
      <div class="title-art">${sceneMarkup(11)}</div>
      <button class="primary" id="startBtn" style="min-height:48px;border:0;border-radius:2px;font-size:18px;font-weight:800;width:calc(100% - 24px)">打开纸箱</button>
    </div>
  `;
  document.getElementById("startBtn").onclick = () => {
    unlockAudio();
    started = true;
    localStorage.setItem("memories-8090-started", "1");
    track(EVENT.GAME_START, { chapter: chapterFor(state.completed).number });
    render();
  };
}

function canDeliver(order) {
  if (state.campaignIndex < CAMPAIGN.length) {
    if (order.id === CAMPAIGN[state.campaignIndex].id) return true;
    if (CAMPAIGN.some((o) => o.id === order.id)) return false;
  }
  return true;
}

function orderCard(order) {
  const ready = canFulfill(state, order);
  const chips = order.want
    .map((w) => {
      const info = itemInfo(w.chain, w.tier);
      const have = state.board.filter((c) => c === itemKey(w.chain, w.tier)).length;
      return `<span class="need-chip"><img src="${info.art}" alt="" />${info.name} ${have}/${w.n}</span>`;
    })
    .join("");
  return `<article class="order ${ready ? "ready" : ""}" data-order="${order.id}">
    <div class="who">${order.who} · ${order.coins}零花</div>
    <div class="ask">${order.story}</div>
    <div class="need">${chips}</div>
    <button class="deliver" data-deliver="${order.id}" ${ready && canDeliver(order) ? "" : "disabled"}>${ready && canDeliver(order) ? "交付" : canDeliver(order) ? "还差一些" : "下一单"}</button>
  </article>`;
}

function render() {
  if (!started) {
    renderTitle();
    return;
  }
  regenEnergy(state);
  const scene = chapterFor(state.completed);
  const pct = Math.min(100, Math.round((state.completed / 11) * 100));
  const orders = currentOrders(state);
  persist();

  const cells = state.board
    .map((key, i) => {
      const inner = key ? itemHtml(key, selected === i ? "selected" : "") : "";
      return `<div class="cell" data-cell="${i}">${inner}</div>`;
    })
    .join("");

  const gens = GENERATORS.map((g) => {
    const open = generatorUnlocked(g, state.completed);
    const label = open ? g.name : `${g.name}·锁`;
    const sub = open ? CHAINS[g.chain].name : `完成${g.unlockOrders}单`;
    return `<button class="gen ${g.id}" data-gen="${g.id}" ${open ? "" : "disabled"}><img src="${stallArt(g.id)}" alt="" /><span>${label}</span><small>${sub}</small></button>`;
  }).join("");

  const sel = selected >= 0 ? state.board[selected] : null;
  const selInfo = sel ? itemInfo(parseKey(sel).chain, parseKey(sel).tier) : null;

  app.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <div class="brand">8090的回忆</div>
        <div class="stats">
          <div class="pill energy" id="energyPill">⚡ ${state.energy}/${ENERGY_MAX}</div>
          <div class="pill coins">零花 ${state.coins}</div>
          <button class="icon-btn ad-btn" id="adBtn" aria-label="看广告得能量">广告</button>
          <button class="icon-btn" id="bookBtn" aria-label="图鉴">册</button>
          <button class="icon-btn" id="menuBtn" aria-label="菜单">☰</button>
        </div>
      </header>
      <section class="scene-card" id="sceneCard">
        ${sceneMarkup(state.completed)}
        <div class="scene-caption">
          <div>
            <strong>${scene.label} ${scene.title}</strong>
            <span>${scene.line}</span>
          </div>
          <div class="progress-wrap">
            <span class="progress-label">${scene.label}</span>
            <div class="progress" aria-hidden="true"><i style="width:${pct}%"></i></div>
          </div>
        </div>
      </section>
      <section class="orders">${orders.map(orderCard).join("")}</section>
      <div class="board-wrap"><div class="board" id="board">${cells}</div></div>
      <div class="dock">${gens}</div>
      <div class="hintbar">
        <span>${selInfo ? `${selInfo.chainName}·${selInfo.name}` : "拖到相同物件上即可合成"}</span>
        <button class="sell" id="sellBtn" ${sel ? "" : "disabled"}>${sel ? `出售 +${sellValue(parseKey(sel).tier)}` : "出售"}</button>
      </div>
    </div>
  `;

  bind();
}

function bind() {
  document.getElementById("adBtn").onclick = watchAd;
  document.getElementById("bookBtn").onclick = openBook;
  document.getElementById("menuBtn").onclick = openMenu;
  document.getElementById("sellBtn").onclick = () => {
    if (selected < 0) return;
    const res = sellAt(state, selected);
    if (res.ok) {
      selected = -1;
      persist();
      render();
    }
  };
  document.querySelectorAll("[data-deliver]").forEach((btn) => {
    btn.onclick = () => deliver(btn.getAttribute("data-deliver"));
  });
  document.querySelectorAll("[data-gen]").forEach((btn) => {
    btn.onclick = () => tapGen(btn.getAttribute("data-gen"));
  });

  const board = document.getElementById("board");
  board.addEventListener("pointerdown", onPointerDown);
}

function tapGen(id) {
  unlockAudio();
  const res = spawnFrom(state, id);
  if (!res.ok) {
    sfxDeny();
    if (res.reason === "energy") toast("能量不够了");
    else if (res.reason === "full") toast("棋盘满了，先合成或出售");
    else toast("这个盒子还没打开");
    render();
    return;
  }
  sfxSpawn();
  track(EVENT.SPAWN, { gen: id, key: res.key, slot: res.slot, energy: state.energy });
  persist();
  render();
  const cell = document.querySelector(`[data-cell="${res.slot}"] .item`);
  if (cell) cell.classList.add("merge-pop");
}

function deliver(id) {
  unlockAudio();
  const before = chapterFor(state.completed);
  const res = fulfill(state, id);
  if (!res.ok) {
    sfxDeny();
    toast("订单物品还没备齐");
    return;
  }
  sfxOrder();
  persist();
  const after = chapterFor(state.completed);
  track(EVENT.ORDER_DELIVER, {
    order: res.order.id,
    who: res.order.who,
    completed: state.completed,
    chapter: after.number,
  });
  if (after.number !== before.number) {
    track(EVENT.CHAPTER_ADVANCE, {
      from: before.number,
      to: after.number,
      title: after.title,
      completed: state.completed,
    });
  }
  render();
  toast(`交付成功 · ${res.order.who}`);
  if (after.number !== before.number) {
    openStory(after);
  } else {
    openStory({ ...after, title: res.order.who, line: res.order.story });
  }
}

function onPointerDown(e) {
  const cellEl = e.target.closest("[data-cell]");
  if (!cellEl) return;
  const index = Number(cellEl.getAttribute("data-cell"));
  const key = state.board[index];
  if (!key) {
    selected = -1;
    render();
    return;
  }
  unlockAudio();
  const startX = e.clientX;
  const startY = e.clientY;
  drag = { index, key, startX, startY, moved: false, pointer: e.pointerId };
  e.preventDefault();
  cellEl.setPointerCapture?.(e.pointerId);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);
}

function onPointerMove(e) {
  if (!drag) return;
  const dx = e.clientX - drag.startX;
  const dy = e.clientY - drag.startY;
  if (!drag.moved && dx * dx + dy * dy < 36) return;
  drag.moved = true;
  let ghost = document.querySelector(".ghost");
  if (!ghost) {
    ghost = document.createElement("div");
    ghost.className = "ghost";
    ghost.innerHTML = itemHtml(drag.key);
    document.body.appendChild(ghost);
    const src = document.querySelector(`[data-cell="${drag.index}"] .item`);
    if (src) src.style.opacity = "0.25";
  }
  ghost.style.left = `${e.clientX}px`;
  ghost.style.top = `${e.clientY}px`;
  document.querySelectorAll(".cell.hot").forEach((c) => c.classList.remove("hot"));
  const under = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-cell]");
  if (under) under.classList.add("hot");
}

function onPointerUp(e) {
  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("pointerup", onPointerUp);
  window.removeEventListener("pointercancel", onPointerUp);
  if (!drag) return;
  const from = drag.index;
  const moved = drag.moved;
  document.querySelector(".ghost")?.remove();
  document.querySelectorAll(".cell.hot").forEach((c) => c.classList.remove("hot"));
  const src = document.querySelector(`[data-cell="${from}"] .item`);
  if (src) src.style.opacity = "";

  if (!moved) {
    if (selected >= 0 && selected !== from && state.board[selected] && state.board[from] === state.board[selected]) {
      finishDrop(selected, from, e.clientX, e.clientY);
    } else {
      selected = selected === from ? -1 : from;
      drag = null;
      render();
      return;
    }
    drag = null;
    return;
  }

  const under = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-cell]");
  drag = null;
  if (!under) {
    render();
    return;
  }
  const to = Number(under.getAttribute("data-cell"));
  finishDrop(from, to, e.clientX, e.clientY);
}

function finishDrop(from, to, x, y) {
  const res = applyDrop(state, from, to);
  selected = -1;
  if (!res.ok) {
    if (res.reason === "max") toast("已经是最高级了");
    sfxDeny();
    render();
    return;
  }
  persist();
  render();
  if (res.type === "merge") {
    sfxMerge(res.tier);
    track(EVENT.MERGE, { key: res.key, chain: res.chain, tier: res.tier });
    const info = itemInfo(res.chain, res.tier);
    toast(`合成 · ${info.name}`);
    burst(x, y, info.glow);
    const item = document.querySelector(`[data-cell="${to}"] .item`);
    if (item) item.classList.add("merge-pop");
    document.getElementById("sceneCard")?.classList.add("scene-flash");
  }
}

function openStory(stage) {
  const chapter = chapterFor(state.completed);
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.innerHTML = `<div class="sheet">
    ${stage.art ? `<img class="story-art" src="${stage.art}" alt="" />` : ""}
    <p class="chapter-kicker">${chapter.label}</p>
    <h2>${stage.title}</h2>
    <p>${stage.line}</p>
    <div class="row"><button class="primary" id="storyOk">继续找回忆</button></div>
  </div>`;
  document.body.appendChild(modal);
  modal.querySelector("#storyOk").onclick = () => modal.remove();
}

function openBook() {
  track(EVENT.HANDBOOK_OPEN, { chapter: chapterFor(state.completed).number });
  const chapter = chapterFor(state.completed);
  const modal = document.createElement("div");
  modal.className = "modal";
  const body = Object.values(CHAINS)
    .map((c) => {
      const cells = c.items
        .map((it, i) => {
          const key = itemKey(c.id, i + 1);
          const known = state.discovered[key];
          return `<div class="book-cell ${known ? "" : "unknown"} ${it.rare ? "rare" : ""}" title="${known ? it.name : "未发现"}"><img src="${itemArt(c.id, i + 1)}" alt="${known ? it.name : ""}" /><span>${known ? it.name : "?"}</span></div>`;
        })
        .join("");
      return `<div><h3>${c.name}</h3><div class="book-row">${cells}</div></div>`;
    })
    .join("");
  modal.innerHTML = `<div class="sheet">
    <h2>合成图鉴</h2>
    <p class="book-chapter">${chapter.label} · ${chapter.title}</p>
    <div class="book">${body}</div>
    <div class="row" style="margin-top:12px"><button class="ghost-btn" id="closeBook">关闭</button></div>
  </div>`;
  document.body.appendChild(modal);
  modal.querySelector("#closeBook").onclick = () => modal.remove();
  modal.addEventListener("click", (ev) => {
    if (ev.target === modal) modal.remove();
  });
}

function openMenu() {
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.innerHTML = `<div class="sheet">
    <h2>暑假手册</h2>
    <p class="book-chapter">${chapterFor(state.completed).label} · ${chapterFor(state.completed).title}</p>
    <p>故事发生在八零九零的暑假。点弹珠盒、玩具摊、小卖部和四驱车铺，会把新物件放到空格上。把两个相同物件拖到一起，就会合成下一级。玻璃球会一路合成豆子枪、激光灯，再往上是更稀罕的声光激光枪和掌上游戏机。每条链的后两级都是当时更珍贵的物件。订单备齐后点交付，暑假章节会往前走。能量不够时可以看广告，看完获得能量。进度会自动保存在这台设备上。</p>
    <div class="row">
      <button class="ghost-btn" id="resetBtn">重新开局</button>
      <button class="primary" id="closeMenu">继续</button>
    </div>
  </div>`;
  document.body.appendChild(modal);
  modal.querySelector("#closeMenu").onclick = () => modal.remove();
  modal.querySelector("#resetBtn").onclick = () => {
    state = freshState();
    selected = -1;
    persist();
    modal.remove();
    render();
    toast("纸箱重新打开");
  };
}

let adBusy = false;

function openAdOffer() {
  return new Promise((resolve) => {
    const modal = document.createElement("div");
    modal.className = "modal";
    modal.innerHTML = `<div class="sheet">
      <h2>看广告得能量</h2>
      <p>完整看完一段激励广告后，可获得 ${AD_ENERGY_REWARD} 点能量。当前 ${state.energy}/${ENERGY_MAX}。</p>
      <div class="row">
        <button class="ghost-btn" id="adNo">先不看</button>
        <button class="primary" id="adYes">观看广告</button>
      </div>
    </div>`;
    document.body.appendChild(modal);
    modal.querySelector("#adNo").onclick = () => {
      modal.remove();
      resolve(false);
    };
    modal.querySelector("#adYes").onclick = () => {
      modal.remove();
      resolve(true);
    };
  });
}

async function watchAd() {
  if (adBusy) return;
  unlockAudio();
  regenEnergy(state);
  if (state.energy >= ENERGY_MAX) {
    toast("能量已满");
    return;
  }
  const accepted = await openAdOffer();
  if (!accepted) return;
  adBusy = true;
  try {
    const result = await requestRewardedAd();
    if (!result.ok) {
      toast("广告没有看完，能量未发放");
      return;
    }
    const gained = grantEnergy(state, result.amount || AD_ENERGY_REWARD);
    track(EVENT.AD_REWARD, {
      amount: gained,
      energy: state.energy,
      source: result.source,
    });
    persist();
    render();
    toast(`广告奖励 · 能量 +${gained}`);
  } finally {
    adBusy = false;
  }
}

function tick() {
  if (!started) return;
  const before = state.energy;
  regenEnergy(state);
  if (state.energy !== before) {
    persist();
    const pill = document.getElementById("energyPill");
    if (pill) pill.textContent = `⚡ ${state.energy}/${ENERGY_MAX}`;
  }
}

setInterval(tick, 1000);
window.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") persist();
  else {
    regenEnergy(state);
    if (started) render();
  }
});
window.addEventListener("pagehide", persist);

if (started) {
  track(EVENT.GAME_START, { chapter: chapterFor(state.completed).number, resume: true });
}

render();
