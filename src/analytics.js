export const EVENTS_KEY = "memories-8090-events";

export const EVENT = {
  GAME_START: "game_start",
  SPAWN: "spawn",
  MERGE: "merge",
  ORDER_DELIVER: "order_deliver",
  CHAPTER_ADVANCE: "chapter_advance",
  HANDBOOK_OPEN: "handbook_open",
  AD_REQUEST: "ad_request",
  AD_COMPLETE: "ad_complete",
  AD_REWARD: "ad_reward",
  AD_FAIL: "ad_fail",
};

const MAX_EVENTS = 400;

function readEvents() {
  try {
    const raw = localStorage.getItem(EVENTS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function getEvents() {
  return readEvents();
}

export function track(name, payload = {}) {
  const event = { name, t: Date.now(), ...payload };
  const list = readEvents();
  list.push(event);
  localStorage.setItem(EVENTS_KEY, JSON.stringify(list.slice(-MAX_EVENTS)));
  if (typeof window !== "undefined") {
    window.__8090_events = list.slice(-MAX_EVENTS);
    window.dispatchEvent(new CustomEvent("memories-8090-event", { detail: event }));
  }
  return event;
}
