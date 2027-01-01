// Stone physics: sliding friction, curl that grows as a stone slows,
// sweeping that straightens and extends the line, elastic take-outs.
import { SHEET, PHYSICS, SEAM } from './config.js';

export function makeStone(team, x, y) {
  return { team, x, y, vx: 0, vy: 0, spin: 0, angle: 0, moving: false, out: false, trail: [], hit: false, seamed: false };
}
export function deliver(stone, angle, power, curlDir) {
  stone.vx = Math.cos(angle) * power;
  stone.vy = Math.sin(angle) * power;
  stone.spin = curlDir;
  stone.moving = true;
  stone.trail = [];
}
export function speedOf(s) { return Math.hypot(s.vx, s.vy); }

// Advance every stone one fixed step. Returns collision events for sound.
export function stepStones(stones, dt, sweeping) {
  const events = [];
  for (const s of stones) {
    if (s.out || !s.moving) continue;
    const speed = speedOf(s);
    if (speed < PHYSICS.stopSpeed) { s.vx = 0; s.vy = 0; s.moving = false; continue; }
    const ux = s.vx / speed, uy = s.vy / speed;
    // Curl: sideways drift, strongest late in the slide like real ice.
    const late = Math.max(0, 1 - speed / 22);
    const curlAmt = PHYSICS.curl * late * (sweeping ? PHYSICS.sweepCurl : 1);
    s.vx += -uy * s.spin * curlAmt * dt * 0.9;
    s.vy += ux * s.spin * curlAmt * dt * 0.9;
    const decel = PHYSICS.friction * (sweeping ? PHYSICS.sweepFriction : 1);
    const next = Math.max(0, speed - decel * dt);
    const sp2 = speedOf(s) || 1;
    s.vx = (s.vx / sp2) * next;
    s.vy = (s.vy / sp2) * next;
    const prevX = s.x;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    // Frostline seam: crossing the glowing crack kicks the stone a
    // touch sideways (toward its curl); sweeping hard dampens it.
    const seamX = SEAM.x + Math.sin(s.y * SEAM.wave) * SEAM.amp;
    if (!s.seamed && prevX < seamX && s.x >= seamX && speed > 3) {
      s.seamed = true;
      s.vy += s.spin * SEAM.nudge * (sweeping ? 0.35 : 1);
      events.push({ type: 'seam', stone: s, x: s.x, y: s.y });
    }
    s.angle += s.spin * dt * 1.6;
    s.trail.push([s.x, s.y]);
    if (s.trail.length > 90) s.trail.shift();
    if (Math.abs(s.y) > SHEET.halfWidth + 0.6 || s.x > SHEET.width - 0.4 || s.x < 1) {
      s.out = true; s.moving = false; s.vx = 0; s.vy = 0;
      events.push({ type: 'out', stone: s });
    }
  }
  // Stone-on-stone: equal masses, swap the normal component (take-outs).
  for (let i = 0; i < stones.length; i++) {
    for (let j = i + 1; j < stones.length; j++) {
      const a = stones[i], b = stones[j];
      if (a.out || b.out) continue;
      const dx = b.x - a.x, dy = b.y - a.y;
      const dist = Math.hypot(dx, dy), min = SHEET.stoneR * 2;
      if (dist === 0 || dist >= min) continue;
      const nx = dx / dist, ny = dy / dist, push = (min - dist) / 2;
      a.x -= nx * push; a.y -= ny * push;
      b.x += nx * push; b.y += ny * push;
      const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rel <= 0) continue;
      const impulse = rel * PHYSICS.restitution;
      a.vx -= impulse * nx; a.vy -= impulse * ny;
      b.vx += impulse * nx; b.vy += impulse * ny;
      a.moving = speedOf(a) >= PHYSICS.stopSpeed;
      b.moving = speedOf(b) >= PHYSICS.stopSpeed;
      a.hit = true; b.hit = true;
      events.push({ type: 'hit', power: rel, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    }
  }
  return events;
}
export function anyMoving(stones) { return stones.some((s) => s.moving && !s.out); }

// Simulate a delivery on a clone, for the aim guide and the AI's planning.
export function simulateShot(stones, team, angle, power, curlDir, sweepPlan = null) {
  const clones = stones.filter((s) => !s.out).map((s) => ({ ...s, trail: [] }));
  const shot = makeStone(team, SHEET.hackX, 0);
  deliver(shot, angle, power, curlDir);
  clones.push(shot);
  const path = [];
  for (let t = 0; t < 14; t += 1 / 60) {
    const sweeping = sweepPlan ? sweepPlan(t, shot) : false;
    stepStones(clones, 1 / 60, sweeping);
    if (Math.round(t * 60) % 6 === 0) path.push([shot.x, shot.y]);
    if (!anyMoving(clones)) break;
  }
  return { stones: clones, shot, path };
}

// End scoring: only stones biting the house count; closest team scores
// one for every stone nearer the button than the rival's best.
export function scoreEnd(stones) {
  const inHouse = stones.filter((s) => !s.out)
    .map((s) => ({ team: s.team, d: Math.hypot(s.x - SHEET.houseX, s.y - SHEET.teeY) }))
    .filter((s) => s.d <= SHEET.houseR + SHEET.stoneR)
    .sort((a, b) => a.d - b.d);
  if (!inHouse.length) return { team: -1, points: 0, shotRock: null };
  const winner = inHouse[0].team;
  let points = 0;
  for (const s of inHouse) { if (s.team === winner) points++; else break; }
  return { team: winner, points, shotRock: inHouse[0] };
}
export function shotName(power) {
  if (power < 14.6) return 'Guard weight';
  if (power < 17.4) return 'Draw weight';
  if (power < 20) return 'Hit weight';
  return 'Peel weight';
}
