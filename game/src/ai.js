// Rival skip: reads the house, picks draw / take-out / guard, then plans
// the delivery by simulating candidates against the real physics.
import { SHEET } from './config.js';
import { scoreEnd, simulateShot } from './physics.js';

function jitter(rng, amt) { return (rng() * 2 - 1) * amt; }

// Score a simulated house from the AI team's point of view.
function houseValue(stones, team) {
  const result = scoreEnd(stones);
  let value = 0;
  if (result.team === team) value += result.points * 10;
  if (result.team === 1 - team) value -= result.points * 10;
  for (const s of stones) {
    if (s.out) continue;
    const d = Math.hypot(s.x - SHEET.houseX, s.y);
    if (d < SHEET.houseR + 2) value += (s.team === team ? 1 : -1) * (8 - d) * 0.35;
    // A guard sitting in front of the house protects what is behind it.
    if (s.x > SHEET.houseX - 13 && s.x < SHEET.houseX - 6 && Math.abs(s.y) < 3.4) {
      value += s.team === team ? 1.6 : -1.6;
    }
  }
  return value;
}

// Choose a shot: try a spread of lines, weights and curls, keep the best
// simulated outcome, then add human error so the rival is beatable.
export function planAiShot(stones, team, stonesLeft, rng = Math.random, skill = 0.55) {
  const standing = scoreEnd(stones);
  const lastStone = stonesLeft === 1;
  let best = null;
  for (const curlDir of [-1, 1]) {
    for (let aimY = -7.5; aimY <= 7.5; aimY += skill < 0.4 ? 0.75 : 1.1) {
      for (let power = 12.6; power <= 23; power += skill < 0.4 ? 0.55 : 0.85) {
        const angle = Math.atan2(aimY, SHEET.houseX - SHEET.hackX);
        const sim = simulateShot(stones, team, angle, power, curlDir);
        // Slight weight penalty: a draw that stays in play beats a wild peel.
        let value = houseValue(sim.stones, team) - Math.max(0, power - 16.5) * 0.22;
        if (lastStone && standing.team === team) value += 2; // protect the lead
        if (!best || value > best.value) best = { angle, power, curlDir, value };
      }
    }
  }
  // Intent naming for the skip's callout: a soft draw that stops
  // touching the shot rock is a freeze; heavy weight is a peel.
  const rivalShot = stones.filter((st) => !st.out && st.team !== team)
    .sort((a, b) => Math.hypot(a.x - SHEET.houseX, a.y) - Math.hypot(b.x - SHEET.houseX, b.y))[0];
  const freeze = rivalShot && best.power < 17.6
    && Math.hypot(rivalShot.x - SHEET.houseX, rivalShot.y) < SHEET.houseR;
  return {
    angle: best.angle + jitter(rng, 0.009 * skill),
    power: best.power + jitter(rng, 0.6 * skill),
    curlDir: best.curlDir,
    intent: best.power > 20.4 ? 'peel' : best.power > 18.2 ? 'take-out'
      : best.power < 14.8 ? 'guard' : freeze ? 'freeze' : 'draw',
  };
}
