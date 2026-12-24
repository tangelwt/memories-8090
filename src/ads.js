import { AD_ENERGY_REWARD } from "./data.js";
import { EVENT, track } from "./analytics.js";

export const TEST_AD_UNIT = "/22639388115/rewarded_web_example";
export const AD_UNIT_ENV = "GOOGLE_REWARDED_AD_UNIT";

const GPT_SRC = "https://securepubads.g.doubleclick.net/tag/js/gpt.js";
const GPT_TIMEOUT_MS = 8000;
const SAMPLE_WATCH_MS = 5000;

function configuredUnit() {
  const value = typeof __GOOGLE_REWARDED_AD_UNIT__ === "string" ? __GOOGLE_REWARDED_AD_UNIT__.trim() : "";
  return value;
}

export function adUnitPath() {
  return configuredUnit() || TEST_AD_UNIT;
}

export function usingTestAd() {
  return !configuredUnit();
}

function loadGpt() {
  return new Promise((resolve, reject) => {
    if (window.googletag?.apiReady) {
      resolve(window.googletag);
      return;
    }
    window.googletag = window.googletag || { cmd: [] };
    const existing = document.querySelector(`script[src="${GPT_SRC}"]`);
    const timer = setTimeout(() => reject(new Error("gpt_timeout")), GPT_TIMEOUT_MS);
    const done = () => {
      clearTimeout(timer);
      resolve(window.googletag);
    };
    if (existing) {
      window.googletag.cmd.push(done);
      return;
    }
    const script = document.createElement("script");
    script.src = GPT_SRC;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.onload = () => window.googletag.cmd.push(done);
    script.onerror = () => {
      clearTimeout(timer);
      reject(new Error("gpt_load_failed"));
    };
    document.head.appendChild(script);
  });
}

function showSampleAd() {
  return new Promise((resolve) => {
    const modal = document.createElement("div");
    modal.className = "modal ad-modal";
    modal.innerHTML = `<div class="sheet ad-sheet">
      <p class="ad-kicker">${usingTestAd() ? "测试广告" : "激励广告"}</p>
      <h2>看完广告领取能量</h2>
      <p>完整看完这段样例广告后，可获得 ${AD_ENERGY_REWARD} 点能量。中途关闭不会发放奖励。</p>
      <div class="ad-stage" id="adStage">广告播放中 · <span id="adCount">5</span></div>
      <div class="row">
        <button class="ghost-btn" id="adSkip">关闭</button>
        <button class="primary" id="adClaim" disabled>领取奖励</button>
      </div>
    </div>`;
    document.body.appendChild(modal);

    let left = Math.ceil(SAMPLE_WATCH_MS / 1000);
    const countEl = modal.querySelector("#adCount");
    const claimBtn = modal.querySelector("#adClaim");
    const tick = setInterval(() => {
      left -= 1;
      if (countEl) countEl.textContent = String(Math.max(0, left));
      if (left <= 0) {
        clearInterval(tick);
        const stage = modal.querySelector("#adStage");
        if (stage) stage.textContent = "广告已看完";
        claimBtn.disabled = false;
      }
    }, 1000);

    const finish = (result) => {
      clearInterval(tick);
      modal.remove();
      resolve(result);
    };
    modal.querySelector("#adSkip").onclick = () => finish({ ok: false, reason: "closed" });
    claimBtn.onclick = () => finish({ ok: true, source: "sample", amount: AD_ENERGY_REWARD });
  });
}

function showGptRewarded(googletag) {
  return new Promise((resolve) => {
    let settled = false;
    let granted = false;
    let ready = false;
    let slot = null;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      try {
        if (slot) googletag.destroySlots([slot]);
      } catch {
        /* slot may already be gone */
      }
      resolve(result);
    };

    googletag.cmd.push(() => {
      slot = googletag.defineOutOfPageSlot(adUnitPath(), googletag.enums.OutOfPageFormat.REWARDED);
      if (!slot) {
        finish({ ok: false, reason: "unsupported", fallback: true });
        return;
      }
      slot.addService(googletag.pubads());
      const pubads = googletag.pubads();
      pubads.addEventListener("rewardedSlotReady", (event) => {
        if (event.slot !== slot || settled) return;
        ready = true;
        event.makeRewardedVisible();
      });
      pubads.addEventListener("rewardedSlotGranted", (event) => {
        if (event.slot !== slot) return;
        granted = true;
      });
      pubads.addEventListener("rewardedSlotClosed", (event) => {
        if (event.slot !== slot) return;
        if (granted) finish({ ok: true, source: "gpt", amount: AD_ENERGY_REWARD });
        else finish({ ok: false, reason: "closed" });
      });
      googletag.enableServices();
      googletag.display(slot);
      setTimeout(() => {
        if (!settled && !ready) {
          finish({ ok: false, reason: "no_fill", fallback: true });
        }
      }, GPT_TIMEOUT_MS);
    });
  });
}

export async function requestRewardedAd() {
  track(EVENT.AD_REQUEST, {
    unit: adUnitPath(),
    test: usingTestAd(),
    reward: AD_ENERGY_REWARD,
  });

  let result;
  try {
    const googletag = await loadGpt();
    result = await showGptRewarded(googletag);
  } catch (err) {
    result = { ok: false, reason: err?.message || "gpt_error", fallback: true };
  }

  if (!result.ok && result.fallback) {
    result = await showSampleAd();
  }

  if (result.ok) {
    track(EVENT.AD_COMPLETE, { source: result.source, unit: adUnitPath() });
    return result;
  }

  track(EVENT.AD_FAIL, { reason: result.reason || "failed", unit: adUnitPath() });
  return result;
}
