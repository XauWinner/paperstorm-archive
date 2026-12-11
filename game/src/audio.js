// audio.js — procedural WebAudio: no sound files, created on first input.
let ctx = null;
export function unlockAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx?.state === 'suspended') ctx.resume();
}
const TONES = {
  hit: [180, 0.08, 'square'], heavy: [90, 0.18, 'sawtooth'], block: [320, 0.07, 'triangle'],
  draw: [520, 0.05, 'sine'], fold: [740, 0.12, 'sine'], ink: [440, 0.14, 'triangle'],
  hurt: [120, 0.15, 'sawtooth'], kill: [660, 0.25, 'square'], deny: [140, 0.09, 'square'],
  boss: [70, 0.5, 'sawtooth'], coin: [980, 0.12, 'sine'], win: [784, 0.4, 'triangle'],
};
export function playSound(name) {
  if (!ctx) return;
  const [freq, dur, type] = TONES[name] || TONES.hit;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq * 0.6), ctx.currentTime + dur);
  gain.gain.setValueAtTime(0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + dur);
}
