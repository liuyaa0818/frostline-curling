// Frostline Curling — sheet geometry, teams and match shape.
// World units are metres-ish: x runs hack -> house, y across the sheet.
export const SHEET = {
  width: 78,          // playable length in world units
  halfWidth: 11,       // centre line to side board
  centreY: 0,
  hackX: 5,            // delivery point
  hogX: 20,            // near hog line
  houseX: 64,          // button (tee) x
  teeY: 0,
  houseR: 6.4,         // 12-foot ring radius
  backX: 71.5,         // back line
  stoneR: 0.92,
};
export const TEAMS = [
  { id: 'you', name: 'YOU', label: 'Crimson', handle: '#d92b3a', dark: '#8f1622', glow: 'rgba(217,43,58,.35)' },
  { id: 'ai', name: 'RIVAL', label: 'Amber', handle: '#f2a81d', dark: '#a86a08', glow: 'rgba(242,168,29,.35)' },
];
export const MATCH = { ends: 4, stonesPerEnd: 6 };
export const PHYSICS = {
  friction: 2.05,        // ice deceleration, world units / s^2
  sweepFriction: 0.84,   // friction multiplier while sweeping
  curl: 0.34,            // lateral curl strength at low speed
  sweepCurl: 0.38,       // curl multiplier while sweeping
  restitution: 0.94,     // stone-on-stone bounciness
  stopSpeed: 0.14,
  minPower: 11,        // delivery speed range
  maxPower: 24.5,
};
export const VIEW = { w: 1280, h: 720, iceTop: 112, iceBottom: 610, iceLeft: 34, iceRight: 1246 };
export function worldToPx(x, y) {
  const px = VIEW.iceLeft + (x / SHEET.width) * (VIEW.iceRight - VIEW.iceLeft);
  const py = (VIEW.iceTop + VIEW.iceBottom) / 2
    + (y / (SHEET.halfWidth * 2)) * (VIEW.iceBottom - VIEW.iceTop);
  return [px, py];
}
export function pxPerUnit() {
  return (VIEW.iceRight - VIEW.iceLeft) / SHEET.width;
}
