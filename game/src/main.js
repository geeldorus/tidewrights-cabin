// Entry point: canvas, input, the tide clock, and a little synthesized sound.
import { newGame, act, tick } from './model.js';
import { drawRoom, HOTSPOTS, KEYS, W, H } from './scene.js';
import { drawHud, drawTitle, drawEnd } from './hud.js';
import { drawJournal } from './tideglass.js';
import { shotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const shot = params.get('shot');

let game = shot ? shotState(shot, seed) : newGame(seed);
let hover = '';
let journalOpen = params.get('journal') === '1';
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) tick(game, dt);
  ctx.clearRect(0, 0, W, H);
  drawRoom(ctx, game, now / 1000);
  drawHud(ctx, game, hover);
  if (game.phase === 'title') drawTitle(ctx, game);
  if (game.phase === 'escaped' || game.phase === 'flooded') drawEnd(ctx, game);
  if (journalOpen) drawJournal(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function toGame(ev) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - r.left) / r.width * W,
    y: (ev.clientY - r.top) / r.height * H,
  };
}

function hitAt(x, y) {
  for (const k of KEYS)
    if (x >= k.x && x <= k.x + k.w && y >= k.y && y <= k.y + k.h) return k;
  // smallest hotspot wins, so dials beat the safe and keys beat the door
  const hits = HOTSPOTS.filter((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h);
  hits.sort((a, b) => a.w * a.h - b.w * b.h);
  return hits[0] || null;
}

let audio = null;
function blip(freq, dur = 0.09, type = 'sine') {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), gain = audio.createGain();
    o.type = type; o.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(gain).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + dur);
  } catch { /* sound is a garnish, never a gate */ }
}

canvas.addEventListener('pointermove', (ev) => {
  const { x, y } = toGame(ev);
  const hit = game.phase === 'play' ? hitAt(x, y) : null;
  hover = hit ? (hit.label || `Key ${hit.label}`) : '';
  canvas.style.cursor = hit || game.phase !== 'play' ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (ev) => {
  const { x, y } = toGame(ev);
  if (journalOpen) { journalOpen = false; return; }
  if (game.phase === 'escaped' || game.phase === 'flooded') {
    game = newGame(seed + Math.floor(Math.random() * 1000));
    return;
  }
  const before = game.locksOpen.filter(Boolean).length;
  const hit = game.phase === 'play' ? hitAt(x, y) : null;
  if (game.phase === 'play' && !hit) return;
  act(game, hit ? hit.id : 'start');
  const after = game.locksOpen.filter(Boolean).length;
  if (after > before) { blip(523, .16, 'triangle'); setTimeout(() => blip(784, .22, 'triangle'), 110); }
  else if (game.phase === 'escaped') blip(1046, .4, 'triangle');
  else blip(hit && hit.id.startsWith('key') ? 880 : 440, .07);
  status.textContent = game.message;
});

window.addEventListener('keydown', (ev) => {
  if (ev.key === 'j' || ev.key === 'J') journalOpen = !journalOpen;
  else if (game.phase === 'title' && (ev.key === 'Enter' || ev.key === ' ')) act(game, 'start');
  else if (game.phase === 'play' && /^[0-9cC]$/.test(ev.key)) act(game, 'key' + ev.key.toUpperCase());
  status.textContent = game.message;
});
