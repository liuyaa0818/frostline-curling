// Synthesised rink audio: stone rumble, granite clack, broom swish.
// No audio files, no network — WebAudio oscillators and filtered noise.
let ctx = null, rumbleGain = null, sweepGain = null;
export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const loop = (freq, type) => {
    const src = ctx.createBufferSource(); src.buffer = noise; src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = type; filter.frequency.value = freq;
    const gain = ctx.createGain(); gain.gain.value = 0;
    src.connect(filter).connect(gain).connect(ctx.destination); src.start();
    return gain;
  };
  rumbleGain = loop(220, 'lowpass');
  sweepGain = loop(2600, 'bandpass');
}
export function setRumble(level) {
  if (rumbleGain) rumbleGain.gain.setTargetAtTime(Math.min(0.16, level), ctx.currentTime, 0.08);
}
export function setSweep(on) {
  if (sweepGain) sweepGain.gain.setTargetAtTime(on ? 0.05 : 0, ctx.currentTime, 0.05);
}
export function clack(power) {
  if (!ctx) return;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1900 + Math.random() * 500, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(700, ctx.currentTime + 0.07);
  gain.gain.setValueAtTime(Math.min(0.35, 0.06 + power * 0.03), ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
  osc.connect(gain).connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + 0.13);
}
export function chime(win) {
  if (!ctx) return;
  [523, 659, 784].forEach((f, i) => {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    const t = ctx.currentTime + i * 0.13;
    osc.type = 'sine'; osc.frequency.value = win ? f : f / 1.5;
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.55);
  });
}
// Delivery whoosh as the stone leaves the hack.
export function whoosh() {
  if (!ctx) return;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(320, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 0.35);
  gain.gain.setValueAtTime(0.1, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
  osc.connect(gain).connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + 0.42);
}
// Glassy ping when a stone crosses the Frostline seam.
export function seamPing() {
  if (!ctx) return;
  [1568, 2093].forEach((f, i) => {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    const t = ctx.currentTime + i * 0.07;
    osc.type = 'sine'; osc.frequency.value = f;
    gain.gain.setValueAtTime(0.07, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.5);
  });
}
// Crowd swell when an end is scored.
export function cheer(big) {
  if (!ctx || !rumbleGain) return;
  const t = ctx.currentTime;
  rumbleGain.gain.cancelScheduledValues(t);
  rumbleGain.gain.setValueAtTime(big ? 0.2 : 0.11, t);
  rumbleGain.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
}
