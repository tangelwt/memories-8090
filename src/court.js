import { advance, launch, LAUNCH, newRound, resultFor, RING, STEP } from "./marbles.js";
import { sfxClink, sfxDeny, sfxMerge, sfxSpawn, unlockAudio } from "./audio.js";

const colors = ["#e33617", "#119552", "#8242bb", "#ee701b", "#176ace", "#009a97"];
const TAU = Math.PI * 2;

function disk(ctx, x, y, radius, fill) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function marble(ctx, ball) {
  const { x, y, r, type, angle, index } = ball;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r, r);
  ctx.shadowColor = "#4c2309ab";
  ctx.shadowBlur = 9;
  disk(ctx, .12, .23, .98, "#6d310b70");
  ctx.shadowBlur = 0;
  if (type === "post") {
    disk(ctx, 0, .1, 1, "#773b12");
    for (let i = 0; i < 7; i++) disk(ctx, 0, 0, 1 - i * .14, i % 2 ? "#c48341" : "#9c5926");
    ctx.restore();
    return;
  }
  const special = { gold: "#ffaa00", black: "#2b2236", cue: "#0186d1" };
  const color = special[type] || colors[index % colors.length];
  const glass = ctx.createRadialGradient(-.35, -.45, .01, 0, 0, 1);
  glass.addColorStop(0, "#ffffff");
  glass.addColorStop(.16, color);
  glass.addColorStop(.75, type === "black" ? "#151326" : color);
  glass.addColorStop(.94, "#ffffffaa");
  glass.addColorStop(1, "#421c12");
  disk(ctx, 0, 0, 1, glass);
  ctx.save();
  ctx.rotate(angle - .45);
  ctx.fillStyle = "#ffffffa8";
  ctx.beginPath();
  ctx.moveTo(-.94, 0);
  ctx.bezierCurveTo(-.16, -.89, .14, .26, .94, -.16);
  ctx.bezierCurveTo(.25, .93, -.25, -.24, -.94, 0);
  ctx.fill();
  ctx.restore();
  const light = ctx.createRadialGradient(.35, .6, 0, 0, 0, 1);
  light.addColorStop(0, "#fff9caad");
  light.addColorStop(.5, "#ffffff00");
  light.addColorStop(.85, "#26090a54");
  light.addColorStop(1, "#2c0d0559");
  disk(ctx, 0, 0, 1, light);
  ctx.rotate(-.6);
  ctx.beginPath();
  ctx.ellipse(0, -.64, .39, .17, 0, 0, TAU);
  ctx.fillStyle = "#ffffffdb";
  ctx.fill();
  disk(ctx, -.5, -.41, .08, "white");
  ctx.restore();
  if (type === "gold" || type === "black") {
    ctx.font = "900 25px sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#482100";
    ctx.fillStyle = "#fffbd5";
    const text = type === "gold" ? "+2" : "−1";
    ctx.strokeText(text, x, y + 10);
    ctx.fillText(text, x, y + 10);
  }
}

function chalk(ctx) {
  ctx.lineCap = "round";
  for (let k = 0; k < 5; k++) {
    ctx.strokeStyle = k ? "#fff7dc56" : "#fff9e9d9";
    ctx.lineWidth = k ? 2 : 5;
    ctx.beginPath();
    for (let i = 0; i <= 360; i++) {
      const a = i * TAU / 360;
      const r = RING.radius + Math.sin(7 * a) + Math.sin(i * 31 + k) * k;
      ctx.lineTo(RING.x + r * Math.cos(a), RING.y + r * Math.sin(a));
    }
    ctx.stroke();
  }
  ctx.strokeStyle = "#fff9e9dc";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(175, LAUNCH.y);
  ctx.lineTo(425, LAUNCH.y);
  ctx.stroke();
}

function guide(ctx, pieces, angle, strength, radius) {
  const dx = Math.sin(angle);
  const dy = -Math.cos(angle);
  let length = Math.min(475, strength ** 2 * (radius > 30 ? 1265 : 838));
  for (const piece of pieces) {
    const x = piece.x - LAUNCH.x;
    const y = piece.y - LAUNCH.y;
    const along = x * dx + y * dy;
    const chord = (radius + piece.r) ** 2 - (x * dy - y * dx) ** 2;
    if (chord > 0 && along > 0) length = Math.min(length, along - Math.sqrt(chord));
  }
  ctx.save();
  ctx.translate(LAUNCH.x, LAUNCH.y);
  ctx.rotate(angle);
  ctx.shadowColor = "#3c1b00";
  ctx.shadowBlur = 4;
  for (let d = radius + 14; d < length - 25; d += 17) disk(ctx, 0, -d, 4, "#fffcec");
  if (length > radius + 23) {
    ctx.lineWidth = 7;
    ctx.strokeStyle = "#fffcec";
    ctx.beginPath();
    ctx.moveTo(-12, -length + 18);
    ctx.lineTo(0, -length + 4);
    ctx.lineTo(12, -length + 18);
    ctx.stroke();
  }
  ctx.restore();
}

export function startCourt(canvas, level, onChange, onFinish) {
  const ctx = canvas.getContext("2d");
  ctx.scale(canvas.width / 600, canvas.height / 600);
  const round = newRound(level);
  const marks = [];
  let aim = { angle: 0, strength: 1 };
  let pointer = null;
  let power = false;
  let moving = false;
  let finished = false;
  let rolling = false;
  let frame;
  let previousTime;
  let accumulator = 0;
  let lastHit = 0;
  let knocked = 0;
  const refresh = () => onChange(round, power, moving, knocked);

  // Trace the chalk once, independent of the moving pieces.
  const lines = document.createElement("canvas");
  lines.width = canvas.width;
  lines.height = canvas.height;
  const paint = lines.getContext("2d");
  paint.scale(lines.width / 600, lines.height / 600);
  chalk(paint);

  function draw() {
    ctx.clearRect(0, 0, 600, 600);
    ctx.drawImage(lines, 0, 0, 600, 600);
    for (const ball of round.pieces) marble(ctx, ball);
    if (!moving && !finished) {
      const r = power ? 38 : 28;
      guide(ctx, round.pieces, aim.angle, aim.strength, r);
      ctx.beginPath();
      ctx.arc(LAUNCH.x, LAUNCH.y, r + 9, 0, TAU);
      ctx.lineWidth = 4;
      ctx.strokeStyle = power ? "#ff6420" : "#fffcec";
      ctx.stroke();
      marble(ctx, { ...LAUNCH, r, type: "cue", angle: 0 });
      if (pointer) {
        ctx.fillStyle = "#ffffeb";
        ctx.fillRect(225, 581, 150, 8);
        ctx.fillStyle = "#31754d";
        ctx.fillRect(225, 581, aim.strength * 150, 8);
      }
    }
    for (const mark of marks) {
      const age = (performance.now() - mark.time) / 640;
      if (age >= 1) continue;
      ctx.save();
      ctx.translate(mark.x, mark.y);
      ctx.globalAlpha = 1 - age;
      for (let i = 0; i < 10; i++) {
        ctx.rotate(TAU / 10);
        disk(ctx, 0, 20 + age * 64, 5, i % 2 ? "#fff1a6" : mark.color);
      }
      ctx.textAlign = "center";
      ctx.font = "900 36px sans-serif";
      ctx.strokeStyle = "#fff9da";
      ctx.lineWidth = 6;
      ctx.strokeText(mark.text, 0, 12 - age * 50);
      ctx.fillStyle = mark.color;
      ctx.fillText(mark.text, 0, 12 - age * 50);
      ctx.restore();
    }
  }

  function scored(ball, value) {
    if (value > 0) knocked++;
    marks.push({
      x: ball.x, y: ball.y, time: performance.now(),
      text: value > 0 ? "+" + value : "−1", color: value > 0 ? "#257442" : "#c32d14",
    });
    if (value > 0) sfxMerge(knocked);
    else sfxDeny();
    refresh();
  }

  function clink(speed) {
    const now = performance.now();
    if (now - lastHit < 38) return;
    lastHit = now;
    sfxClink(speed);
  }

  function settle() {
    moving = false;
    marks.length = 0;
    const stars = resultFor(round, level);
    finished = stars !== null;
    refresh();
    if (finished) onFinish(stars, round, knocked);
    else {
      const target = round.pieces.find(b => b.type === "color" || b.type === "gold");
      if (target) aim = direct(target.x, target.y);
    }
    draw();
  }

  function animate(time) {
    accumulator += Math.max(0, Math.min(.065, (time - previousTime) / 1000));
    previousTime = time;
    while (rolling && accumulator >= STEP) {
      rolling = advance(round, scored, clink);
      accumulator -= STEP;
    }
    // Give the last hit a moment to register before showing the result.
    const last = marks.at(-1);
    if (!rolling && (!last || performance.now() - last.time >= 320)) {
      settle();
      return;
    }
    draw();
    frame = requestAnimationFrame(animate);
  }

  function shoot() {
    if (moving || finished || !aim) return;
    unlockAudio();
    sfxSpawn();
    launch(round, aim.angle, aim.strength, power);
    power = false;
    moving = true;
    rolling = true;
    knocked = 0;
    refresh();
    previousTime = performance.now();
    accumulator = 0;
    frame = requestAnimationFrame(animate);
  }

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * 600 / rect.width, y: (event.clientY - rect.top) * 600 / rect.height };
  }

  function direct(x, y) {
    return { angle: Math.atan2(x - LAUNCH.x, LAUNCH.y - y), strength: 1 };
  }

  function aimAt(event) {
    const {x, y} = point(event);
    if (pointer.fromCue && y >= pointer.y - 10) {
      const dx = pointer.x - x;
      const dy = y - pointer.y;
      aim = { angle: Math.atan2(dx, Math.max(8, dy)), strength: Math.min(1, Math.hypot(dx, dy) / 60) };
    } else {
      const target = round.pieces.find(b => Math.hypot(b.x - x, b.y - y) < b.r * .8);
      aim = target ? direct(target.x, target.y) : direct(x, Math.min(y, 470));
    }
    draw();
  }

  canvas.onpointerdown = e => {
    if (moving || finished || pointer || e.button !== 0) return;
    unlockAudio();
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = point(e);
    pointer = { id: e.pointerId, x, y, fromCue: Math.hypot(x - LAUNCH.x, y - LAUNCH.y) < 50 };
    aimAt(e);
  };
  canvas.onpointermove = e => {
    if (pointer?.id === e.pointerId) aimAt(e);
  };
  canvas.onpointerup = e => {
    if (pointer?.id !== e.pointerId) return;
    aimAt(e);
    pointer = null;
    if (aim.strength >= .25) shoot();
    else {
      aim = direct(300, 200);
      draw();
    }
  };
  canvas.onpointercancel = canvas.onlostpointercapture = e => {
    if (pointer?.id !== e.pointerId) return;
    pointer = null;
    aim = direct(300, 200);
    draw();
  };
  canvas.onkeydown = e => {
    if (moving || finished || pointer) return;
    if (e.key === "Enter" || e.key === " ") shoot();
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      aim.angle = Math.max(-1, Math.min(1, aim.angle + (e.key === "ArrowLeft" ? -.025 : .025)));
      draw();
    } else return;
    e.preventDefault();
  };
  refresh();
  draw();
  return {
    toggle() {
      if (moving || finished || round.powerUsed || pointer) return;
      power = !power;
      refresh();
      draw();
    },
    stop() {
      cancelAnimationFrame(frame);
      finished = true;
    },
  };
}
