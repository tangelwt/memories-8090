let muted = false;

export function setMuted(value) {
  muted = value;
}

let ctx = null;

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slide) {
  if (muted) return;
  const audio = ac();
  if (!audio) return;
  const t = audio.currentTime;
  const osc = audio.createOscillator();
  const g = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g);
  g.connect(audio.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function unlockAudio() {
  ac();
}

export function sfxSpawn() {
  tone(420, 0.08, "triangle", 0.05, 620);
}

export function sfxMerge(tier) {
  tone(360 + tier * 40, 0.16, "sine", 0.08, 720 + tier * 50);
  tone(540 + tier * 30, 0.2, "triangle", 0.04, 880);
}

export function sfxOrder() {
  tone(523, 0.12, "sine", 0.07);
  setTimeout(() => tone(659, 0.12, "sine", 0.07), 90);
  setTimeout(() => tone(784, 0.22, "triangle", 0.08), 180);
}

export function sfxDeny() {
  tone(180, 0.1, "square", 0.03, 120);
}

export function sfxClink(speed) {
  const volume = Math.min(.08, speed / 14000);
  tone(1680, .065, "sine", volume, 1290);
  tone(3420, .03, "triangle", volume * .5);
}
