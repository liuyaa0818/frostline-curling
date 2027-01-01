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
export function planAiShot(stones, team, stonesLeft, rng = Math.random) {
  const standing = scoreEnd(stones);
  const lastStone = stonesLeft === 1;
  let best = null;
  for (const curlDir of [-1, 1]) {
    for (let aimY = -7; aimY <= 7; aimY += 1.4) {
      for (let power = 13; power <= 22.5; power += 1.15) {
        const angle = Math.atan2(aimY, SHEET.houseX - SHEET.hackX);
        const sim = simulateShot(stones, team, angle, power, curlDir);
        // Slight weight penalty: a draw that stays in play beats a wild peel.
        let value = houseValue(sim.stones, team) - Math.max(0, power - 16.5) * 0.22;
        if (lastStone && standing.team === team) value += 2; // protect the lead
        if (!best || value > best.value) best = { angle, power, curlDir, value };
      }
    }
  }
  const skill = 0.55; // lower is sharper; tuned so draws usually land in play
  return {
    angle: best.angle + jitter(rng, 0.0045 * skill * 2),
    power: best.power + jitter(rng, 0.55 * skill),
    curlDir: best.curlDir,
    intent: best.power > 18.2 ? 'take-out' : best.power < 14.8 ? 'guard' : 'draw',
  };
}
