// Frostline rendering: a lantern-lit night rink under aurora ribbons,
// pebbled ice with a glowing frost seam (the Frostline itself), glossy
// granite stones, broom trails and a broadcast glass HUD.
import { SHEET, TEAMS, VIEW, SEAM, worldToPx, pxPerUnit } from './config.js';

const pebbles = [];
{
  let seed = 987654321;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 3400; i++) pebbles.push([rand(), rand(), rand()]);
}
function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function text(g, str, x, y, size, color, align = 'left', weight = 700) {
  g.fillStyle = color; g.font = `${weight} ${size}px "Avenir Next","Segoe UI",system-ui,sans-serif`;
  g.textAlign = align; g.textBaseline = 'middle'; g.fillText(str, x, y);
}
function glass(g, x, y, w, h, r = 14) {
  const grad = g.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, 'rgba(16,52,80,.92)'); grad.addColorStop(1, 'rgba(6,26,44,.94)');
  g.fillStyle = grad; roundRect(g, x, y, w, h, r); g.fill();
  g.strokeStyle = 'rgba(140,210,250,.35)'; g.lineWidth = 1.2; roundRect(g, x, y, w, h, r); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.07)'; roundRect(g, x + 2, y + 2, w - 4, h * 0.42, r); g.fill();
}

export function drawArena(g, time = 0) {
  const grad = g.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, '#071a30'); grad.addColorStop(0.5, '#04101f'); grad.addColorStop(1, '#020a15');
  g.fillStyle = grad; g.fillRect(0, 0, VIEW.w, VIEW.h);
  // Aurora ribbons drifting over the stands — the Frostline night sky.
  for (let band = 0; band < 3; band++) {
    g.beginPath();
    for (let x = 0; x <= VIEW.w; x += 32) {
      const y = 6 + band * 13 + Math.sin(x / 210 + time * 0.35 + band * 1.7) * 9;
      if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.strokeStyle = ['rgba(64,255,190,.34)', 'rgba(80,200,255,.26)', 'rgba(170,120,255,.20)'][band];
    g.lineWidth = 9 - band * 2; g.lineCap = 'round'; g.stroke();
  }
  // Crowd sparkle in the dark stands.
  for (let i = 0; i < pebbles.length; i += 3) {
    const [a, b] = pebbles[i];
    g.fillStyle = `hsla(${190 + a * 80},55%,${30 + b * 34}%,.55)`;
    g.fillRect(a * VIEW.w, 2 + b * 30, 3, 3);
    g.fillRect(a * VIEW.w, VIEW.h - 34 + b * 30, 3, 3);
  }
  // Warm lantern glow pooling at both ends of the sheet.
  for (const lx of [70, VIEW.w - 70]) {
    const glow = g.createRadialGradient(lx, 360, 10, lx, 360, 330);
    glow.addColorStop(0, 'rgba(255,176,84,.20)'); glow.addColorStop(1, 'rgba(255,176,84,0)');
    g.fillStyle = glow; g.fillRect(lx - 330, 30, 660, 660);
  }
  glass(g, 18, 40, VIEW.w - 36, 62);
  glass(g, 18, VIEW.h - 100, VIEW.w - 36, 58);
}

export function drawIce(g, time = 0) {
  const { iceLeft: L, iceRight: R, iceTop: T, iceBottom: B } = VIEW;
  const ice = g.createLinearGradient(L, T, R, B);
  ice.addColorStop(0, '#e8f4fb'); ice.addColorStop(0.42, '#cfe7f5');
  ice.addColorStop(0.72, '#dceef9'); ice.addColorStop(1, '#eef7fc');
  g.fillStyle = ice; roundRect(g, L, T, R - L, B - T, 16); g.fill();
  g.save(); roundRect(g, L, T, R - L, B - T, 16); g.clip();
  // Lane shading: alternating brushed lanes down the sheet.
  for (let i = 0; i < 6; i++) {
    if (i % 2) continue;
    g.fillStyle = 'rgba(110,165,205,.10)';
    g.fillRect(L, T + (i * (B - T)) / 6, R - L, (B - T) / 6);
  }
  // Pebble texture, denser near the house where stones finish.
  for (const [a, b, c] of pebbles) {
    g.fillStyle = c > 0.5 ? 'rgba(255,255,255,.55)' : 'rgba(125,170,200,.34)';
    g.fillRect(L + a * (R - L), T + b * (B - T), 2, 2);
  }
  // Diagonal sheen sweeping slowly, like arena lights on fresh ice.
  const sheen = g.createLinearGradient(L, T, R, B);
  const p = 0.38 + Math.sin(time * 0.25) * 0.05;
  sheen.addColorStop(Math.max(0, p - 0.18), 'rgba(255,255,255,0)');
  sheen.addColorStop(p, 'rgba(255,255,255,.24)');
  sheen.addColorStop(Math.min(1, p + 0.18), 'rgba(255,255,255,0)');
  g.fillStyle = sheen; g.fillRect(L, T, R - L, B - T);
  // Centre-ice wordmark and chevrons.
  g.save();
  g.translate((L + R) / 2 - 130, (T + B) / 2 + 132);
  g.font = '800 56px "Avenir Next","Segoe UI",system-ui,sans-serif';
  g.textAlign = 'center'; g.fillStyle = 'rgba(45,105,160,.14)';
  g.fillText('F R O S T L I N E', 0, 0);
  g.restore();
  g.fillStyle = 'rgba(45,105,160,.22)';
  for (const cx of [28, 36, 44]) {
    const [px, py] = worldToPx(cx, 0);
    g.beginPath(); g.moveTo(px, py - 17); g.lineTo(px + 19, py); g.lineTo(px, py + 17);
    g.lineTo(px + 8, py); g.closePath(); g.fill();
  }
  const [, cy] = worldToPx(0, 0);
  g.strokeStyle = 'rgba(45,105,160,.5)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(L, cy); g.lineTo(R, cy); g.stroke();
  for (const y of [-SHEET.halfWidth + 0.8, SHEET.halfWidth - 0.8]) {
    const [, py] = worldToPx(0, y);
    g.strokeStyle = 'rgba(45,105,160,.32)';
    g.beginPath(); g.moveTo(L, py); g.lineTo(R, py); g.stroke();
  }
  const vline = (x, color, w) => {
    const [px] = worldToPx(x, 0);
    g.fillStyle = color; g.fillRect(px - w / 2, T + 8, w, B - T - 16);
  };
  vline(SHEET.hogX, 'rgba(200,38,55,.8)', 7);
  vline(SHEET.houseX - SHEET.houseR - 6.6, 'rgba(200,38,55,.8)', 7);
  vline(SHEET.houseX, 'rgba(30,80,135,.45)', 2);
  vline(SHEET.backX, 'rgba(30,80,135,.55)', 3);
  drawSeam(g, time);
  drawHouse(g);
  const [hx, hy] = worldToPx(SHEET.hackX, 0);
  g.fillStyle = '#16283a'; roundRect(g, hx - 17, hy - 6, 28, 12, 5); g.fill();
  g.fillStyle = '#ffd94d'; g.fillRect(hx - 13, hy - 2, 20, 4);
  text(g, 'HACK', hx - 2, hy + 32, 13, 'rgba(35,75,110,.8)', 'center');
  text(g, 'HOG LINE', ...worldToPx(SHEET.hogX, -SHEET.halfWidth + 1.7), 13, 'rgba(155,35,52,.85)', 'center');
  // Vignette to seat the sheet in the arena.
  const vig = g.createRadialGradient(640, 361, 380, 640, 361, 780);
  vig.addColorStop(0, 'rgba(4,20,38,0)'); vig.addColorStop(1, 'rgba(4,20,38,.28)');
  g.fillStyle = vig; g.fillRect(L, T, R - L, B - T);
  g.restore();
  g.strokeStyle = 'rgba(150,215,250,.75)'; g.lineWidth = 2;
  roundRect(g, L, T, R - L, B - T, 16); g.stroke();
}

// The Frostline: a glowing frost seam wandering across the sheet.
// A stone crossing it gets a gentle sideways nudge (see physics.js).
function drawSeam(g, time) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const pts = [];
  for (let y = -SHEET.halfWidth; y <= SHEET.halfWidth; y += 0.8) {
    pts.push(worldToPx(SEAM.x + Math.sin(y * SEAM.wave) * SEAM.amp, y));
  }
  for (const [w, style] of [[13, 'rgba(90,220,255,.16)'], [6, 'rgba(110,230,255,.34)'], [2.4, 'rgba(235,252,255,.95)']]) {
    g.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? g.moveTo(px, py) : g.lineTo(px, py)));
    g.strokeStyle = style; g.lineWidth = w; g.stroke();
  }
  // Frost crystals sparkling along the seam.
  for (let i = 0; i < pts.length; i += 2) {
    const [px, py] = pts[i];
    const tw = 0.5 + 0.5 * Math.sin(time * 3 + i * 1.9);
    g.fillStyle = `rgba(255,255,255,${0.35 + tw * 0.55})`;
    const s = 2 + tw * 3;
    g.beginPath();
    g.moveTo(px, py - s); g.lineTo(px + s * 0.4, py); g.lineTo(px, py + s); g.lineTo(px - s * 0.4, py);
    g.closePath(); g.fill();
  }
  const [lx, ly] = worldToPx(SEAM.x, SHEET.halfWidth - 1.3);
  text(g, '✦ THE FROSTLINE ✦', lx, ly, 14, 'rgba(10,110,155,.9)', 'center', 800);
  g.restore();
}

function drawHouse(g) {
  const [cx, cy] = worldToPx(SHEET.houseX, 0);
  const u = pxPerUnit();
  // Soft shadow under the painted rings.
  g.beginPath(); g.ellipse(cx + 4, cy + 8, SHEET.houseR * u, SHEET.houseR * u * 0.96, 0, 0, Math.PI * 2);
  g.fillStyle = 'rgba(30,70,110,.18)'; g.fill();
  const rings = [
    [SHEET.houseR, '#1d5fa8', '#3f8fd2'], [SHEET.houseR * 0.68, '#eef5fa', '#ffffff'],
    [SHEET.houseR * 0.42, '#b91f2e', '#e04452'], [SHEET.houseR * 0.17, '#eef5fa', '#ffffff'],
  ];
  for (const [r, dark, light] of rings) {
    const grad = g.createRadialGradient(cx - r * u * 0.35, cy - r * u * 0.4, r * u * 0.1, cx, cy, r * u);
    grad.addColorStop(0, light); grad.addColorStop(1, dark);
    g.beginPath(); g.arc(cx, cy, r * u, 0, Math.PI * 2);
    g.fillStyle = grad; g.fill();
    g.strokeStyle = 'rgba(20,50,85,.4)'; g.lineWidth = 1.6; g.stroke();
  }
  g.beginPath(); g.arc(cx, cy, 6, 0, Math.PI * 2); g.fillStyle = '#123a63'; g.fill();
  g.beginPath(); g.arc(cx - 2, cy - 2, 2, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,.8)'; g.fill();
  text(g, 'THE HOUSE', cx, cy + SHEET.houseR * u + 25, 14, 'rgba(35,75,110,.85)', 'center', 800);
}

// Brushed-ice trail: a pale swept lane with broom strokes across it.
export function drawBrushTrail(g, stone, sweeping, time) {
  if (stone.trail.length < 3) return;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const trace = () => {
    g.beginPath();
    stone.trail.forEach(([x, y], i) => {
      const [px, py] = worldToPx(x, y);
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    });
  };
  trace(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 30; g.stroke();
  trace(); g.strokeStyle = 'rgba(185,225,250,.75)'; g.lineWidth = 17; g.stroke();
  trace(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 5; g.stroke();
  g.strokeStyle = 'rgba(105,165,205,.55)'; g.lineWidth = 2;
  for (let i = 2; i < stone.trail.length; i += 3) {
    const [px, py] = worldToPx(...stone.trail[i]);
    const sway = Math.sin(time * 18 + i) * 7;
    g.beginPath(); g.moveTo(px - 12, py - 10 + sway * 0.3); g.lineTo(px + 12, py + 10 - sway * 0.3); g.stroke();
  }
  g.restore();
  if (sweeping && stone.moving) drawBrooms(g, stone, time);
}
function drawBrooms(g, stone, time) {
  for (const side of [-1, 1]) {
    const bx = stone.x + 1.8, by = stone.y + side * 1.6;
    const [px, py] = worldToPx(bx, by);
    const sway = Math.sin(time * 24 + side * 2) * 10;
    g.save(); g.translate(px, py + sway * 0.4); g.rotate(side * 0.5 + sway * 0.014);
    g.beginPath(); g.ellipse(2, 14, 20, 6, 0, 0, Math.PI * 2);
    g.fillStyle = 'rgba(25,55,80,.25)'; g.fill();
    g.strokeStyle = '#6e421c'; g.lineWidth = 5.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(32, side * -36); g.stroke();
    g.strokeStyle = 'rgba(255,220,170,.7)'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(1, -2); g.lineTo(32, side * -37); g.stroke();
    const head = g.createLinearGradient(-18, 0, 18, 0);
    head.addColorStop(0, TEAMS[stone.team].dark); head.addColorStop(0.5, TEAMS[stone.team].handle);
    head.addColorStop(1, TEAMS[stone.team].dark);
    g.fillStyle = head; roundRect(g, -18, -9, 36, 17, 6); g.fill();
    g.fillStyle = 'rgba(255,255,255,.9)';
    for (let i = -15; i <= 15; i += 4) g.fillRect(i, 7, 2.6, 9);
    g.restore();
  }
}

export function drawStone(g, stone, highlight = false, time = 0) {
  const [px, py] = worldToPx(stone.x, stone.y);
  const r = SHEET.stoneR * pxPerUnit() * 1.16;
  const team = TEAMS[stone.team];
  g.save();
  if (highlight) {
    const pulse = 1 + Math.sin(time * 5) * 0.08;
    g.beginPath(); g.arc(px, py, (r + 8) * pulse, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255,217,77,.95)'; g.lineWidth = 3.2; g.setLineDash([8, 6]); g.stroke(); g.setLineDash([]);
    text(g, 'SHOT ROCK', px, py - r - 18, 12, '#8a6100', 'center', 800);
  }
  g.beginPath(); g.ellipse(px + 3.5, py + r * 0.58, r * 0.98, r * 0.42, 0, 0, Math.PI * 2);
  g.fillStyle = 'rgba(18,45,70,.34)'; g.fill();
  const body = g.createRadialGradient(px - r * 0.38, py - r * 0.44, r * 0.12, px, py, r);
  body.addColorStop(0, '#c3d2dd'); body.addColorStop(0.45, '#7d919f');
  body.addColorStop(0.8, '#475b69'); body.addColorStop(1, '#2b3b47');
  g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fillStyle = body; g.fill();
  g.strokeStyle = 'rgba(14,28,40,.7)'; g.lineWidth = 1.6; g.stroke();
  for (let i = 0; i < 18; i++) {
    const a = i * 2.399 + stone.team * 1.3, d = r * (0.22 + (i % 5) * 0.16);
    g.fillStyle = i % 2 ? 'rgba(255,255,255,.4)' : 'rgba(10,20,30,.4)';
    g.fillRect(px + Math.cos(a) * d, py + Math.sin(a) * d, 2.4, 2.4);
  }
  g.beginPath(); g.arc(px, py, r * 0.74, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(235,245,252,.55)'; g.lineWidth = 2.6; g.stroke();
  const cap = g.createRadialGradient(px - r * 0.2, py - r * 0.24, r * 0.08, px, py, r * 0.54);
  cap.addColorStop(0, '#ffffff'); cap.addColorStop(0.25, team.handle); cap.addColorStop(1, team.dark);
  g.beginPath(); g.arc(px, py, r * 0.54, 0, Math.PI * 2);
  g.fillStyle = cap; g.fill();
  g.strokeStyle = team.dark; g.lineWidth = 2; g.stroke();
  g.save(); g.translate(px, py); g.rotate(stone.angle);
  g.fillStyle = 'rgba(20,30,40,.28)';
  roundRect(g, -r * 0.44, -r * 0.1 + 2.5, r * 0.88, r * 0.24, r * 0.12); g.fill();
  const grip = g.createLinearGradient(0, -r * 0.13, 0, r * 0.13);
  grip.addColorStop(0, '#ffffff'); grip.addColorStop(1, '#c9d6df');
  g.fillStyle = grip;
  roundRect(g, -r * 0.44, -r * 0.13, r * 0.88, r * 0.26, r * 0.13); g.fill();
  g.restore();
  g.beginPath(); g.arc(px, py, r * 0.13, 0, Math.PI * 2); g.fillStyle = team.dark; g.fill();
  g.beginPath(); g.arc(px - r * 0.34, py - r * 0.42, r * 0.16, 0, Math.PI * 2);
  g.fillStyle = 'rgba(255,255,255,.5)'; g.fill();
  g.restore();
}

export function drawParticles(g, particles) {
  g.save();
  for (const p of particles) {
    const [px, py] = worldToPx(p.x, p.y);
    g.globalAlpha = Math.max(0, p.life / p.maxLife);
    g.fillStyle = p.color;
    g.beginPath(); g.arc(px, py, p.size, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

export function drawAimGuide(g, path, curlDir, time = 0) {
  if (!path.length) return;
  g.save();
  path.forEach(([x, y], i) => {
    if (i % 2) return;
    const [px, py] = worldToPx(x, y);
    const flow = 0.5 + 0.5 * Math.sin(time * 7 - i * 0.55);
    g.beginPath(); g.arc(px, py, 3 + flow * 1.8, 0, Math.PI * 2);
    g.fillStyle = `rgba(12,95,165,${0.3 + 0.55 * (i / path.length)})`; g.fill();
  });
  const [lx, ly] = worldToPx(...path[path.length - 1]);
  const r = SHEET.stoneR * pxPerUnit() * 1.16;
  g.beginPath(); g.arc(lx, ly, r, 0, Math.PI * 2);
  g.fillStyle = 'rgba(217,43,58,.22)'; g.fill();
  g.strokeStyle = '#b91f2e'; g.lineWidth = 2.6; g.setLineDash([6, 5]); g.stroke(); g.setLineDash([]);
  g.beginPath(); g.arc(lx, ly, 4, 0, Math.PI * 2); g.fillStyle = '#b91f2e'; g.fill();
  glass(g, lx - 52, ly - r - 40, 104, 26, 13);
  text(g, curlDir > 0 ? 'curl ↷  E' : 'Q  ↶ curl', lx, ly - r - 27, 14, '#bfe9ff', 'center', 800);
  g.restore();
}

// Skip's callout bubble: the rival (or you) announcing the shot.
export function drawCallout(g, str, team) {
  if (!str) return;
  g.save();
  const w = Math.max(220, str.length * 10.6 + 56);
  glass(g, 640 - w / 2, 116, w, 36, 18);
  g.fillStyle = TEAMS[team].handle;
  g.beginPath(); g.arc(640 - w / 2 + 22, 134, 8, 0, Math.PI * 2); g.fill();
  text(g, str, 640 + 14, 135, 15.5, '#eaf6ff', 'center', 800);
  g.restore();
}

export function drawTopBar(g, state) {
  text(g, 'FROSTLINE CURLING', 44, 66, 30, '#eaf6ff', 'left', 800);
  text(g, 'cross the frost seam · draw · guard · take-out', 46, 90, 14, '#9fc6e2', 'left', 600);
  const hammerTeam = TEAMS[state.hammer];
  text(g, `END ${Math.min(state.end, state.endsTotal)} / ${state.endsTotal}`, 640, 62, 27, '#ffffff', 'center', 800);
  text(g, `🔨 HAMMER: ${hammerTeam.name} (${hammerTeam.label})`, 640, 88, 15, '#ffd94d', 'center', 700);
  for (let t = 0; t < 2; t++) {
    const y = 58 + t * 28;
    text(g, TEAMS[t].name, 1006, y, 15, TEAMS[t].handle, 'right', 800);
    for (let i = 0; i < state.stonesPerEnd; i++) {
      const cx = 1030 + i * 31;
      g.beginPath(); g.ellipse(cx + 1, y + 4, 10, 4.5, 0, 0, Math.PI * 2);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fill();
      const grad = g.createRadialGradient(cx - 3, y - 4, 2, cx, y, 11);
      if (i < state.remaining[t]) { grad.addColorStop(0, '#ffffff'); grad.addColorStop(0.35, TEAMS[t].handle); grad.addColorStop(1, TEAMS[t].dark); }
      else { grad.addColorStop(0, 'rgba(255,255,255,.18)'); grad.addColorStop(1, 'rgba(255,255,255,.06)'); }
      g.beginPath(); g.arc(cx, y, 10.5, 0, Math.PI * 2);
      g.fillStyle = grad; g.fill();
      g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1; g.stroke();
    }
  }
}

export function drawScoreboard(g, state) {
  const y = VIEW.h - 72;
  text(g, 'SCORE', 44, y, 15, '#9fc6e2', 'left', 800);
  const colX = (i) => 248 + i * 90;
  for (let e = 0; e < state.endsTotal; e++) {
    if (e === state.end - 1) { g.fillStyle = 'rgba(255,217,77,.16)'; roundRect(g, colX(e) - 38, y - 30, 76, 62, 10); g.fill(); }
    text(g, `END ${e + 1}`, colX(e), y - 17, 13, e === state.end - 1 ? '#ffd94d' : '#9fc6e2', 'center', 800);
  }
  text(g, 'TOTAL', colX(state.endsTotal) + 8, y - 17, 13, '#ffd94d', 'center', 800);
  for (let t = 0; t < 2; t++) {
    const ry = y + 7 + t * 24;
    const chip = g.createLinearGradient(108, ry - 9, 126, ry + 9);
    chip.addColorStop(0, TEAMS[t].handle); chip.addColorStop(1, TEAMS[t].dark);
    g.fillStyle = chip; roundRect(g, 108, ry - 9, 18, 18, 5); g.fill();
    text(g, TEAMS[t].name + (state.hammer === t ? ' 🔨' : ''), 134, ry, 15, '#eaf6ff', 'left', 800);
    for (let e = 0; e < state.endsTotal; e++) {
      const v = state.endScores[e]?.[t];
      text(g, v === undefined ? '–' : String(v), colX(e), ry, 17, '#eaf6ff', 'center', 800);
    }
    text(g, String(state.totals[t]), colX(state.endsTotal) + 8, ry, 21, '#ffd94d', 'center', 800);
  }
  text(g, state.message, 1236, y - 5, 16.5, '#eaf6ff', 'right', 800);
  text(g, state.hint, 1236, y + 18, 13, '#9fc6e2', 'right', 600);
}

export function drawPowerMeter(g, power01, label, time = 0) {
  const x = 168, y = VIEW.iceBottom - 48, w = 420, h = 21;
  glass(g, x - 118, y - 16, w + 252, 52, 16);
  text(g, 'WEIGHT', x - 58, y + h / 2, 15, '#eaf6ff', 'center', 800);
  const grad = g.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#37b6ff'); grad.addColorStop(0.5, '#7ee787');
  grad.addColorStop(0.78, '#ffd94d'); grad.addColorStop(1, '#ff4d4d');
  g.fillStyle = 'rgba(255,255,255,.15)'; roundRect(g, x, y, w, h, 9); g.fill();
  g.save(); roundRect(g, x, y, w, h, 9); g.clip();
  g.fillStyle = grad; g.fillRect(x, y, w * power01, h);
  g.fillStyle = `rgba(255,255,255,${0.16 + 0.1 * Math.sin(time * 9)})`;
  g.fillRect(x, y, w * power01, h * 0.45);
  g.restore();
  for (const [f, name] of [[0.16, 'GUARD'], [0.42, 'DRAW'], [0.68, 'HIT'], [0.92, 'PEEL']]) {
    const mx = x + w * f;
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(mx, y - 4); g.lineTo(mx, y + h + 4); g.stroke();
    text(g, name, mx, y + h + 13, 10.5, '#9fc6e2', 'center', 700);
  }
  text(g, label.toUpperCase(), x + w + 68, y + h / 2, 17, '#ffd94d', 'center', 800);
}

// Sweep gauge while a stone slides: shows the brush actually working.
export function drawSweepMeter(g, sweeping, speed01) {
  const x = 468, y = VIEW.iceBottom - 48, w = 344, h = 21;
  glass(g, x - 16, y - 16, w + 32, 52, 16);
  text(g, sweeping ? '🧹 SWEEPING — straighter + longer' : 'hold mouse / SPACE to sweep', x + w / 2, y - 2, 14,
    sweeping ? '#7ee787' : '#9fc6e2', 'center', 800);
  g.fillStyle = 'rgba(255,255,255,.15)'; roundRect(g, x, y + 12, w, 9, 5); g.fill();
  g.fillStyle = sweeping ? '#7ee787' : '#37b6ff';
  roundRect(g, x, y + 12, w * Math.max(0.04, speed01), 9, 5); g.fill();
}

export function drawBanner(g, title, lines, accent = '#ffd94d') {
  g.fillStyle = 'rgba(3,14,26,.58)'; g.fillRect(0, VIEW.iceTop, VIEW.w, VIEW.iceBottom - VIEW.iceTop);
  const w = 680, h = 124 + lines.length * 34, x = 300, y = 361 - h / 2;
  glass(g, x, y, w, h, 22);
  g.strokeStyle = accent; g.lineWidth = 2.6; roundRect(g, x, y, w, h, 22); g.stroke();
  text(g, title, x + w / 2, y + 54, 43, '#ffffff', 'center', 800);
  lines.forEach((line, i) => text(g, line, x + w / 2, y + 106 + i * 34, 19, '#c7dfef', 'center', 600));
}
