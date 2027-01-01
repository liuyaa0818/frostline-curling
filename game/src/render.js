// Rink rendering: pebbled ice seen from above, painted house, glossy
// granite stones, broom trails and a broadcast-style scoreboard.
import { SHEET, TEAMS, VIEW, worldToPx, pxPerUnit } from './config.js';

const pebbles = [];
{
  let seed = 1234567;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let i = 0; i < 2600; i++) pebbles.push([rand(), rand(), rand()]);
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

export function drawArena(g) {
  const grad = g.createLinearGradient(0, 0, 0, VIEW.h);
  grad.addColorStop(0, '#0d2c44'); grad.addColorStop(0.55, '#081c2e'); grad.addColorStop(1, '#051221');
  g.fillStyle = grad; g.fillRect(0, 0, VIEW.w, VIEW.h);
  // Crowd dots in the dark stands, top and bottom.
  for (let i = 0; i < pebbles.length; i += 3) {
    const [a, b] = pebbles[i];
    g.fillStyle = `hsla(${200 + a * 60},45%,${26 + b * 30}%,.5)`;
    g.fillRect(a * VIEW.w, 4 + b * 34, 3, 3);
    g.fillRect(a * VIEW.w, VIEW.h - 38 + b * 32, 3, 3);
  }
  // Advertising boards framing the sheet.
  g.fillStyle = '#0e3a5c'; g.fillRect(18, 44, VIEW.w - 36, 58);
  g.fillStyle = '#0a2c47'; g.fillRect(18, VIEW.h - 96, VIEW.w - 36, 54);
  g.strokeStyle = 'rgba(140,200,240,.35)'; g.lineWidth = 1;
  g.strokeRect(18.5, 44.5, VIEW.w - 37, 57); g.strokeRect(18.5, VIEW.h - 95.5, VIEW.w - 37, 53);
}

export function drawIce(g) {
  const { iceLeft: L, iceRight: R, iceTop: T, iceBottom: B } = VIEW;
  const ice = g.createLinearGradient(L, T, R, B);
  ice.addColorStop(0, '#dceef7'); ice.addColorStop(0.5, '#cfe6f3'); ice.addColorStop(1, '#e6f3fa');
  g.fillStyle = ice; roundRect(g, L, T, R - L, B - T, 14); g.fill();
  g.save(); roundRect(g, L, T, R - L, B - T, 14); g.clip();
  // Pebble texture and skate sheen.
  for (const [a, b, c] of pebbles) {
    g.fillStyle = c > 0.5 ? 'rgba(255,255,255,.5)' : 'rgba(140,180,205,.35)';
    g.fillRect(L + a * (R - L), T + b * (B - T), 2, 2);
  }
  const sheen = g.createLinearGradient(L, T, R, B);
  sheen.addColorStop(0.25, 'rgba(255,255,255,0)'); sheen.addColorStop(0.45, 'rgba(255,255,255,.20)');
  sheen.addColorStop(0.62, 'rgba(255,255,255,0)');
  g.fillStyle = sheen; g.fillRect(L, T, R - L, B - T);
  // Faint centre-ice wordmark and distance chevrons fill the sheet.
  g.save();
  g.translate((L + R) / 2 - 90, (T + B) / 2 + 118);
  g.font = '800 54px "Avenir Next","Segoe UI",system-ui,sans-serif';
  g.textAlign = 'center'; g.fillStyle = 'rgba(70,130,175,.13)';
  g.fillText('F R O S T L I N E', 0, 0);
  g.restore();
  g.fillStyle = 'rgba(70,130,175,.20)';
  for (const cx of [30, 38, 46]) {
    const [px, py] = worldToPx(cx, 0);
    g.beginPath(); g.moveTo(px, py - 16); g.lineTo(px + 18, py); g.lineTo(px, py + 16);
    g.lineTo(px + 7, py); g.closePath(); g.fill();
  }
  // Centre line and side lines.
  const [, cy] = worldToPx(0, 0);
  g.strokeStyle = 'rgba(70,130,175,.55)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(L, cy); g.lineTo(R, cy); g.stroke();
  for (const y of [-SHEET.halfWidth + 0.8, SHEET.halfWidth - 0.8]) {
    const [, py] = worldToPx(0, y);
    g.strokeStyle = 'rgba(70,130,175,.35)';
    g.beginPath(); g.moveTo(L, py); g.lineTo(R, py); g.stroke();
  }
  // Hog lines (red), tee and back lines.
  const vline = (x, color, w) => {
    const [px] = worldToPx(x, 0);
    g.fillStyle = color; g.fillRect(px - w / 2, T + 8, w, B - T - 16);
  };
  vline(SHEET.hogX, 'rgba(205,45,60,.75)', 7);
  vline(SHEET.houseX - SHEET.houseR - 6.6, 'rgba(205,45,60,.75)', 7);
  vline(SHEET.houseX, 'rgba(40,90,140,.5)', 2);
  vline(SHEET.backX, 'rgba(40,90,140,.6)', 3);
  drawHouse(g);
  // Hack at the delivery end.
  const [hx, hy] = worldToPx(SHEET.hackX, 0);
  g.fillStyle = '#20303e'; roundRect(g, hx - 16, hy - 5, 26, 10, 4); g.fill();
  g.fillStyle = '#f4f8fb'; g.fillRect(hx - 13, hy - 2, 20, 4);
  text(g, 'HACK', hx - 2, hy + 30, 13, 'rgba(40,80,115,.75)', 'center');
  text(g, 'HOG LINE', ...worldToPx(SHEET.hogX, -SHEET.halfWidth + 1.6), 13, 'rgba(160,40,55,.8)', 'center');
  g.restore();
  g.strokeStyle = 'rgba(120,180,220,.6)'; g.lineWidth = 2;
  roundRect(g, L, T, R - L, B - T, 14); g.stroke();
}

function drawHouse(g) {
  const [cx, cy] = worldToPx(SHEET.houseX, 0);
  const u = pxPerUnit();
  const rings = [
    [SHEET.houseR, '#2b6cb0'], [SHEET.houseR * 0.68, '#f7fafc'],
    [SHEET.houseR * 0.42, '#c53030'], [SHEET.houseR * 0.17, '#f7fafc'],
  ];
  for (const [r, color] of rings) {
    g.beginPath(); g.arc(cx, cy, r * u, 0, Math.PI * 2);
    g.fillStyle = color; g.fill();
    g.strokeStyle = 'rgba(30,60,90,.35)'; g.lineWidth = 1.5; g.stroke();
  }
  g.beginPath(); g.arc(cx, cy, 5, 0, Math.PI * 2); g.fillStyle = '#1a365d'; g.fill();
  text(g, 'THE HOUSE', cx, cy + SHEET.houseR * u + 24, 14, 'rgba(40,80,115,.8)', 'center');
}

// Brushed-ice trail: a pale swept lane with broom strokes across it.
export function drawBrushTrail(g, stone, sweeping, time) {
  if (stone.trail.length < 3) return;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath();
  stone.trail.forEach(([x, y], i) => {
    const [px, py] = worldToPx(x, y);
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  });
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 26; g.stroke();
  g.strokeStyle = 'rgba(190,220,240,.8)'; g.lineWidth = 15; g.stroke();
  // Cross strokes of the broom heads.
  g.strokeStyle = 'rgba(120,170,205,.55)'; g.lineWidth = 2;
  for (let i = 2; i < stone.trail.length; i += 3) {
    const [px, py] = worldToPx(...stone.trail[i]);
    const sway = Math.sin(time * 18 + i) * 7;
    g.beginPath(); g.moveTo(px - 11, py - 9 + sway * 0.3); g.lineTo(px + 11, py + 9 - sway * 0.3); g.stroke();
  }
  g.restore();
  if (sweeping && stone.moving) drawBrooms(g, stone, time);
}
function drawBrooms(g, stone, time) {
  const u = pxPerUnit();
  for (const side of [-1, 1]) {
    const bx = stone.x + 1.7, by = stone.y + side * 1.55;
    const [px, py] = worldToPx(bx, by);
    const sway = Math.sin(time * 22 + side * 2) * 9;
    g.save(); g.translate(px, py + sway * 0.35); g.rotate(side * 0.5 + sway * 0.012);
    g.strokeStyle = '#7a4a21'; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(30, side * -34); g.stroke();
    g.fillStyle = TEAMS[stone.team].handle;
    roundRect(g, -17, -8, 34, 16, 5); g.fill();
    g.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = -14; i <= 14; i += 4) g.fillRect(i, 7, 2.4, 8);
    g.restore();
    void u;
  }
}

export function drawStone(g, stone, highlight = false) {
  const [px, py] = worldToPx(stone.x, stone.y);
  const r = SHEET.stoneR * pxPerUnit();
  const team = TEAMS[stone.team];
  g.save();
  g.beginPath(); g.ellipse(px + 3, py + r * 0.55, r * 0.95, r * 0.42, 0, 0, Math.PI * 2);
  g.fillStyle = 'rgba(25,55,80,.30)'; g.fill();
  if (highlight) {
    g.beginPath(); g.arc(px, py, r + 7, 0, Math.PI * 2);
    g.strokeStyle = '#ffd94d'; g.lineWidth = 3; g.setLineDash([7, 6]); g.stroke(); g.setLineDash([]);
  }
  const body = g.createRadialGradient(px - r * 0.35, py - r * 0.4, r * 0.15, px, py, r);
  body.addColorStop(0, '#9fb2bf'); body.addColorStop(0.55, '#5d707e'); body.addColorStop(1, '#33424e');
  g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fillStyle = body; g.fill();
  g.strokeStyle = 'rgba(20,35,48,.65)'; g.lineWidth = 1.5; g.stroke();
  // Speckled granite.
  for (let i = 0; i < 14; i++) {
    const a = i * 2.399 + stone.team, d = r * (0.25 + (i % 5) * 0.15);
    g.fillStyle = i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(15,25,35,.35)';
    g.fillRect(px + Math.cos(a) * d, py + Math.sin(a) * d, 2.2, 2.2);
  }
  // Running band and coloured handle, rotating with the stone's curl.
  g.beginPath(); g.arc(px, py, r * 0.72, 0, Math.PI * 2);
  g.strokeStyle = 'rgba(230,240,248,.5)'; g.lineWidth = 2.5; g.stroke();
  g.beginPath(); g.arc(px, py, r * 0.52, 0, Math.PI * 2);
  g.fillStyle = team.handle; g.fill();
  g.strokeStyle = team.dark; g.lineWidth = 2; g.stroke();
  g.save(); g.translate(px, py); g.rotate(stone.angle);
  g.fillStyle = 'rgba(255,255,255,.92)';
  roundRect(g, -r * 0.42, -r * 0.13, r * 0.84, r * 0.26, r * 0.13); g.fill();
  g.restore();
  g.beginPath(); g.arc(px, py, r * 0.13, 0, Math.PI * 2); g.fillStyle = team.dark; g.fill();
  g.restore();
}

export function drawAimGuide(g, path, curlDir) {
  if (!path.length) return;
  g.save();
  path.forEach(([x, y], i) => {
    if (i % 2) return;
    const [px, py] = worldToPx(x, y);
    g.beginPath(); g.arc(px, py, 3.4, 0, Math.PI * 2);
    g.fillStyle = `rgba(20,90,150,${0.25 + 0.55 * (i / path.length)})`; g.fill();
  });
  const [lx, ly] = worldToPx(...path[path.length - 1]);
  g.beginPath(); g.arc(lx, ly, 13, 0, Math.PI * 2);
  g.strokeStyle = '#14639e'; g.lineWidth = 2.5; g.stroke();
  text(g, curlDir > 0 ? 'curl ↷' : '↶ curl', lx, ly - 26, 14, '#0f4d7a', 'center');
  g.restore();
}

// Top broadcast bar: title, end, hammer, stones left.
export function drawTopBar(g, state) {
  text(g, 'FROSTLINE CURLING', 44, 73, 30, '#eaf6ff', 'left', 800);
  text(g, 'draw · guard · take-out — sweep to bend the line', 46, 94, 14, '#9fc6e2', 'left', 600);
  const hammerTeam = TEAMS[state.hammer];
  text(g, `END ${Math.min(state.end, state.endsTotal)} / ${state.endsTotal}`, 640, 66, 26, '#ffffff', 'center', 800);
  text(g, `🔨 HAMMER: ${hammerTeam.name} (${hammerTeam.label})`, 640, 92, 15, '#ffd94d', 'center', 700);
  // Stones remaining as little handles.
  for (let t = 0; t < 2; t++) {
    const y = 60 + t * 28;
    text(g, TEAMS[t].name, 1010, y, 15, TEAMS[t].handle, 'right', 800);
    for (let i = 0; i < state.stonesPerEnd; i++) {
      g.beginPath(); g.arc(1032 + i * 30, y, 10, 0, Math.PI * 2);
      g.fillStyle = i < state.remaining[t] ? TEAMS[t].handle : 'rgba(255,255,255,.14)';
      g.fill(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1; g.stroke();
    }
  }
}

// Bottom scoreboard in the sport's own spirit: ends across, totals, hammer.
export function drawScoreboard(g, state) {
  const y = VIEW.h - 69;
  text(g, 'SCORE', 44, y, 15, '#9fc6e2', 'left', 800);
  const colX = (i) => 250 + i * 92;
  for (let e = 0; e < state.endsTotal; e++) text(g, `END ${e + 1}`, colX(e), y - 16, 13, '#9fc6e2', 'center');
  text(g, 'TOTAL', colX(state.endsTotal) + 10, y - 16, 13, '#ffd94d', 'center');
  for (let t = 0; t < 2; t++) {
    const ry = y + 8 + t * 24;
    g.fillStyle = TEAMS[t].handle; roundRect(g, 108, ry - 9, 18, 18, 4); g.fill();
    text(g, TEAMS[t].name + (state.hammer === t ? ' 🔨' : ''), 134, ry, 15, '#eaf6ff', 'left', 800);
    for (let e = 0; e < state.endsTotal; e++) {
      const v = state.endScores[e]?.[t];
      text(g, v === undefined ? '–' : String(v), colX(e), ry, 17, e === state.end - 1 ? '#ffffff' : '#c7dfef', 'center', 800);
    }
    text(g, String(state.totals[t]), colX(state.endsTotal) + 10, ry, 20, '#ffd94d', 'center', 800);
  }
  text(g, state.message, 1236, y - 4, 16, '#eaf6ff', 'right', 700);
  text(g, state.hint, 1236, y + 18, 13, '#9fc6e2', 'right', 600);
}

export function drawPowerMeter(g, power01, label) {
  // Horizontal weight bar along the bottom of the ice, clear of the hack.
  const x = 150, y = VIEW.iceBottom - 46, w = 430, h = 20;
  g.fillStyle = 'rgba(6,25,40,.78)'; roundRect(g, x - 104, y - 14, w + 240, 48, 14); g.fill();
  text(g, 'WEIGHT', x - 52, y + h / 2, 15, '#eaf6ff', 'center', 800);
  const grad = g.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#37b6ff'); grad.addColorStop(0.55, '#ffd94d'); grad.addColorStop(1, '#ff4d4d');
  g.fillStyle = 'rgba(255,255,255,.16)'; roundRect(g, x, y, w, h, 8); g.fill();
  g.fillStyle = grad; roundRect(g, x, y, w * power01, h, 8); g.fill();
  const drawX = x + w * 0.42; // draw-weight marker
  g.strokeStyle = '#ffffff'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(drawX, y - 5); g.lineTo(drawX, y + h + 5); g.stroke();
  text(g, label, x + w + 66, y + h / 2, 16, '#ffd94d', 'center', 800);
}

export function drawBanner(g, title, lines, accent = '#ffd94d') {
  g.fillStyle = 'rgba(4,18,30,.62)'; g.fillRect(0, VIEW.iceTop, VIEW.w, VIEW.iceBottom - VIEW.iceTop);
  const w = 640, h = 118 + lines.length * 34, x = 150, y = 330 - h / 2;
  g.fillStyle = 'rgba(8,34,54,.94)'; roundRect(g, x, y, w, h, 20); g.fill();
  g.strokeStyle = accent; g.lineWidth = 2.5; roundRect(g, x, y, w, h, 20); g.stroke();
  text(g, title, x + w / 2, y + 52, 42, '#ffffff', 'center', 800);
  lines.forEach((line, i) => text(g, line, x + w / 2, y + 102 + i * 34, 19, '#c7dfef', 'center', 600));
}
