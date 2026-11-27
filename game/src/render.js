// Every pixel the player sees: autumn scenery, the turkey, the farmer, the
// hazards, the HUD and the title / end screens. Canvas 2D only, no images.
import { VIEW_W, VIEW_H, GROUND_Y, GOAL_DISTANCE, TUNING } from './config.js';

function sky(ctx, stage) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, stage.sky[0]); g.addColorStop(1, stage.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(820, 84, 42, 0, 7); ctx.fill(); // low sun
  ctx.fillStyle = 'rgba(255,255,255,.75)';
  for (const [x, y, s] of [[140, 90, 1], [430, 60, 0.7], [660, 120, 0.85]]) {
    ctx.beginPath(); ctx.ellipse(x, y, 52 * s, 16 * s, 0, 0, 7); ctx.fill();
  }
}

function ground(ctx, stage, distance) {
  ctx.fillStyle = stage.ground; ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = stage.grass; ctx.fillRect(0, GROUND_Y, VIEW_W, 14);
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2;
  for (let i = 0; i < 24; i++) { // scrolling tufts + fence posts in the distance
    const x = ((i * 173 - distance * 55) % (VIEW_W + 80) + VIEW_W + 80) % (VIEW_W + 80) - 40;
    ctx.beginPath(); ctx.moveTo(x, GROUND_Y + 12); ctx.lineTo(x + 5, GROUND_Y + 2); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,.10)';
  for (let i = 0; i < 6; i++) {
    const x = ((i * 260 - distance * 30) % (VIEW_W + 120) + VIEW_W + 120) % (VIEW_W + 120) - 60;
    ctx.beginPath(); ctx.ellipse(x, GROUND_Y + 58, 90, 10, 0, 0, 7); ctx.fill();
  }
}

export function drawTurkey(ctx, x, y, phase, airborne, hidden) {
  if (hidden > 0) { // only tail feathers poke out of the haystack
    ctx.fillStyle = '#6b3f1d';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.ellipse(x + i * 12, y - 46, 7, 16, i * 0.35, 0, 7); ctx.fill();
    }
    return;
  }
  const legSwing = airborne ? 0.5 : Math.sin(phase) * 0.7;
  const bob = airborne ? 0 : Math.abs(Math.sin(phase)) * 3;
  ctx.save(); ctx.translate(x, y - bob);
  ctx.strokeStyle = '#e8862e'; ctx.lineWidth = 4; ctx.lineCap = 'round'; // legs
  ctx.beginPath(); ctx.moveTo(-8, -14); ctx.lineTo(-8 + legSwing * 10, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -14); ctx.lineTo(8 - legSwing * 10, 0); ctx.stroke();
  ctx.fillStyle = '#6b3f1d'; // tail fan
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.ellipse(-22 + i * 3, -34 + Math.abs(i) * 4, 8, 20, -0.5 + i * 0.35, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.ellipse(0, -28, 26, 20, 0, 0, 7); ctx.fill(); // body
  ctx.fillStyle = '#c98d4b'; ctx.beginPath(); ctx.ellipse(8, -22, 15, 11, 0, 0, 7); ctx.fill(); // belly
  ctx.fillStyle = '#7a4a22'; ctx.beginPath(); ctx.ellipse(-2, -30, 13, 8, -0.5 + Math.sin(phase * 2) * 0.08, 0, 7); ctx.fill(); // wing
  ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.arc(24, -52, 12, 0, 7); ctx.fill(); // head
  ctx.fillStyle = '#f59a1b'; ctx.beginPath(); ctx.moveTo(34, -54); ctx.lineTo(46, -50); ctx.lineTo(34, -47); ctx.fill(); // beak
  ctx.fillStyle = '#d23b2e'; ctx.beginPath(); ctx.ellipse(32, -44, 4, 7, 0.2, 0, 7); ctx.fill(); // wattle
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(27, -55, 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#1d130b'; ctx.beginPath(); ctx.arc(28, -55, 2, 0, 7); ctx.fill();
  ctx.restore();
}

function drawFarmer(ctx, x, y, phase) {
  ctx.save(); ctx.translate(x, y);
  const swing = Math.sin(phase) * 0.6;
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-6, -16); ctx.lineTo(-6 + swing * 10, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -16); ctx.lineTo(6 - swing * 10, 0); ctx.stroke();
  ctx.fillStyle = '#2b4a7a'; ctx.fillRect(-13, -44, 26, 30); // overalls
  ctx.fillStyle = '#c0392b'; ctx.fillRect(-13, -44, 26, 10); // shirt
  ctx.fillStyle = '#f0c8a0'; ctx.beginPath(); ctx.arc(0, -54, 11, 0, 7); ctx.fill(); // face
  ctx.fillStyle = '#e8c832'; ctx.beginPath(); ctx.ellipse(0, -60, 17, 5, 0, 0, 7); ctx.fill(); // straw hat
  ctx.fillStyle = '#e8c832'; ctx.fillRect(-11, -72, 22, 10);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(3, -56, 3, 0, 7); ctx.fill();
  ctx.fillStyle = '#1d130b'; ctx.beginPath(); ctx.arc(4, -56, 1.6, 0, 7); ctx.fill();
  ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 3; // pitchfork
  ctx.beginPath(); ctx.moveTo(16, -10); ctx.lineTo(24, -62); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(19, -62); ctx.lineTo(19, -72); ctx.moveTo(24, -62); ctx.lineTo(24, -72); ctx.moveTo(29, -62); ctx.lineTo(29, -72); ctx.stroke();
  ctx.fillStyle = '#d23b2e'; ctx.font = 'bold 26px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('!', 0, -84);
  ctx.restore();
}

function drawObstacle(ctx, o, time) {
  if (o.kind === 'fence') {
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(o.x - o.w / 2, GROUND_Y - o.h, 8, o.h);
    ctx.fillRect(o.x + o.w / 2 - 8, GROUND_Y - o.h, 8, o.h);
    ctx.fillRect(o.x - o.w / 2 - 4, GROUND_Y - o.h + 8, o.w + 8, 8);
    ctx.fillRect(o.x - o.w / 2 - 4, GROUND_Y - o.h + 30, o.w + 8, 8);
  } else if (o.kind === 'hay') {
    ctx.fillStyle = '#e8b93c'; ctx.beginPath(); ctx.ellipse(o.x, GROUND_Y, o.w / 2 + 8, o.h, 0, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#b98a1e'; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(o.x + i * 12, GROUND_Y - 6); ctx.lineTo(o.x + i * 14, GROUND_Y - o.h + 12); ctx.stroke();
    }
    ctx.fillStyle = '#5d3a12'; ctx.font = 'bold 11px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('HIDE ↓', o.x, GROUND_Y - o.h - 8);
  } else if (o.kind === 'oven') {
    ctx.fillStyle = '#3d3d3d'; ctx.fillRect(o.x - o.w / 2, GROUND_Y - o.h, o.w, o.h);
    ctx.fillStyle = '#ff7a1a'; ctx.fillRect(o.x - o.w / 2 + 10, GROUND_Y - 62, o.w - 20, 46);
    ctx.fillStyle = '#ffd23c';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.ellipse(o.x - 22 + i * 22, GROUND_Y - 26, 8, 14 + Math.sin(time * 8 + i * 2) * 4, 0, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#222'; ctx.fillRect(o.x - o.w / 2, GROUND_Y - o.h - 8, o.w, 8);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('OVEN!', o.x, GROUND_Y - o.h - 14);
  } else if (o.kind === 'knife') {
    const tipY = 70 + o.drop * (GROUND_Y - 70);
    ctx.strokeStyle = '#5d3a12'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(o.x, 0); ctx.lineTo(o.x, tipY - 78); ctx.stroke();
    ctx.fillStyle = '#d7dde3'; // blade
    ctx.beginPath(); ctx.moveTo(o.x - 9, tipY - 78); ctx.lineTo(o.x + 9, tipY - 78); ctx.lineTo(o.x, tipY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a97a3'; ctx.fillRect(o.x - 9, tipY - 78, 18, 8);
    ctx.fillStyle = '#d23b2e'; ctx.font = 'bold 12px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('KNIFE!', o.x, tipY + 22); // under the blade, clear of the HUD and banners
  }
}

function drawCorn(ctx, p, time) {
  const bob = Math.sin(time * 4 + p.x * 0.05) * 3;
  ctx.fillStyle = '#f2c230'; ctx.beginPath(); ctx.ellipse(p.x, p.y + bob, 10, 15, 0.25, 0, 7); ctx.fill();
  ctx.fillStyle = '#7fae4c'; ctx.beginPath(); ctx.ellipse(p.x - 8, p.y + bob + 8, 8, 5, -0.6, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.ellipse(p.x - 3, p.y + bob - 4, 3, 6, 0.25, 0, 7); ctx.fill();
}

function drawHUD(ctx, world) {
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(20,12,6,.55)'; ctx.fillRect(0, 0, VIEW_W, 46);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px "Trebuchet MS", sans-serif';
  ctx.fillText('♥'.repeat(world.lives) + '♡'.repeat(Math.max(0, 3 - world.lives)), 14, 31);
  ctx.textAlign = 'center';
  ctx.fillText(`${world.stage.name}  ·  ${Math.floor(world.distance)}m / ${GOAL_DISTANCE}m`, VIEW_W / 2, 31);
  ctx.textAlign = 'right';
  ctx.fillText(`SCORE ${world.score}   🌽 ${world.corn}`, VIEW_W - 14, 31);
  // farmer proximity meter: how close he is behind you
  const closeness = 1 - world.farmerGap / 460;
  ctx.fillStyle = 'rgba(20,12,6,.55)'; ctx.fillRect(14, VIEW_H - 34, 220, 20);
  ctx.fillStyle = closeness > 0.75 ? '#d23b2e' : '#e8b93c';
  ctx.fillRect(16, VIEW_H - 32, 216 * closeness, 16);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px "Trebuchet MS", sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('FARMER', 20, VIEW_H - 40);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(world.dashCooldown > 0 ? 'DASH…' : 'DASH READY (Shift)', VIEW_W - 170, VIEW_H - 18);
  if (world.bannerTime > 0) {
    ctx.textAlign = 'center'; ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
    ctx.fillStyle = 'rgba(20,12,6,.6)'; ctx.fillRect(VIEW_W / 2 - 260, 66, 520, 44);
    ctx.fillStyle = '#ffd23c'; ctx.fillText(world.banner, VIEW_W / 2, 98);
  }
}

function centerText(ctx, text, y, size, color, bold = true) {
  ctx.font = `${bold ? 'bold ' : ''}${size}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center'; ctx.fillStyle = color; ctx.fillText(text, VIEW_W / 2, y);
}

export function drawGame(ctx, world, mode, best) {
  sky(ctx, world.stage);
  ground(ctx, world.stage, world.distance);
  for (const p of world.pickups) drawCorn(ctx, p, world.time);
  for (const o of world.obstacles) drawObstacle(ctx, o, world.time);
  const farmerX = world.turkey.x - world.farmerGap;
  if (mode === 'playing' || mode === 'paused') {
    if (farmerX > -90) drawFarmer(ctx, farmerX, GROUND_Y, world.time * 9);
    drawTurkey(ctx, world.turkey.x, world.turkey.y, world.turkey.phase, !world.turkey.grounded, world.turkey.hidden);
    if (world.turkey.invincible > 0 && Math.floor(world.time * 10) % 2 === 0) {
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath(); ctx.arc(world.turkey.x, world.turkey.y - 28, 40, 0, 7); ctx.fill();
    }
    drawHUD(ctx, world);
  }
  if (mode === 'title') {
    ctx.fillStyle = 'rgba(20,12,6,.45)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    drawTurkey(ctx, 300, 330, 1.2, false, 0);
    drawFarmer(ctx, 640, 330, 1.2);
    centerText(ctx, 'GOBBLE RUN', 130, 72, '#ffd23c');
    centerText(ctx, 'The Great Thanksgiving Escape', 172, 26, '#fff');
    centerText(ctx, 'You are the turkey. Dinner is in one hour.', 220, 20, '#ffe9b0', false);
    centerText(ctx, 'Outrun the farmer, dodge the oven and the carving knife,', 380, 19, '#fff', false);
    centerText(ctx, 'hide in the hay, grab the corn — and reach the woods, 1500m away.', 406, 19, '#fff', false);
    centerText(ctx, 'CLICK  or press  ENTER  to start', 460, 24, '#ffd23c');
    centerText(ctx, `Best score: ${best}`, 500, 16, '#e8c98f', false);
  }
  if (mode === 'escaped' || mode === 'caught') {
    ctx.fillStyle = mode === 'escaped' ? 'rgba(30,80,20,.55)' : 'rgba(60,10,5,.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    if (mode === 'escaped') drawTurkey(ctx, 180, 430, 1.2, false, 0);
    else drawFarmer(ctx, 780, 430, 1.2);
    centerText(ctx, mode === 'escaped' ? 'ESCAPED!' : 'CAUGHT!', 150, 76, mode === 'escaped' ? '#7dff6a' : '#ff6a5e');
    centerText(ctx, mode === 'escaped'
      ? 'You made it to the woods — no Thanksgiving dinner for you!'
      : 'The farmer got you… but every great escape deserves a rematch.', 200, 20, '#fff', false);
    centerText(ctx, `Score ${world.score}   ·   Distance ${Math.floor(world.distance)}m   ·   Corn ${world.corn}   ·   Hides ${world.hides}`, 260, 22, '#ffd23c');
    centerText(ctx, `Best score: ${best}`, 300, 18, '#e8c98f', false);
    centerText(ctx, 'Press R  or  CLICK  to run again', 380, 24, '#fff');
  }
  if (mode === 'paused') {
    ctx.fillStyle = 'rgba(20,12,6,.55)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    centerText(ctx, 'PAUSED', 250, 56, '#ffd23c');
    centerText(ctx, 'Press P to keep running', 300, 20, '#fff', false);
  }
}
