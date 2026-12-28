import "./style.css";
import { showLeague } from "./league.js";
import {
  AD_ENERGY_REWARD, BOOST_COST, CAMPAIGN, CHAINS, CHAPTERS, ENERGY_MAX,
  GENERATORS, chapterFor, itemInfo, itemKey, parseKey, sellValue,
} from "./data.js";
import {
  applyDrop, canFulfill, countOnBoard, currentOrder, freshState, fulfill, grantEnergy,
  loadState, regenEnergy, saveState, sellAt, spawnFrom,
} from "./state.js";
import { BookOpen, Settings, Images, LockKeyhole, MousePointerClick, X, Plus, ChevronRight,
  ArrowRight, Check, Volume2, VolumeX, createElement } from "lucide";
import { sceneMarkup } from "./scene.js";
import { playChallenge } from "./challenge.js";
import { setMuted, sfxDeny, sfxMerge, sfxOrder, sfxSpawn, unlockAudio } from "./audio.js";
import { EVENT, track } from "./analytics.js";
import { requestRewardedAd } from "./ads.js";

const app = document.getElementById("app");
let state = loadState();
let selected = -1;
let drag = null;
let court = null;
let toastTimer = 0;
const icon = shape => createElement(shape).outerHTML;
const coin = '<img class="symbol" src="/art/coin.webp" alt="零花钱">';
const energy = '<img class="symbol" src="/art/energy.webp" alt="能量">';
const scene = () => chapterFor(state.campaignIndex);
const persist = () => saveState(state);

function infoFor(key) {
  const { chain, tier } = parseKey(key);
  return itemInfo(chain, tier);
}

function toast(text) {
  document.querySelectorAll(".toast").forEach((n) => n.remove());
  const el = document.createElement("div");
  el.setAttribute("role", "status");
  el.className = "toast";
  el.textContent = text;
  (document.querySelector('dialog[open]') || document.body).appendChild(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 1650);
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

function itemHtml(key) {
  const info = infoFor(key);
  return `<span class="item" data-key="${key}"><img src="${info.art}" alt="${info.name}" draggable="false">
    <b class="tier">${info.tier}</b></span>`;
}

function cellHtml(key, i) {
  const gift = state.gifts.includes(i);
  const selectedKey = state.board[selected];
  const same = key && key === selectedKey && !infoFor(key).max;
  const style = i === selected ? "selected" : same ? "match" : "";
  const label = key ? infoFor(key).name : gift ? "礼盒" : "空格";
  const inner = gift ? '<img src="/art/gift.webp" class="gift" alt="礼盒">' : key ? itemHtml(key) : "";
  return `<button class="cell ${style}" data-cell="${i}" aria-label="${label}">${inner}</button>`;
}

function orderCard(order) {
  const ready = canFulfill(state, order);
  const needs = order.want.map(({chain, tier, n}) => {
    const info = itemInfo(chain, tier);
    const have = Math.min(n, countOnBoard(state.board, itemKey(chain, tier)));
    return `<button class="need ${have === n ? "done" : ""}" data-guide="${chain}">
      <img src="${info.art}" alt="">${info.name} <strong>${have}/${n}</strong></button>`;
  }).join("");
  return `<section class="order">
    <img class="portrait" src="/art/${order.friend}.webp" alt="">
    <div class="request">
      <h2>${order.who}的心愿</h2>
      <p>${order.story}</p>
      <div class="needs">${needs}</div>
    </div>
    <div class="reward">
      <div>${coin}+${order.coins} ${energy}+${order.energy}</div>
      <button class="primary" id="deliver" ${ready ? "" : "disabled"}>交付</button>
    </div>
  </section>`;
}

function generatorHtml(gen) {
  const locked = gen.unlockOrders > state.campaignIndex;
  const art = itemInfo(gen.id, gen.icon).art;
  return `<button data-gen="${gen.id}" class="gen ${locked ? "locked" : ""}">
    <img src="${art}" alt="">
    <span>${gen.name}<small>${locked ? icon(LockKeyhole) + chapterFor(gen.unlockOrders).year + "年" : energy + "−1"}</small></span>
  </button>`;
}

function hintHtml() {
  const key = state.board[selected];
  if (!key && state.campaignIndex > 0 && state.gifts.length) return `${icon(MousePointerClick)} 在礼盒旁合成，多得一件同款`;
  if (!key) return `${icon(MousePointerClick)} 拖动或依次点选两个相同物件合成`;
  const info = infoFor(key);
  const next = info.max ? "已满级" : itemInfo(info.chain, info.tier + 1).name;
  return `<button data-guide="${info.chain}">${info.name} ${icon(ArrowRight)} ${next}</button>
    <button id="sellBtn">出售 ${coin}+${sellValue(info.tier)}</button>`;
}

function changeMode(mode) {
  state.mode = mode;
  selected = -1;
  render();
}

function render() {
  court?.stop();
  court = null;
  regenEnergy(state);
  if (state.mode === "marbles") {
    persist();
    court = showLeague(app, state, {
      persist, sheet, settings: openMenu, merge: () => changeMode("merge"), restart: render,
    });
    return;
  }
  const stage = scene();
  const order = currentOrder(state);
  const finished = state.campaignIndex === CAMPAIGN.length;
  const progress = state.campaignIndex - stage.at;
  persist();
  app.innerHTML = `
    <main class="shell" style="--scene:url('${stage.art}')">
      <div class="scenery"></div>
      <div class="heading">
        <h1><img src="/art/logo.webp" alt="8090的回忆"></h1>
        <button class="chapter" id="chapterBtn">
          <b>${stage.year} 年 · 夏</b><span>${stage.title}</span>${icon(ChevronRight)}
        </button>
      </div>
      <header>
        <button id="energyBtn" class="stat">${energy}<span id="energyPill">${state.energy}/${ENERGY_MAX}</span>${icon(Plus)}</button>
        <button id="shopBtn" class="stat">${coin}${state.coins}${icon(Plus)}</button>
        <button id="albumBtn" class="tool" aria-label="时光相册">${icon(Images)}<span>相册</span></button>
        <button id="bookBtn" class="tool" aria-label="合成图鉴">${icon(BookOpen)}<span>图鉴</span></button>
        <button id="menuBtn" class="tool" aria-label="设置">${icon(Settings)}</button>
      </header>
      <aside>
        <div class="progress">
          <button id="marblesBtn">弹珠赛</button>
          <span>${finished ? "暑假番外" : stage.label + " · 心愿 " + progress + "/4"}</span>
          <div>${Array.from({length:4}, (_, i) => `<i class="${i < progress ? "lit" : ""}"></i>`).join("")}</div>
          <button id="playBtn">${stage.year === 1988 ? "弹玻璃球" : stage.game} ${icon(ChevronRight)}</button>
        </div>
        ${orderCard(order)}
      </aside>
      <section class="play">
        <div class="tray">
          <div class="board" id="board">${state.board.map(cellHtml).join("")}</div>
          <div class="hintbar">${hintHtml()}</div>
        </div>
        <div class="dock">${GENERATORS.map(generatorHtml).join("")}</div>
      </section>
    </main>`;
  document.querySelector("#deliver").onclick = () => deliver(order);
  document.querySelector("#menuBtn").onclick = openMenu;
  document.querySelector("#albumBtn").onclick = openAlbum;
  document.querySelector("#chapterBtn").onclick = openAlbum;
  const marblesBtn = document.querySelector("#marblesBtn");
  marblesBtn.hidden = stage.year === 1988;
  marblesBtn.onclick = () => changeMode("marbles");
  document.querySelector("#playBtn").onclick = () => challenge(stage);
  document.querySelector("#bookBtn").onclick = () => openBook();
  document.querySelector("#shopBtn").onclick = openShop;
  document.querySelector("#energyBtn").onclick = watchAd;
  document.querySelectorAll("[data-guide]").forEach(btn => btn.onclick = () => openBook(btn.dataset.guide));
  document.querySelectorAll("[data-gen]").forEach(btn => btn.onclick = () => tapGen(btn.dataset.gen));
  const sell = document.querySelector("#sellBtn");
  if (sell) sell.onclick = () => {
    const coins = sellAt(state, selected);
    selected = -1;
    render();
    toast(`零花钱 +${coins}`);
  };
  const board = document.getElementById("board");
  board.addEventListener("pointerdown", onPointerDown);
  board.addEventListener("click", e => {
    if (e.detail !== 0) return;
    const cell = e.target.closest("[data-cell]");
    if (cell) tapCell(Number(cell.dataset.cell), e.clientX, e.clientY);
  });
}

function tapGen(id, boost = false) {
  unlockAudio();
  const gen = GENERATORS.find(g => g.id === id);
  if (state.campaignIndex < gen.unlockOrders) {
    toast(`回到 ${chapterFor(gen.unlockOrders).year} 年解锁${gen.name}`);
    return false;
  }
  const res = spawnFrom(state, id, boost);
  if (!res.ok) {
    sfxDeny();
    toast(res.reason);
    if (res.reason === "能量不足") watchAd();
    return false;
  }
  sfxSpawn();
  track(EVENT.SPAWN, { gen: id, key: res.key, slot: res.slot, energy: state.energy });
  selected = -1;
  render();
  document.querySelector(`[data-cell="${res.slot}"] .item`).classList.add("merge-pop");
  return true;
}

function deliver(order) {
  unlockAudio();
  const before = scene();
  const bonus = order === state.bonus;
  const energyBefore = state.energy;
  if (!fulfill(state, order)) return;
  selected = -1;
  sfxOrder();
  render();
  const after = scene();
  track(EVENT.ORDER_DELIVER, { order: order.id, who: order.who, completed: state.campaignIndex, chapter: after.number });
  if (before.number !== after.number) {
    track(EVENT.CHAPTER_ADVANCE, { from: before.number, to: after.number, title: after.title });
    story(after);
  } else if (!bonus && state.campaignIndex === CAMPAIGN.length) {
    story(after, true);
  } else {
    toast(`心愿达成 · 零花钱 +${order.coins} · 能量 +${state.energy - energyBefore}`);
  }
}

function tapCell(i, x, y) {
  if (state.gifts.includes(i)) {
    toast("在礼盒上下左右任一格合成，额外获得一件同款");
    return;
  }
  if (selected >= 0 && selected !== i && (!state.board[i] || state.board[i] === state.board[selected])) {
    finishDrop(selected, i, x, y);
    return;
  }
  selected = selected === i || !state.board[i] ? -1 : i;
  render();
}

function onPointerDown(e) {
  if (drag || !e.isPrimary || e.button !== 0) return;
  const cellEl = e.target.closest("[data-cell]");
  if (!cellEl) return;
  const index = Number(cellEl.getAttribute("data-cell"));
  const key = state.board[index];
  if (!key) {
    tapCell(index, e.clientX, e.clientY);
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
  if (drag?.pointer !== e.pointerId) return;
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
  if (drag?.pointer !== e.pointerId) return;
  window.removeEventListener("pointermove", onPointerMove);
  window.removeEventListener("pointerup", onPointerUp);
  window.removeEventListener("pointercancel", onPointerUp);
  const from = drag.index;
  const moved = drag.moved;
  document.querySelector(".ghost")?.remove();
  document.querySelectorAll(".cell.hot").forEach((c) => c.classList.remove("hot"));
  const src = document.querySelector(`[data-cell="${from}"] .item`);
  if (src) src.style.opacity = "";

  drag = null;
  if (e.type === "pointercancel") return;
  if (!moved) {
    tapCell(from, e.clientX, e.clientY);
    return;
  }
  const under = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-cell]");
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
    if (res.reason) toast(res.reason);
    if (state.gifts.includes(to)) toast("请在礼盒旁边合成");
    sfxDeny();
    render();
    return;
  }
  render();
  if (res.type === "merge") {
    sfxMerge(res.tier);
    track(EVENT.MERGE, { key: res.key, chain: res.chain, tier: res.tier });
    const info = itemInfo(res.chain, res.tier);
    if (res.gifts.length) toast(`拆开礼盒 · ${info.name} × ${1 + res.gifts.length}`);
    else if (canFulfill(state, currentOrder(state))) toast("凑齐啦，点击交付");
    else toast(`合成 · ${info.name}`);
    burst(x, y, info.glow);
    const item = document.querySelector(`[data-cell="${to}"] .item`);
    if (item) item.classList.add("merge-pop");
  }
}

function sheet(title, body) {
  const dialog = document.createElement("dialog");
  dialog.className = "sheet";
  dialog.innerHTML = `<button aria-label="关闭" class="close">${icon(X)}</button><h2>${title}</h2>${body}`;
  document.body.appendChild(dialog);
  dialog.showModal();
  dialog.querySelector(".close").onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  };
  return dialog;
}

function story(stage, ending = false) {
  const title = ending ? "四个夏天，一本相册" : stage.year + " · " + stage.title;
  const body = ending ? "最后一辆小车冲过了终点。翻过这四张照片，背面都用铅笔写着同一句话——明天，老地方见！" : stage.line;
  const dialog = sheet(title, `${sceneMarkup(stage.at)}
    <p>${body}</p><div class="row"><button id="challenge">${stage.game}</button>
    <button class="primary" id="continue">${ending ? "继续收集" : "回到巷口"}</button></div>`);
  dialog.querySelector("#continue").onclick = () => dialog.close();
  dialog.querySelector("#challenge").onclick = () => { dialog.close(); challenge(stage); };
}

function challenge(stage) {
  if (stage.year === 1988) return changeMode("marbles");
  unlockAudio();
  const won = state.wins.includes(stage.year);
  const dialog = sheet(stage.year + " · " + stage.game, `<div class="challenge"></div>
    <small>${won ? "已拿到纪念章，可以再玩一次" : "首次挑战成功，得纪念章和 20 零花钱"}</small>`);
  playChallenge(dialog.querySelector(".challenge"), stage, () => {
    sfxOrder();
    if (state.wins.includes(stage.year)) return;
    state.wins.push(stage.year);
    state.coins += 20;
    dialog.querySelector("small").textContent = "获得纪念章 · 零花钱 +20";
    render();
  });
}

function openAlbum() {
  const body = CHAPTERS.map(c => {
    const locked = state.campaignIndex < c.at;
    return `<button class="photo" data-at="${c.at}" ${locked ? "disabled" : ""}>
      <img src="/art/${c.year}.webp" alt="">
      <span><b>${c.year} · ${c.title}</b><small>${locked ? "完成前一章解锁" : c.game}</small></span>
      ${locked ? icon(LockKeyhole) : state.wins.includes(c.year) ? '<em>留念</em>' : icon(ChevronRight)}
    </button>`;
  }).join("");
  const dialog = sheet("时光相册", `<p>四张老照片，四个暑假。点开照片，玩一局当年的小游戏。</p>${body}`);
  dialog.querySelectorAll(".photo").forEach(button => button.onclick = () => {
    dialog.close();
    story(chapterFor(Number(button.dataset.at)));
  });
}

function openBook(chain = "marble") {
  track(EVENT.HANDBOOK_OPEN, { chapter: scene().number });
  const dialog = sheet("合成图鉴", `<nav>${GENERATORS.map(g =>
    `<button data-tab="${g.id}">${g.name}</button>`).join("")}</nav><div id="collection"></div>`);
  const tabs = dialog.querySelectorAll("[data-tab]");
  function show(id) {
    const group = CHAINS[id];
    for (const tab of tabs) tab.classList.toggle("active", tab.dataset.tab === id);
    const cells = group.items.map((_, i) => {
      const info = itemInfo(id, i + 1);
      const known = state.discovered[itemKey(id, i + 1)];
      const recipe = i ? "两个" + group.items[i - 1][0] + "合成" : "点击" + group.name + "获得";
      return `<div class="entry ${known ? "" : "unknown"}">
        <img src="${info.art}" alt=""><div><b>${i + 1} 级 · ${info.name}</b>
        <small>${known ? info.note : recipe}</small></div>${known ? icon(Check) : ""}</div>`;
    }).join("");
    const found = group.items.filter((_, i) => state.discovered[itemKey(id, i + 1)]).length;
    const status = group.at > state.campaignIndex
      ? chapterFor(group.at).year + " 年开放"
      : `发现 ${found} / ${group.items.length}`;
    dialog.querySelector("#collection").innerHTML = `<p>${status} · 每两件相同物件可换下一级</p>${cells}`;
  }
  for (const tab of tabs) tab.onclick = () => show(tab.dataset.tab);
  show(chain);
}

function openShop() {
  const options = GENERATORS.filter(g => state.campaignIndex >= g.unlockOrders).map(g => {
    const info = itemInfo(g.id, 3);
    return `<button class="entry" data-buy="${g.id}"><img src="${info.art}" alt="">
      <b>${info.name}</b><span>兑换 ${coin}${BOOST_COST}</span></button>`;
  }).join("");
  const dialog = sheet("零花钱换宝贝", `<p>攒下了 ${state.coins} 零花钱，可以直接换三级物件。</p>${options}`);
  dialog.querySelectorAll("[data-buy]").forEach(btn => btn.onclick = () => {
    if (tapGen(btn.dataset.buy, true)) dialog.close();
  });
}

function openMenu() {
  const dialog = sheet("暑假手册", `
    <p>弹珠赛里，点一下目标就能弹射。也可按住场地移动瞄准，或按住蓝珠往后拉控制力度。彩珠出圈得 1 分，金珠得 2 分，黑珠扣 1 分。每局有一次大力弹。</p>
    <p>点棋盘下的摊位取物，每次消耗 1 点能量，每 4 秒恢复 1 点。点能量可看广告补充。</p>
    <p>拖动或依次点选两件相同物品，换到下一级。在礼盒相邻的上下左右格合成，能多得一件。选中物件也可以出售。</p>
    <p>点心愿里的物品查看合成顺序。每完成四个心愿，就翻到下一张照片。进度自动存在当前浏览器中。</p>
    <div class="row"><button id="sound"></button><button id="resetBtn">重新开始</button></div>`);
  const sound = dialog.querySelector("#sound");
  function update() {
    setMuted(state.muted);
    sound.innerHTML = state.muted ? icon(VolumeX) + " 音效已关" : icon(Volume2) + " 音效已开";
  }
  update();
  sound.onclick = () => {
    state.muted = !state.muted;
    update();
    sfxSpawn();
    persist();
  };
  dialog.querySelector("#resetBtn").onclick = () => {
    dialog.close();
    const confirm = sheet("重新开始？", `<p>将清除弹珠赛、心愿、图鉴、纪念章和棋盘进度。</p>
      <div class="row"><button id="cancel">取消</button><button class="primary" id="reset">确认清除</button></div>`);
    confirm.querySelector("#cancel").onclick = () => confirm.close();
    confirm.querySelector("#reset").onclick = () => {
      state = freshState();
      setMuted(false);
      selected = -1;
      confirm.close();
      render();
    };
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
  const before = state.energy;
  regenEnergy(state);
  if (state.energy !== before) {
    persist();
    const pill = document.getElementById("energyPill");
    if (pill) pill.textContent = `${state.energy}/${ENERGY_MAX}`;
  }
}

setInterval(tick, 1000);
window.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") persist();
  else {
    regenEnergy(state);
    if (!court) render();
  }
});
window.addEventListener("pagehide", persist);

setMuted(state.muted);
track(EVENT.GAME_START, { chapter: scene().number });
render();
