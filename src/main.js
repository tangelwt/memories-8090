import "./style.css";
import {
  CHAINS,
  ENERGY_MAX,
  GENERATORS,
  itemArt,
  itemInfo,
  itemKey,
  parseKey,
  sceneFor,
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
  loadState,
  regenEnergy,
  saveState,
  sellAt,
  spawnFrom,
  freshState,
} from "./state.js";
import { sfxDeny, sfxMerge, sfxOrder, sfxSpawn, unlockAudio } from "./audio.js";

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
  const scene = sceneFor(state.completed);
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
          <button class="icon-btn" id="bookBtn" aria-label="图鉴">册</button>
          <button class="icon-btn" id="menuBtn" aria-label="菜单">☰</button>
        </div>
      </header>
      <section class="scene-card" id="sceneCard">
        ${sceneMarkup(state.completed)}
        <div class="scene-caption">
          <div>
            <strong>${scene.title}</strong>
            <span>${scene.line}</span>
          </div>
          <div class="progress-wrap">
            <span class="progress-label">${state.completed}/11</span>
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
  persist();
  render();
  const cell = document.querySelector(`[data-cell="${res.slot}"] .item`);
  if (cell) cell.classList.add("merge-pop");
}

function deliver(id) {
  unlockAudio();
  const before = sceneFor(state.completed).title;
  const res = fulfill(state, id);
  if (!res.ok) {
    sfxDeny();
    toast("订单物品还没备齐");
    return;
  }
  sfxOrder();
  persist();
  const after = sceneFor(state.completed);
  render();
  toast(`交付成功 · ${res.order.who}`);
  if (after.title !== before) {
    openStory(after);
  } else {
    openStory({ title: res.order.who, line: res.order.story, art: after.art });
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
    const info = itemInfo(res.chain, res.tier);
    toast(`合成 · ${info.name}`);
    burst(x, y, info.glow);
    const item = document.querySelector(`[data-cell="${to}"] .item`);
    if (item) item.classList.add("merge-pop");
    document.getElementById("sceneCard")?.classList.add("scene-flash");
  }
}

function openStory(stage) {
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.innerHTML = `<div class="sheet">
    ${stage.art ? `<img class="story-art" src="${stage.art}" alt="" />` : ""}
    <h2>${stage.title}</h2>
    <p>${stage.line}</p>
    <div class="row"><button class="primary" id="storyOk">继续找回忆</button></div>
  </div>`;
  document.body.appendChild(modal);
  modal.querySelector("#storyOk").onclick = () => modal.remove();
}

function openBook() {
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
    <p>故事发生在八零九零的暑假。点弹珠盒、玩具摊、小卖部和四驱车铺，会把新物件放到空格上。把两个相同物件拖到一起，就会合成下一级。玻璃球会一路合成豆子枪、激光灯，再往上是更稀罕的声光激光枪和掌上游戏机。每条链的后两级都是当时更珍贵的物件。订单备齐后点交付，暑假章节会往前走。进度会自动保存在这台设备上。</p>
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

render();
