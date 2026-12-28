// Coordinates are in a fixed 600 × 600 playfield, independent of screen density.
export const RING = { x: 300, y: 248, radius: 207 };
export const LAUNCH = { x: 300, y: 528 };
export const STEP = 1 / 180;
const DRAG = 775;

export const LEVELS = [
  {
    title: "一弹双响", goal: 2, par: 1, friend: "ning",
    tip: "点中间那颗红珠，试试一弹撞出两颗！",
    balls: [[300, 295], [266, 240], [334, 240], [164, 186], [436, 186]],
  },
  {
    title: "左右开弓", goal: 4, par: 2, friend: "ya",
    tip: "两边都有机会。瞄准靠下的珠子，让它去撞上面那对。",
    balls: [[212, 307], [159, 252], [224, 235], [389, 302], [377, 230], [440, 243]],
  },
  {
    title: "糖纸里的金珠", goal: 6, par: 2, friend: "mao",
    tip: "金珠顶两颗！试试换上大力弹，一口气打穿珠阵。",
    balls: [[300, 360], [300, 292], [300, 225, "gold"], [233, 150], [367, 150], [160, 260], [440, 260]],
  },
  {
    title: "绕过木桩", goal: 4, par: 2, friend: "ning",
    tip: "木桩碰不动。擦着边打，借反弹换个方向。",
    balls: [[230, 335], [370, 335], [200, 254], [400, 254], [158, 175], [442, 175], [300, 122, "gold"]],
    posts: [[300, 291]],
  },
  {
    title: "别碰煤球", goal: 6, par: 2, friend: "ya",
    tip: "黑珠出圈要扣一分。斜着弹，把金珠从旁边送出去。",
    balls: [[300, 194, "black"], [300, 302], [203, 275], [397, 275], [149, 193, "gold"], [451, 193, "gold"]],
  },
  {
    title: "梅花阵", goal: 6, par: 2, friend: "mao",
    tip: "瞄准花瓣之间的缝隙，看看能不能把整朵花打散。",
    balls: [[300, 250, "gold"], [300, 169], [230, 208], [370, 208], [230, 291], [370, 291], [300, 331]],
  },
  {
    title: "门缝里偷桃", goal: 5, par: 3, friend: "ning",
    tip: "大力弹过不了窄门，小珠子倒是正合适。",
    balls: [[300, 250], [267, 189, "gold"], [333, 189, "gold"], [153, 340], [447, 340], [300, 113, "black"]],
    posts: [[238, 338], [362, 338]],
  },
  {
    title: "瓮中捉鳖", goal: 6, par: 3, friend: "ya",
    tip: "左右两边都藏着黑珠，别急着使大劲。",
    balls: [[177, 181, "black"], [423, 181, "black"], [225, 285, "gold"], [375, 285, "gold"], [300, 330], [300, 242], [300, 150, "gold"]],
    posts: [[225, 108], [375, 108]],
  },
  {
    title: "巷口小霸王", goal: 7, par: 3, friend: "mao",
    tip: "最后一局！中间的黑珠归我，剩下的就看你的了。",
    balls: [[300, 240, "black"], [300, 386], [240, 335], [360, 335], [184, 274, "gold"], [416, 274, "gold"], [145, 189], [455, 189], [300, 107, "gold"]],
    posts: [[246, 170], [354, 170]],
  },
];

function piece([x, y, type = "color"], index) {
  const fixed = type === "post";
  return { x, y, type, index, r: fixed ? 31 : 26, mass: fixed ? Infinity : 1, vx: 0, vy: 0, angle: index };
}

export function newRound(level) {
  const posts = (level.posts || []).map(([x, y], i) => piece([x, y, "post"], i));
  return {
    pieces: [...level.balls.map(piece), ...posts],
    points: 0, shots: 0, powerUsed: false,
  };
}

export function launch(round, angle, strength, power) {
  const heavy = power && !round.powerUsed;
  if (heavy) round.powerUsed = true;
  round.shots++;
  const speed = strength * (heavy ? 1400 : 1140);
  round.pieces.push({
    ...piece([LAUNCH.x, LAUNCH.y, "cue"], 0), r: heavy ? 38 : 28, mass: heavy ? 3.6 : 1.35,
    vx: Math.sin(angle) * speed, vy: -Math.cos(angle) * speed,
  });
}

// Apply the normal impulse and separate overlapping disks by inverse mass.
// Fixed wooden posts have zero inverse mass, so only the marble moves.
function collide(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const distance = Math.hypot(dx, dy);
  const overlap = a.r + b.r - distance;
  if (overlap <= 0 || !distance) return 0;
  const nx = dx / distance;
  const ny = dy / distance;
  const share = 1 / (1 / a.mass + 1 / b.mass);
  const shift = overlap * share;
  a.x -= nx * shift / a.mass;
  a.y -= ny * shift / a.mass;
  b.x += nx * shift / b.mass;
  b.y += ny * shift / b.mass;
  const approach = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
  if (approach <= 0) return 0;
  const impulse = 1.91 * approach * share;
  a.vx -= nx * impulse / a.mass;
  a.vy -= ny * impulse / a.mass;
  b.vx += nx * impulse / b.mass;
  b.vy += ny * impulse / b.mass;
  return approach;
}

export function advance(round, onExit, onHit) {
  const pieces = round.pieces;
  for (const ball of pieces) {
    const speed = Math.hypot(ball.vx, ball.vy);
    if (!speed) continue;
    ball.x += ball.vx * STEP;
    ball.y += ball.vy * STEP;
    ball.angle += speed * STEP / ball.r;
    const slow = Math.max(0, 1 - DRAG * STEP / speed);
    ball.vx *= slow;
    ball.vy *= slow;
  }

  for (let i = 0; i < pieces.length; i++) {
    for (let j = i + 1; j < pieces.length; j++) {
      const impact = collide(pieces[i], pieces[j]);
      if (impact > 90) onHit?.(impact);
    }
  }
  for (let i = pieces.length - 1; i >= 0; i--) {
    const ball = pieces[i];
    if (ball.type === "cue") {
      if (ball.x < -ball.r || ball.x > 600 + ball.r || ball.y < -ball.r || ball.y > 600 + ball.r) {
        pieces.splice(i, 1);
      }
      continue;
    }
    if (ball.type === "post") continue;
    if (Math.hypot(ball.x - RING.x, ball.y - RING.y) <= RING.radius) continue;
    const value = ball.type === "black" ? -1 : ball.type === "gold" ? 2 : 1;
    round.points += value;
    pieces.splice(i, 1);
    onExit?.(ball, value);
  }
  if (pieces.some(b => b.vx || b.vy)) return true;
  round.pieces = pieces.filter(b => b.type !== "cue");
  return false;
}

export function resultFor(round, level) {
  if (round.points >= level.goal) return Math.min(3, level.par + 3 - round.shots);
  const possible = round.pieces.reduce((total, b) => {
    if (b.type === "gold") return total + 2;
    return b.type === "color" ? total + 1 : total;
  }, round.points);
  if (possible < level.goal || round.shots >= level.par + 2) return 0;
  return null;
}
