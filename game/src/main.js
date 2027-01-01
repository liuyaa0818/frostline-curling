// Frostline Curling — match flow: aim, weight, delivery, sweeping,
// the rival skip's reply, end scoring, hammer and the final result.
import { SHEET, TEAMS, MATCH, PHYSICS, VIEW } from './config.js';
import { makeStone, deliver, stepStones, anyMoving, simulateShot, scoreEnd, shotName, speedOf } from './physics.js';
import { planAiShot } from './ai.js';
import { ensureAudio, setRumble, setSweep, clack, chime } from './audio.js';
import {
  drawArena, drawIce, drawStone, drawBrushTrail, drawAimGuide,
  drawTopBar, drawScoreboard, drawPowerMeter, drawBanner,
} from './render.js';

const canvas = document.getElementById('rink');
const g = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let rngState = Number(params.get('seed') || 7) >>> 0;
const rng = () => { rngState = (rngState * 1664525 + 1013904223) >>> 0; return rngState / 4294967296; };

const state = {
  phase: 'title', // title | aim | charge | slide | aiWait | endDone | matchDone
  end: 1, endsTotal: MATCH.ends, stonesPerEnd: MATCH.stonesPerEnd,
  hammer: 0, turn: 0, thrown: [0, 0], remaining: [MATCH.stonesPerEnd, MATCH.stonesPerEnd],
  stones: [], endScores: [], totals: [0, 0],
  aimY: 0, curlDir: 1, power01: 0.42, chargeDir: 1,
  sweeping: false, mouseDown: false, keys: new Set(),
  active: null, aiPlan: null, aiTimer: 0, bannerTimer: 0, endResult: null,
  message: 'Click to start the match', hint: 'Mouse aims · hold to charge weight · Q/E curl',
  time: 0,
};
function resetMatch() {
  Object.assign(state, {
    phase: 'aim', end: 1, hammer: 0, totals: [0, 0], endScores: [],
  });
  startEnd();
}
function startEnd() {
  state.stones = [];
  state.thrown = [0, 0];
  state.remaining = [MATCH.stonesPerEnd, MATCH.stonesPerEnd];
  state.turn = 1 - state.hammer; // hammer throws last
  state.endResult = null;
  nextTurn();
}
function nextTurn() {
  state.sweeping = false;
  setSweep(false); setRumble(0);
  if (state.thrown[0] + state.thrown[1] >= MATCH.stonesPerEnd * 2) return finishEnd();
  if (state.turn === 0) {
    state.phase = 'aim';
    state.power01 = 0.42;
    const last = state.thrown[0] === MATCH.stonesPerEnd - 1;
    state.message = last && state.hammer === 0 ? 'Your hammer stone — make it count' : 'Your stone: pick a line';
    state.hint = 'Mouse aims · hold mouse/space to charge · release to deliver · Q/E curl';
  } else {
    state.phase = 'aiWait';
    state.aiTimer = 1.1;
    state.aiPlan = planAiShot(state.stones, 1, MATCH.stonesPerEnd - state.thrown[1], rng);
    state.message = `Rival skip calls a ${state.aiPlan.intent}…`;
    state.hint = 'Watch the line — you sweep your own stones, not theirs';
  }
}
function throwStone(team, angle, power, curlDir) {
  const stone = makeStone(team, SHEET.hackX, 0);
  deliver(stone, angle, power, curlDir);
  state.stones.push(stone);
  state.active = stone;
  state.thrown[team]++;
  state.remaining[team] = MATCH.stonesPerEnd - state.thrown[team];
  state.phase = 'slide';
  state.message = team === 0 ? `${shotName(power)} away — sweep!` : `Rival delivers ${shotName(power).toLowerCase()}…`;
  state.hint = team === 0 ? 'Hold mouse or SPACE to sweep: straighter, longer' : 'Sweeping bends a stone less and carries it farther';
}
function finishEnd() {
  const result = scoreEnd(state.stones);
  state.endResult = result;
  const row = [0, 0];
  if (result.team >= 0) { row[result.team] = result.points; state.totals[result.team] += result.points; }
  state.endScores.push(row);
  state.phase = 'endDone';
  state.bannerTimer = 3.4;
  chime(result.team === 0);
  if (result.team === -1) state.message = 'Blank end — hammer stays';
  else state.message = `${TEAMS[result.team].name} scores ${result.points}`;
  state.hint = 'Closest stone to the button scores, then every nearer stone';
  // Hammer passes to the team that did not score; a blank keeps it.
  if (result.team >= 0) state.hammer = 1 - result.team;
}
function finishMatch() {
  state.phase = 'matchDone';
  const [a, b] = state.totals;
  state.message = a === b ? 'Honours even' : a > b ? 'You win the match' : 'Rival wins the match';
  state.hint = 'Click or press R for a rematch';
  chime(a >= b);
}
function afterSlide() {
  state.active = null;
  state.turn = 1 - state.turn;
  // Skip a team that has thrown all its stones (hammer order keeps parity,
  // but stay safe if rules change).
  if (state.thrown[state.turn] >= MATCH.stonesPerEnd && state.thrown[1 - state.turn] < MATCH.stonesPerEnd) {
    state.turn = 1 - state.turn;
  }
  nextTurn();
}

// ---- input ---------------------------------------------------------------
function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return [(event.clientX - rect.left) * VIEW.w / rect.width,
          (event.clientY - rect.top) * VIEW.h / rect.height];
}
canvas.addEventListener('mousemove', (event) => {
  const [px, py] = canvasPos(event);
  const housePx = VIEW.iceLeft + (SHEET.houseX / SHEET.width) * (VIEW.iceRight - VIEW.iceLeft);
  const cy = (VIEW.iceTop + VIEW.iceBottom) / 2;
  const unitsPerPxY = (SHEET.halfWidth * 2) / (VIEW.iceBottom - VIEW.iceTop);
  if (px > housePx - 320) state.aimY = Math.max(-10, Math.min(10, (py - cy) * unitsPerPxY));
});
canvas.addEventListener('mousedown', () => {
  ensureAudio();
  state.mouseDown = true;
  if (state.phase === 'title' || state.phase === 'matchDone') resetMatch();
  else if (state.phase === 'aim') { state.phase = 'charge'; state.chargeDir = 1; }
});
window.addEventListener('mouseup', () => {
  state.mouseDown = false;
  if (state.phase === 'charge') releaseShot();
});
window.addEventListener('keydown', (event) => {
  ensureAudio();
  const key = event.key.toLowerCase();
  state.keys.add(key);
  if (key === 'q') state.curlDir = -1;
  if (key === 'e') state.curlDir = 1;
  if (key === 'r' && (state.phase === 'matchDone' || state.phase === 'title')) resetMatch();
  if (key === ' ' && state.phase === 'aim') { state.phase = 'charge'; state.chargeDir = 1; event.preventDefault(); }
  if ((key === 'arrowup' || key === 'w')) state.aimY = Math.max(-10, state.aimY - 0.35);
  if ((key === 'arrowdown' || key === 's')) state.aimY = Math.min(10, state.aimY + 0.35);
});
window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  state.keys.delete(key);
  if (key === ' ' && state.phase === 'charge') releaseShot();
});
function releaseShot() {
  const power = PHYSICS.minPower + state.power01 * (PHYSICS.maxPower - PHYSICS.minPower);
  const angle = Math.atan2(state.aimY, SHEET.houseX - SHEET.hackX);
  throwStone(0, angle, power, state.curlDir);
}

// ---- simulation ----------------------------------------------------------
let last = performance.now(), accumulator = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now; state.time += dt;
  accumulator += dt;
  while (accumulator >= 1 / 120) { tick(1 / 120); accumulator -= 1 / 120; }
  draw();
  requestAnimationFrame(frame);
}
function tick(dt) {
  if (state.frozen) return; // deterministic screenshot scenes hold still
  if (state.phase === 'charge') {
    state.power01 += state.chargeDir * dt * 0.85;
    if (state.power01 > 1) { state.power01 = 1; state.chargeDir = -1; }
    if (state.power01 < 0) { state.power01 = 0; state.chargeDir = 1; }
  }
  if (state.phase === 'aiWait') {
    state.aiTimer -= dt;
    if (state.aiTimer <= 0) {
      const plan = state.aiPlan;
      throwStone(1, plan.angle, plan.power, plan.curlDir);
    }
  }
  if (state.phase === 'slide') {
    const playerStone = state.active && state.active.team === 0;
    state.sweeping = playerStone && (state.mouseDown || state.keys.has(' '));
    // Rival sweepers work when their stone is light or curling off line.
    if (!playerStone && state.active) {
      state.sweeping = speedOf(state.active) < 11 && state.active.x > SHEET.hogX;
    }
    setSweep(state.sweeping && anyMoving(state.stones));
    setRumble(state.active ? speedOf(state.active) * 0.006 : 0);
    for (const event of stepStones(state.stones, dt, state.sweeping)) {
      if (event.type === 'hit') clack(event.power);
    }
    if (!anyMoving(state.stones)) afterSlide();
  }
  if (state.phase === 'endDone') {
    state.bannerTimer -= dt;
    if (state.bannerTimer <= 0) {
      if (state.end >= MATCH.ends) finishMatch();
      else { state.end++; startEnd(); }
    }
  }
}

// ---- drawing -------------------------------------------------------------
function draw() {
  drawArena(g);
  drawIce(g);
  const shotRock = scoreEnd(state.stones).shotRock;
  for (const stone of state.stones) {
    if (!stone.out) drawBrushTrail(g, stone, stone === state.active && state.sweeping, state.time);
  }
  if (state.phase === 'aim' || state.phase === 'charge') {
    const power = PHYSICS.minPower + state.power01 * (PHYSICS.maxPower - PHYSICS.minPower);
    const angle = Math.atan2(state.aimY, SHEET.houseX - SHEET.hackX);
    const guide = simulateShot(state.stones, 0, angle, power, state.curlDir);
    drawAimGuide(g, guide.path, state.curlDir);
    const preview = makeStone(0, SHEET.hackX, 0);
    drawStone(g, preview);
    drawPowerMeter(g, state.power01, shotName(power).replace(' weight', ''));
  }
  for (const stone of state.stones) {
    if (stone.out) continue;
    const isShot = shotRock && Math.abs(Math.hypot(stone.x - SHEET.houseX, stone.y) - shotRock.d) < 0.01
      && stone.team === shotRock.team;
    drawStone(g, stone, isShot);
  }
  drawTopBar(g, state);
  drawScoreboard(g, state);
  if (state.phase === 'title') {
    drawBanner(g, 'FROSTLINE CURLING', [
      'Four ends against the rival skip. Six stones each, hammer throws last.',
      'Aim with the mouse, hold to set the weight, release to deliver.',
      'Q / E sets the curl. Hold mouse or SPACE while it slides to sweep.',
      'Closest to the button scores. Click to play.',
    ]);
  }
  if (state.phase === 'endDone' && state.endResult) {
    const r = state.endResult;
    drawBanner(g, r.team === -1 ? 'BLANK END' : `${TEAMS[r.team].name} +${r.points}`, [
      r.team === -1 ? 'No stone counted — the hammer stays put.'
        : `${TEAMS[r.team].label} sits shot rock and takes the end.`,
      `Match score  YOU ${state.totals[0]} — ${state.totals[1]} RIVAL`,
    ], r.team === 0 ? TEAMS[0].handle : r.team === 1 ? TEAMS[1].handle : '#ffd94d');
  }
  if (state.phase === 'matchDone') {
    const [a, b] = state.totals;
    drawBanner(g, a === b ? 'HONOURS EVEN' : a > b ? '🏆 YOU WIN' : 'RIVAL WINS', [
      `Final score  YOU ${a} — ${b} RIVAL`,
      state.endScores.map((row, i) => `End ${i + 1}: ${row[0]}–${row[1]}`).join('   '),
      'Click or press R for a rematch.',
    ], a >= b ? TEAMS[0].handle : TEAMS[1].handle);
  }
}

// ---- deterministic screenshot scenes (?shot=cover|play|sweep|end) -------
function place(team, x, y, angle = 0) {
  const s = makeStone(team, x, y); s.angle = angle; state.stones.push(s); return s;
}
function setupShot(name) {
  state.end = 3; state.hammer = 0; state.totals = [3, 2];
  state.endScores = [[2, 0], [1, 2]];
  state.phase = 'aim';
  if (name === 'cover' || name === 'sweep') {
    place(1, 64.6, 1.1, 0.6); place(0, 63.2, -1.8, 2.1); place(1, 66.4, -2.6, 1.2);
    place(0, 61.4, 2.9, 0.3); place(1, 59.8, -0.6, 2.8); place(0, 68.1, 1.9, 1.7);
    place(0, 54.5, -2.2, 0.9); // guard
    const sliding = place(0, name === 'sweep' ? 52 : 44, 1.6, 0.4);
    sliding.moving = true; sliding.vx = 8; sliding.vy = -0.4; sliding.spin = 1;
    for (let i = 0; i < 46; i++) sliding.trail.push([sliding.x - i * 0.62, 1.6 + Math.sin(i / 7) * 0.35 + i * 0.012]);
    state.active = sliding; state.sweeping = true; state.phase = 'slide';
    state.thrown = [4, 4]; state.remaining = [2, 2];
    state.message = 'Draw weight away — sweep!';
    state.hint = 'Hold mouse or SPACE to sweep: straighter, longer';
  } else if (name === 'play') {
    place(1, 64.9, -0.8, 1.1); place(0, 62.6, 2.2, 0.2); place(1, 60.9, -3.1, 2.4);
    place(0, 56.8, 0.9, 1.9);
    state.thrown = [2, 2]; state.remaining = [4, 4];
    state.aimY = -1.6; state.curlDir = 1; state.power01 = 0.44;
    state.message = 'Your stone: pick a line';
  } else if (name === 'end') {
    place(0, 64.2, 0.5, 0.7); place(0, 65.8, -1.6, 2.0); place(1, 67.6, 2.4, 1.3);
    place(1, 61.9, -3.4, 0.1); place(0, 59.6, 1.2, 2.7); place(1, 69.3, -0.9, 1.8);
    state.thrown = [6, 6]; state.remaining = [0, 0];
    state.endScores = [[2, 0], [1, 2], [2, 0]]; state.totals = [5, 2];
    state.endResult = { team: 0, points: 2 };
    state.phase = 'endDone'; state.bannerTimer = 999;
    state.message = 'YOU scores 2';
  }
}
const shot = params.get('shot');
if (shot) { setupShot(shot); state.frozen = true; }
else state.phase = 'title';
requestAnimationFrame(frame);
