import "./league.css";
import { createElement, RotateCcw, Star, LockKeyhole, Settings, Grid2x2, Zap, Trophy } from "lucide";
import { LEVELS } from "./marbles.js";
import { startCourt } from "./court.js";
import { sfxDeny, sfxOrder } from "./audio.js";
import { FRIENDS } from "./data.js";

const icon = shape => createElement(shape).outerHTML;

function stars(count) {
  return `<span class="rating" aria-label="${count}星">${[1, 2, 3].map(n =>
    `<i class="${count >= n ? "earned" : ""}">${icon(Star)}</i>`).join("")}</span>`;
}

export function showLeague(app, state, { persist, sheet, settings, merge, restart }) {
  const scores = state.marbleStars;
  const index = state.marbleLevel;
  const level = LEVELS[index];
  const total = scores.reduce((sum, score) => sum + score, 0);
  const shots = level.par + 2;


  function play(i) {
    state.marbleLevel = i;
    persist();
    restart();
  }

  function choose() {
    const buttons = LEVELS.map((entry, i) => {
      const locked = i && !scores[i - 1];
      return `<button data-level="${i}" ${locked ? "disabled" : ""}>
        <small>第 ${i + 1} 局</small>${entry.title}
        ${locked ? icon(LockKeyhole) : stars(scores[i] || 0)}</button>`;
    }).join("");
    const dialog = sheet("巷口弹珠赛", `<p>把彩珠撞出白圈，每颗得 1 分。金珠得 2 分，黑珠扣 1 分。越早达标，星星越多。</p>
      <div class="levels">${buttons}</div>
      <p>每颗新星换 5 零花钱，可在合成心愿里换宝贝。</p>`);
    dialog.querySelectorAll("[data-level]").forEach(btn => btn.onclick = () => {
      dialog.close();
      play(Number(btn.dataset.level));
    });
  }

  app.innerHTML = `<main class="shell league" style="--scene:url('/art/1988.webp')">
    <div class="scenery"></div>
    <div class="heading">
      <h1><img src="/art/logo.webp" alt="8090的回忆"></h1>
      <button class="chapter" id="pick"><b>1988 年 · 夏</b><span>巷口弹珠赛</span></button>
    </div>
    <header>
      <button class="stat" id="scores">${icon(Star)} ${total} / ${LEVELS.length * 3}</button>
      <button class="tool" id="levels">${icon(Trophy)} 选关</button>
      <button class="tool" id="mergeMode">${icon(Grid2x2)} 合成心愿</button>
      <button class="tool" id="menuBtn" aria-label="设置">${icon(Settings)}</button>
    </header>
    <aside>
      <div class="order">
        <img class="portrait" src="/art/${level.friend}.webp" alt="">
        <div class="request"><h2>${FRIENDS[level.friend]} · 第 ${index + 1} 局　${level.title}</h2>
          <p>${level.tip}</p>
        </div>
      </div>
    </aside>
    <section class="play">
      <div class="tray">
        <div class="scoreline">
          <span>出圈得分 <b id="points">0</b> / ${level.goal}</span>
          <span id="remaining"></span>
        </div>
        <div class="field">
          <canvas width="1200" height="1200" aria-label="弹珠场，点击目标或用方向键瞄准、回车弹射" tabindex="0"></canvas>
          <div id="outcome" hidden></div>
        </div>
        <div class="hintbar" aria-live="polite" id="feedback"></div>
      </div>
      <div class="actions">
        <button class="gen" id="retry">${icon(RotateCcw)} 重来</button>
        <button class="gen" id="power"></button>
        <span>${level.par} 发内达标 ${stars(3)}</span>
      </div>
    </section>
  </main>`;

  const get = selector => app.querySelector(selector);
  const power = get("#power");
  const feedback = get("#feedback");
  const outcome = get("#outcome");
  function change(round, heavy, moving, knocked) {
    get("#points").textContent = round.points;
    get("#remaining").textContent = `剩余 ${shots - round.shots} 发`;
    for (const selector of ["#levels", "#scores", "#pick", "#menuBtn", "#mergeMode"]) {
      get(selector).disabled = moving;
    }
    power.disabled = moving || round.powerUsed;
    power.setAttribute("aria-pressed", String(heavy));
    const label = round.powerUsed ? "已用完" : heavy ? "已上膛" : "大力弹 ×1";
    power.innerHTML = icon(Zap) + label;
    if (moving) feedback.textContent = knocked > 1 ? `一发撞出 ${knocked} 颗！` : "看球！";
    else if (heavy) feedback.textContent = "大力弹已上膛，再点一次可换回普通弹";
    else if (round.shots && !knocked) feedback.textContent = "差一点！按住场地移动，调好方向再松手";
    else feedback.textContent = "点目标弹射 · 向后拉蓝珠可控制力度";
  }

  function finish(rating, round, knocked) {
    power.disabled = true;
    const won = rating > 0;
    const last = index === LEVELS.length - 1;
    let bonus = 0;
    if (won) {
      sfxOrder();
      const best = scores[index] || 0;
      bonus = Math.max(0, rating - best) * 5;
      scores[index] = Math.max(best, rating);
      if (!state.wins.includes(1988)) {
        state.wins.push(1988);
        bonus += 20;
      }
      state.coins += bonus;
      get("#scores").innerHTML = icon(Star) + ` ${total + scores[index] - best} / ${LEVELS.length * 3}`;
      if (!last) state.marbleLevel = index + 1;
      persist();
    } else sfxDeny();
    feedback.textContent = won ? `用了 ${round.shots} 发 · 得到 ${round.points} 分` : `还差 ${level.goal - round.points} 分，加把劲！`;
    let headline = won ? "赢啦！" : "再试一手";
    if (won && knocked >= 2) headline = `一发撞出 ${knocked} 颗！`;
    if (won && last) headline = "九局全胜！";
    const reward = bonus ? `零花钱 +${bonus}` : "已保留最佳成绩";
    const detail = won ? reward : level.tip;
    outcome.innerHTML = `<div>
      <h2>${headline}</h2>${won ? stars(rating) : ""}
      <p>${detail}</p>
      <button class="primary" id="continue">${won ? (last ? "回看战绩" : "下一局") : "再来一局"}</button>
    </div>`;
    outcome.hidden = false;
    get("#continue").onclick = () => {
      if (won && last) choose();
      else play(won ? index + 1 : index);
    };
  }

  const court = startCourt(get("canvas"), level, change, finish);
  get("#levels").onclick = get("#scores").onclick = get("#pick").onclick = choose;
  get("#menuBtn").onclick = settings;
  get("#mergeMode").onclick = merge;
  get("#retry").onclick = () => play(index);
  power.onclick = court.toggle;
  return court;
}
