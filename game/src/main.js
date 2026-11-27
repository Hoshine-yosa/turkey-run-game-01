// Gobble Run entry point: the state machine (title → playing → escaped/caught),
// the animation loop, sound wiring, and the deterministic ?shot= scenes the
// screenshots are taken from. No game logic lives here — see world.js.
import { GROUND_Y, stageFor } from './config.js';
import { TurkeyWorld } from './world.js';
import { InputTracker } from './input.js';
import { SoundBank } from './audio.js';
import { drawGame } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new InputTracker(canvas);
const sounds = new SoundBank();
const world = new TurkeyWorld(20261127);
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let mode = 'title';
let best = 0;
try { best = Number(localStorage.getItem('gobble-run-best')) || 0; } catch { best = 0; }

function saveBest() { try { localStorage.setItem('gobble-run-best', String(best)); } catch { /* private mode */ } }

function startRun() {
  world.reset((Math.random() * 1e9) | 0);
  mode = 'playing';
  sounds.unlock();
}

function endRun(escaped) {
  mode = escaped ? 'escaped' : 'caught';
  best = Math.max(best, world.score);
  saveBest();
  if (escaped) sounds.fanfare(); else sounds.caughtSting();
}

function handleEvents() {
  for (const e of world.events) {
    if (e === 'jump') sounds.gobble();
    else if (e === 'corn') sounds.cluck();
    else if (e === 'hit') sounds.thud();
    else if (e === 'spotted') sounds.spotted();
    else if (e === 'escape') endRun(true);
    else if (e === 'gameover') endRun(false);
  }
  world.events.length = 0;
}

// Frozen, seeded scenes for screenshots: real renders of the game's own code.
function applyShot(name) {
  world.reset(7);
  if (name === 'start') {
    mode = 'title';
    // kept to the far edges so they never sit on the centred instructions
    world.obstacles.push({ kind: 'hay', x: 110, w: 74, h: 58 }, { kind: 'fence', x: 880, w: 26, h: 62 });
  } else if (name === 'play') {
    mode = 'playing';
    world.distance = 1150; world.stage = stageFor(1150); world.corn = 9; world.lives = 2;
    world.score = Math.floor(world.distance) * 10 + world.corn * 25;
    world.farmerGap = 88; world.time = 3.4;
    world.turkey.y = GROUND_Y - 95; world.turkey.grounded = false; world.turkey.phase = 2.1;
    world.obstacles.push(
      { kind: 'hay', x: 330, w: 74, h: 58 },
      { kind: 'fence', x: 560, w: 26, h: 62 },
      { kind: 'knife', x: 660, w: 20, h: 0, drop: 0.55, armed: false, falling: true },
      { kind: 'oven', x: 800, w: 88, h: 96 },
    );
    world.pickups.push({ kind: 'corn', x: 470, y: GROUND_Y - 118, taken: false });
    world.banner = 'SPOTTED! Run!'; world.bannerTime = 99;
  } else { // end: the escape, with the run's final tally
    mode = 'escaped';
    world.distance = 1500; world.corn = 12; world.hides = 3;
    world.score = Math.floor(world.distance) * 10 + world.corn * 25 + world.hides * 15;
    best = Math.max(best, world.score);
  }
  drawGame(ctx, world, mode, best);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (input.takePressed('KeyM')) sounds.muted = !sounds.muted;
  if (!shot) {
    if (mode === 'title' && input.startQueued()) startRun();
    else if (mode === 'playing') {
      if (input.takePressed('KeyP')) mode = 'paused';
      else { world.update(dt, input); handleEvents(); }
    } else if (mode === 'paused' && (input.takePressed('KeyP') || input.startQueued())) mode = 'playing';
    else if ((mode === 'escaped' || mode === 'caught') && (input.takePressed('KeyR') || input.startQueued())) startRun();
  }
  drawGame(ctx, world, mode, best);
  input.endFrame();
  requestAnimationFrame(frame);
}

if (shot) applyShot(shot);
requestAnimationFrame(frame);
