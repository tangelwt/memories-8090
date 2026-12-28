import { sfxDeny, sfxSpawn } from "./audio.js";

export function playChallenge(root, stage, reward) {
  const finish = () => {
    reward();
    root.innerHTML = `<img class="story-art" src="${stage.art}" alt="${stage.title}">
      <h3>挑战成功！</h3><button class="primary">再来一局</button>`;
    root.querySelector("button").onclick = () => playChallenge(root, stage, reward);
  };
  if (stage.year === 1999) pairs(root, finish);
  else if (stage.year === 2001) race(root, finish);
  else aim(root, stage.year === 1988, finish);
}

function aim(root, marble, finish) {
  const goal = marble ? 1 : 3;
  const tip = marble ? "玻璃球移到绿圈正中时，按下弹射。" : "铁环经过绿圈时推一下，累计推中三次。";
  root.innerHTML = `<p>${tip}</p>
    <div class="track"><i></i><img src="/art/${marble ? "marble-1" : "hoop-5"}.webp" alt=""></div>
    <p class="result">瞄准绿圈</p><button class="primary">${marble ? "弹射" : "推一把"}</button>`;
  const target = root.querySelector("i");
  const piece = root.querySelector("img");
  let hits = 0;
  root.querySelector("button").onclick = () => {
    const { left, right } = target.getBoundingClientRect();
    const rect = piece.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const hit = center >= left && center <= right;
    const result = root.querySelector(".result");
    if (hit) {
      hits++;
      if (hits === goal) return finish();
      sfxSpawn();
      target.style.left = hits === 1 ? "14%" : "66%";
      result.textContent = `推中了！ ${hits} / ${goal}`;
    } else {
      sfxDeny();
      result.textContent = "偏了一点，再试一次！";
    }
  };
}

function pairs(root, finish) {
  const faces = ["drum", "paper", "tape-4", "hoop-3"];
  const cards = faces.concat(faces);
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  root.innerHTML = `<p>每次翻两张牌，找出四对相同的图案。</p><div class="pairs">${cards.map((face, i) =>
    `<button aria-label="翻第${i + 1}张卡"><img src="/art/${face}.webp" alt=""></button>`).join("")}</div>`;
  let first = null;
  let waiting = false;
  let found = 0;
  root.querySelectorAll("button").forEach(card => {
    card.onclick = () => {
      if (waiting || card.disabled) return;
      card.disabled = true;
      sfxSpawn();
      if (!first) {
        first = card;
      } else if (first.firstChild.src === card.firstChild.src) {
        first = null;
        found++;
        if (found === faces.length) finish();
      } else {
        waiting = true;
        setTimeout(() => {
          card.disabled = false;
          first.disabled = false;
          first = null;
          waiting = false;
        }, 800);
      }
    };
  });
}

function race(root, finish) {
  root.innerHTML = `<p>等红灯变绿再放车，在半秒内起跑！</p>
    <div class="track race"><img src="/art/car-5.webp" alt="四驱车"></div>
    <p class="result">准备好了吗？</p><button class="primary">准备</button>`;
  const button = root.querySelector("button");
  const light = root.querySelector(".result");
  let timer;
  let greenAt;
  let ready = false;
  button.onclick = () => {
    if (!ready) {
      ready = true;
      greenAt = null;
      light.textContent = "红灯 · 等一等";
      light.style.color = "#bd4225";
      button.textContent = "放车";
      timer = setTimeout(() => {
        light.textContent = "绿灯 · 放车！";
        light.style.color = "#287747";
        greenAt = performance.now();
      }, 1200 + Math.random() * 2300);
      return;
    }
    clearTimeout(timer);
    const delay = performance.now() - greenAt;
    if (greenAt && delay <= 500) {
      button.disabled = true;
      light.textContent = `${Math.round(delay)} 毫秒！`;
      root.querySelector("img").style.left = "90%";
      setTimeout(() => {
        if (root.closest("dialog")?.open) finish();
      }, 520);
      return;
    }
    sfxDeny();
    light.textContent = greenAt ? "慢了一点！" : "抢跑啦！";
    ready = false;
    button.textContent = "重新准备";
  };
}
