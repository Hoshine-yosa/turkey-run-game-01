// The run itself: the turkey, the chasing farmer, hazards, corn and the three
// stages from farmyard to kitchen. Pure simulation — no drawing, no sound.
import { VIEW_W, GROUND_Y, GOAL_DISTANCE, START_LIVES, TUNING, STAGES, stageFor, mulberry32, clamp } from './config.js';

const TURKEY_W = 48;
const TURKEY_H = 54;

export class TurkeyWorld {
  constructor(seed) { this.reset(seed); }

  reset(seed) {
    this.rng = mulberry32(seed);
    this.seed = seed;
    this.distance = 0; this.score = 0; this.lives = START_LIVES;
    this.corn = 0; this.hides = 0; this.time = 0;
    this.turkey = { x: 200, y: GROUND_Y, vy: 0, grounded: true, phase: 0, hidden: 0, invincible: 0 };
    this.farmerGap = TUNING.farmerStartGap;
    this.obstacles = []; this.pickups = [];
    this.dashTime = 0; this.dashCooldown = 0;
    this.events = []; this.banner = ''; this.bannerTime = 0;
    this.stage = STAGES[0]; this.stageAnnounced = true;
    this.escaped = false; this.gameOver = false; this.warned = false;
    this.speed = TUNING.baseSpeed;
    this.spawnIn = 420; // px until the next hazard spawns
  }

  rngNext() { return this.rng(); }

  update(dt, input) {
    if (this.escaped || this.gameOver) return;
    this.time += dt;
    const t = this.turkey;
    // --- speed, dash and distance ---
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    if (input.dashQueued() && this.dashCooldown <= 0 && t.hidden <= 0) {
      this.dashTime = TUNING.dashSeconds; this.dashCooldown = TUNING.dashCooldown;
    }
    this.speed = Math.min(TUNING.maxSpeed, TUNING.baseSpeed + this.distance * TUNING.speedPerMetre);
    const speed = this.speed * (this.dashTime > 0 ? TUNING.dashMultiplier : 1);
    this.dashTime = Math.max(0, this.dashTime - dt);
    this.distance += (speed * dt) / 50;
    this.score = Math.floor(this.distance) * 10 + this.corn * 25 + this.hides * 15;
    // --- turkey physics ---
    t.invincible = Math.max(0, t.invincible - dt);
    t.hidden = Math.max(0, t.hidden - dt);
    if (input.jumpQueued() && t.grounded && t.hidden <= 0) { t.vy = TUNING.jumpVelocity; t.grounded = false; this.events.push('jump'); }
    if (!t.grounded) {
      t.vy += TUNING.gravity * dt; t.y += t.vy * dt;
      if (t.y >= GROUND_Y) { t.y = GROUND_Y; t.vy = 0; t.grounded = true; }
    }
    t.phase += dt * (speed / 28);
    // --- hiding in a haystack breaks the farmer's line of sight ---
    const hay = this.obstacles.find((o) => o.kind === 'hay' && Math.abs(o.x - t.x) < 46);
    if (input.hideHeld() && hay && t.grounded && t.hidden <= 0) {
      t.hidden = TUNING.hideSeconds; this.hides += 1;
      this.farmerGap = Math.min(420, this.farmerGap + TUNING.hideGapBonus);
      this.events.push('hide'); this.setBanner('HIDDEN! He lost your trail…');
    }
    // --- the farmer: creeps closer always, further on every stumble ---
    if (t.hidden <= 0) this.farmerGap -= TUNING.farmerCreep * dt;
    else this.farmerGap = Math.min(420, this.farmerGap + 12 * dt);
    this.farmerGap = clamp(this.farmerGap, 0, 460);
    if (this.farmerGap < 95 && !this.warned) { this.warned = true; this.events.push('spotted'); this.setBanner('SPOTTED! Run!'); }
    if (this.farmerGap > 160) this.warned = false;
    if (this.farmerGap <= TUNING.farmerCatchGap) return this.loseLife('caught');
    // --- spawn hazards and corn ahead ---
    this.spawnIn -= speed * dt;
    if (this.spawnIn <= 0) { this.spawnHazard(); this.spawnIn = this.pickGap(); }
    // --- move everything left, resolve the world ---
    for (const o of this.obstacles) o.x -= speed * dt;
    for (const p of this.pickups) p.x -= speed * dt;
    this.obstacles = this.obstacles.filter((o) => o.x > -140);
    this.pickups = this.pickups.filter((p) => p.x > -40 && !p.taken);
    this.updateKnives(dt);
    this.checkPickups();
    if (t.invincible <= 0 && t.hidden <= 0) this.checkHits();
    // --- stages and the escape ---
    const stage = stageFor(this.distance);
    if (stage !== this.stage) {
      this.stage = stage; this.setBanner(`Stage: ${stage.name}`);
      this.events.push('stage');
    }
    if (this.bannerTime > 0) this.bannerTime -= dt;
    if (this.distance >= GOAL_DISTANCE) { this.escaped = true; this.events.push('escape'); }
  }

  pickGap() {
    const hard = clamp(this.distance / GOAL_DISTANCE, 0, 1);
    return TUNING.spawnGapMin + this.rngNext() * (TUNING.spawnGapMax - TUNING.spawnGapMin) * (1 - hard * 0.45) + 120;
  }

  spawnHazard() {
    const kinds = this.stage.hazards;
    const kind = kinds[Math.floor(this.rngNext() * kinds.length)];
    const x = VIEW_W + 60 + this.rngNext() * 80;
    if (kind === 'fence') this.obstacles.push({ kind, x, w: 26, h: 56 });
    if (kind === 'hay') this.obstacles.push({ kind, x, w: 74, h: 52 });
    if (kind === 'oven') this.obstacles.push({ kind, x, w: 88, h: 90 });
    if (kind === 'knife') this.obstacles.push({ kind, x, w: 20, h: 0, drop: 0, armed: true, falling: false });
    if (this.rngNext() < 0.62) {
      const air = this.rngNext() < 0.4;
      this.pickups.push({ kind: 'corn', x: x + 90 + this.rngNext() * 120, y: air ? GROUND_Y - 118 : GROUND_Y - 34, taken: false });
    }
  }

  updateKnives(dt) {
    for (const o of this.obstacles) {
      if (o.kind !== 'knife') continue;
      if (o.armed && !o.falling && o.x - this.turkey.x < 240 && o.x > this.turkey.x) o.falling = true;
      if (o.falling) o.drop = Math.min(1, o.drop + dt * 3.2);
      else if (o.drop > 0) o.drop = Math.max(0, o.drop - dt * 0.7);
      if (o.drop >= 1 && o.x < this.turkey.x - 60) { o.armed = false; o.falling = false; }
    }
  }

  turkeyRect() {
    const t = this.turkey;
    return { x: t.x - TURKEY_W / 2 + 6, y: t.y - TURKEY_H + 4, w: TURKEY_W - 12, h: TURKEY_H - 4 };
  }

  checkPickups() {
    const r = this.turkeyRect();
    for (const p of this.pickups) {
      if (!p.taken && p.x > r.x - 18 && p.x < r.x + r.w + 18 && p.y > r.y - 18 && p.y < r.y + r.h + 18) {
        p.taken = true; this.corn += 1;
        this.farmerGap = Math.min(420, this.farmerGap + TUNING.cornGapBonus);
        this.events.push('corn');
      }
    }
  }

  checkHits() {
    const r = this.turkeyRect();
    for (const o of this.obstacles) {
      let hit = false;
      if (o.kind === 'knife') {
        const tipY = 70 + o.drop * (GROUND_Y - 70);
        hit = o.drop > 0.25 && r.x + r.w > o.x - 8 && r.x < o.x + 8 && r.y + r.h > tipY - 78 && r.y < tipY;
      } else {
        const top = GROUND_Y - o.h;
        hit = r.x + r.w > o.x - o.w / 2 + 6 && r.x < o.x + o.w / 2 - 6 && r.y + r.h > top + 8;
      }
      if (hit) { this.loseLife('hit'); return; }
    }
  }

  loseLife(how) {
    this.lives -= 1;
    this.turkey.invincible = 2;
    if (how === 'caught') this.farmerGap = TUNING.farmerStartGap;
    else this.farmerGap = Math.max(60, this.farmerGap - TUNING.hitGapPenalty);
    this.events.push(how === 'caught' ? 'caught' : 'hit');
    this.setBanner(how === 'caught' ? 'CAUGHT! He grabbed your tail!' : 'OUCH! That hurt!');
    if (this.lives <= 0) { this.gameOver = true; this.events.push('gameover'); }
  }

  setBanner(text) { this.banner = text; this.bannerTime = 2.2; }
}
