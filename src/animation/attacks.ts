import { COLORS } from '../constants';
import type { Particle } from './effects';

export type AttackFunction = (
  ctx: CanvasRenderingContext2D,
  attackerX: number,
  attackerY: number,
  defenderX: number,
  defenderY: number,
  elapsed: number,
  scale: number,
) => { done: boolean; hitFrame: boolean; particles?: Particle[] };

const FRAME_12FPS = 1000 / 12;
const FRAME_60FPS = 1000 / 60;

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * clamp01(t);
const easeOutCubic = (t: number): number => 1 - Math.pow(1 - clamp01(t), 3);
const easeInCubic = (t: number): number => Math.pow(clamp01(t), 3);

const isHitFrame = (elapsed: number, hitAt: number): boolean => elapsed >= hitAt && elapsed < hitAt + FRAME_60FPS;

const attackFrame = (elapsed: number): number => Math.floor(elapsed / FRAME_12FPS);

const drawPixelLine = (
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  thickness: number,
  color: string,
): void => {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const steps = Math.max(Math.abs(dx), Math.abs(dy));

  if (steps <= 0) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x1), Math.round(y1), thickness, thickness);
    return;
  }

  ctx.fillStyle = color;
  const stepX = dx / steps;
  const stepY = dy / steps;

  for (let i = 0; i <= steps; i += 1) {
    const px = Math.round(x1 + stepX * i);
    const py = Math.round(y1 + stepY * i);
    ctx.fillRect(px, py, thickness, thickness);
  }
};

const createBurst = (x: number, y: number, color: string, count = 8): Particle[] => {
  const safeCount = Math.max(1, Math.min(32, count));
  const particles: Particle[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    const angle = (Math.PI * 2 * i) / safeCount;
    const speed = 0.06 + ((i % 3) * 0.02);
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.03,
      life: 260,
      maxLife: 260,
      color,
      size: 2 + (i % 2),
    });
  }

  return particles;
};

const pikachuThunderbolt: AttackFunction = (ctx, attackerX, attackerY, defenderX, defenderY, elapsed, scale) => {
  const duration = 1100;
  const hitAt = 600;
  const windupEnd = 200;
  const done = elapsed >= duration;
  const hitFrame = isHitFrame(elapsed, hitAt);

  const bodyShift = elapsed < windupEnd ? -12 * easeOutCubic(elapsed / windupEnd) : 0;
  const sx = attackerX + bodyShift;
  const sy = attackerY;
  const boltStartX = sx + scale * 2;
  const boltStartY = sy - scale * 12;

  if (elapsed >= 260 && elapsed <= 900) {
    const t = clamp01((elapsed - 260) / 420);
    const endX = lerp(boltStartX, defenderX, t);
    const endY = lerp(boltStartY, defenderY - scale * 10, t);
    const mid1X = lerp(boltStartX, endX, 0.34);
    const mid1Y = lerp(boltStartY, endY, 0.34) - scale * 2;
    const mid2X = lerp(boltStartX, endX, 0.68);
    const mid2Y = lerp(boltStartY, endY, 0.68) + scale * 2;

    drawPixelLine(ctx, boltStartX, boltStartY, mid1X, mid1Y, 4, '#ffe34d');
    drawPixelLine(ctx, mid1X, mid1Y, mid2X, mid2Y, 4, '#ffe34d');
    drawPixelLine(ctx, mid2X, mid2Y, endX, endY, 4, '#ffe34d');
  }

  if (hitFrame) {
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }

  return { done, hitFrame, particles: hitFrame ? createBurst(defenderX, defenderY - scale * 8, '#fff18a', 10) : undefined };
};

const charizardFlamethrower: AttackFunction = (ctx, attackerX, attackerY, defenderX, defenderY, elapsed, scale) => {
  const duration = 1400;
  const hitAt = 700;
  const done = elapsed >= duration;
  const hitFrame = isHitFrame(elapsed, hitAt);

  const windup = elapsed < 300 ? -10 * easeOutCubic(elapsed / 300) : 0;
  const mouthX = attackerX + scale * 3 + windup;
  const mouthY = attackerY - scale * 12;

  if (elapsed >= 300 && elapsed <= 1200) {
    const progress = clamp01((elapsed - 300) / 900);
    for (let i = 0; i < 8; i += 1) {
      const segT = i / 7;
      if (segT > progress) {
        break;
      }

      const x = lerp(mouthX, defenderX, segT);
      const y = lerp(mouthY, defenderY - scale * 10, segT) + Math.sin((elapsed / 80) + i) * 2;
      const width = 8 + i * 6;
      const height = 6 + i * 3;
      ctx.fillStyle = i % 2 === 0 ? '#ff7043' : '#ff3d00';
      ctx.fillRect(Math.round(x), Math.round(y), width, height);
    }

    ctx.fillStyle = 'rgba(255,140,0,0.2)';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }

  return { done, hitFrame, particles: hitFrame ? createBurst(defenderX, defenderY - scale * 8, '#ff8a50', 12) : undefined };
};

const squirtleHydroPump: AttackFunction = (ctx, attackerX, attackerY, defenderX, defenderY, elapsed, scale) => {
  const duration = 1000;
  const hitAt = 500;
  const done = elapsed >= duration;
  const hitFrame = isHitFrame(elapsed, hitAt);

  const mouthX = attackerX + scale * 3;
  const mouthY = attackerY - scale * 10;

  if (elapsed >= 150 && elapsed <= 820) {
    const progress = clamp01((elapsed - 150) / 460);
    const beamEndX = lerp(mouthX, defenderX, progress);
    const beamEndY = lerp(mouthY, defenderY - scale * 9, progress);
    const animFrame = attackFrame(elapsed) % 3;
    const beamHeight = 10 + animFrame * 2;
    const color = animFrame === 1 ? '#80deea' : '#26c6da';

    ctx.fillStyle = color;
    ctx.fillRect(Math.round(mouthX), Math.round(mouthY), Math.round(beamEndX - mouthX), beamHeight);
    ctx.fillRect(Math.round(mouthX), Math.round(mouthY + 4), Math.round(beamEndX - mouthX), beamHeight - 3);
    drawPixelLine(ctx, beamEndX, beamEndY, beamEndX + 10, beamEndY + 6, 3, '#b2ebf2');
  }

  return { done, hitFrame, particles: hitFrame ? createBurst(defenderX, defenderY - scale * 7, '#80deea', 14) : undefined };
};

const bulbasaurVineWhip: AttackFunction = (ctx, attackerX, attackerY, defenderX, defenderY, elapsed, scale) => {
  const duration = 1100;
  const hitAt = 600;
  const done = elapsed >= duration;
  const hitFrame = isHitFrame(elapsed, hitAt);

  if (elapsed >= 220 && elapsed <= 900) {
    const progress = clamp01((elapsed - 220) / 380);
    const segments = 5;

    for (let vine = 0; vine < 2; vine += 1) {
      const baseY = attackerY - scale * (8 + vine * 2);
      let prevX = attackerX + scale * 2;
      let prevY = baseY;

      for (let i = 1; i <= segments; i += 1) {
        const t = i / segments;
        if (t > progress) {
          break;
        }
        const x = lerp(attackerX + scale * 2, defenderX, t);
        const wave = Math.sin((elapsed / 90) + i * 1.2 + vine) * (scale * 0.8);
        const y = lerp(baseY, defenderY - scale * 8, t) + wave;
        drawPixelLine(ctx, prevX, prevY, x, y, 4, '#66bb6a');
        prevX = x;
        prevY = y;
      }
    }
  }

  return { done, hitFrame, particles: hitFrame ? createBurst(defenderX, defenderY - scale * 8, '#81c784', 10) : undefined };
};

const mistyWaterVortex: AttackFunction = (ctx, _attackerX, _attackerY, defenderX, defenderY, elapsed, scale) => {
  const duration = 1300;
  const hitAt = 900;
  const done = elapsed >= duration;
  const hitFrame = isHitFrame(elapsed, hitAt);

  if (elapsed >= 120 && elapsed <= 980) {
    const progress = clamp01((elapsed - 120) / 800);
    const orbitRadius = lerp(scale * 10, scale * 2, progress);
    const centerY = defenderY - scale * 10;

    for (let i = 0; i < 8; i += 1) {
      const angle = (Math.PI * 2 * i) / 8 + elapsed / 140;
      const x = defenderX + Math.cos(angle) * orbitRadius;
      const y = centerY + Math.sin(angle) * orbitRadius;
      ctx.fillStyle = i % 2 === 0 ? '#4dd0e1' : '#80deea';
      ctx.fillRect(Math.round(x), Math.round(y), 6, 6);
    }
  }

  return { done, hitFrame, particles: hitFrame ? createBurst(defenderX, defenderY - scale * 9, '#4dd0e1', 16) : undefined };
};

const ashIChooseYou: AttackFunction = (ctx, attackerX, attackerY, defenderX, defenderY, elapsed, scale) => {
  const duration = 1300;
  const hitAt = 700;
  const done = elapsed >= duration;
  const hitFrame = isHitFrame(elapsed, hitAt);

  const miniSize = Math.max(8, Math.round(scale * 2));
  let dashX = attackerX - scale * 2;
  const dashY = attackerY - scale * 10;

  if (elapsed < 700) {
    dashX = lerp(attackerX - scale * 2, defenderX - scale * 4, easeOutCubic(elapsed / 700));
  } else {
    dashX = lerp(defenderX - scale * 4, attackerX - scale * 2, easeInCubic((elapsed - 700) / 420));
  }

  ctx.fillStyle = '#f5f5f5';
  ctx.fillRect(Math.round(dashX), Math.round(dashY), miniSize, miniSize);

  if (hitFrame) {
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(Math.round(defenderX - scale * 3), Math.round(defenderY - scale * 12), scale * 6, scale * 6);
  }

  return { done, hitFrame, particles: hitFrame ? createBurst(defenderX, defenderY - scale * 10, '#ffffff', 8) : undefined };
};

const meowthFurySwipes: AttackFunction = (ctx, _attackerX, _attackerY, defenderX, defenderY, elapsed, scale) => {
  const duration = 900;
  const hitAt = 300;
  const done = elapsed >= duration;
  const hitFrame = isHitFrame(elapsed, hitAt);

  const slashTimes = [300, 460, 620];
  const slashColor = '#ffffff';

  slashTimes.forEach((time, idx) => {
    const local = elapsed - time;
    if (local < 0 || local > 180) {
      return;
    }

    const alpha = 1 - clamp01(local / 180);
    const startX = defenderX - scale * (5 - idx * 2);
    const startY = defenderY - scale * (10 - idx * 2);
    const endX = defenderX + scale * (2 + idx * 2);
    const endY = defenderY - scale * (4 + idx);
    ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
    drawPixelLine(ctx, startX, startY, endX, endY, 3, slashColor);
  });

  return { done, hitFrame, particles: hitFrame ? createBurst(defenderX, defenderY - scale * 8, '#ffffff', 9) : undefined };
};

const arbokPoisonSting: AttackFunction = (ctx, attackerX, attackerY, defenderX, defenderY, elapsed, scale) => {
  const duration = 1100;
  const hitAt = 500;
  const done = elapsed >= duration;
  const hitFrame = isHitFrame(elapsed, hitAt);
  const startX = attackerX + scale * 4;
  const startY = attackerY - scale * 12;

  for (let i = 0; i < 5; i += 1) {
    const spawn = 180 + i * 30;
    const life = elapsed - spawn;
    if (life < 0 || life > 500) {
      continue;
    }

    const t = clamp01(life / 320);
    const spreadY = (i - 2) * scale * 0.6;
    const x = lerp(startX, defenderX, t);
    const y = lerp(startY + spreadY, defenderY - scale * 8 + spreadY, t);
    ctx.fillStyle = '#8e24aa';
    ctx.beginPath();
    ctx.moveTo(x, y - 4);
    ctx.lineTo(x + 8, y);
    ctx.lineTo(x, y + 4);
    ctx.closePath();
    ctx.fill();
  }

  return { done, hitFrame, particles: hitFrame ? createBurst(defenderX, defenderY - scale * 9, '#ab47bc', 10) : undefined };
};

const weezingSludgeBomb: AttackFunction = (ctx, attackerX, attackerY, defenderX, defenderY, elapsed, scale) => {
  const duration = 1300;
  const hitAt = 800;
  const done = elapsed >= duration;
  const hitFrame = isHitFrame(elapsed, hitAt);

  const startX = attackerX + scale * 3;
  const startY = attackerY - scale * 11;

  if (elapsed < 820) {
    const t = clamp01(elapsed / 800);
    const x = lerp(startX, defenderX, t);
    const y = lerp(startY, defenderY - scale * 9, t) - Math.sin(Math.PI * t) * scale * 6;
    ctx.fillStyle = '#8bc34a';
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7b1fa2';
    ctx.beginPath();
    ctx.arc(x + 3, y - 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  if (elapsed >= 800 && elapsed <= 980) {
    const splatFrame = Math.floor((elapsed - 800) / 45);
    const radius = 10 + splatFrame * 6;
    ctx.fillStyle = 'rgba(124,179,66,0.7)';
    ctx.beginPath();
    ctx.arc(defenderX, defenderY - scale * 8, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  return { done, hitFrame, particles: hitFrame ? createBurst(defenderX, defenderY - scale * 8, '#9ccc65', 12) : undefined };
};

const wobbuffetCounter: AttackFunction = (ctx, attackerX, attackerY, defenderX, defenderY, elapsed, scale) => {
  const duration = 1500;
  const hitAt = 1000;
  const done = elapsed >= duration;
  const hitFrame = isHitFrame(elapsed, hitAt);

  const glowFrames = 7;
  const glowPhase = Math.min(glowFrames - 1, Math.floor(elapsed / 90));
  if (elapsed <= 650) {
    const alpha = (glowPhase + 1) / glowFrames;
    ctx.fillStyle = `rgba(255,255,255,${(alpha * 0.45).toFixed(3)})`;
    ctx.fillRect(Math.round(attackerX - scale * 4), Math.round(attackerY - scale * 16), scale * 8, scale * 14);
  }

  const headbuttStart = 760;
  const headbuttEnd = 1120;
  let headX = attackerX;
  if (elapsed >= headbuttStart && elapsed <= headbuttEnd) {
    const t = clamp01((elapsed - headbuttStart) / (headbuttEnd - headbuttStart));
    const mid = t < 0.5 ? easeOutCubic(t * 2) : easeInCubic((t - 0.5) * 2);
    headX = t < 0.5 ? lerp(attackerX, defenderX - scale * 3, mid) : lerp(defenderX - scale * 3, attackerX, mid);
  }

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(Math.round(headX), Math.round(attackerY - scale * 12), 8, 8);

  if (elapsed >= 860 && elapsed <= 1240) {
    const bannerAlpha = 1 - clamp01((elapsed - 860) / 380);
    ctx.fillStyle = `rgba(245,245,245,${bannerAlpha.toFixed(3)})`;
    ctx.fillRect(Math.round((ctx.canvas.width / 2) - 84), 72, 168, 28);
    ctx.fillStyle = COLORS.bgOnyx;
    ctx.fillRect(Math.round((ctx.canvas.width / 2) - 78), 78, 156, 16);
  }

  return { done, hitFrame, particles: hitFrame ? createBurst(defenderX, defenderY - scale * 9, '#ffffff', 10) : undefined };
};

const jessieHairFlip: AttackFunction = (ctx, attackerX, attackerY, defenderX, defenderY, elapsed, scale) => {
  const duration = 1100;
  const hitAt = 600;
  const done = elapsed >= duration;
  const hitFrame = isHitFrame(elapsed, hitAt);

  if (elapsed >= 200 && elapsed <= 860) {
    const progress = clamp01((elapsed - 200) / 500);
    const tipX = lerp(attackerX, defenderX, progress);
    const tipY = lerp(attackerY - scale * 12, defenderY - scale * 8, progress);

    for (let i = 0; i < 4; i += 1) {
      const alpha = 0.6 - i * 0.12;
      const trailX = tipX - i * 12;
      const trailY = tipY + i * 6;
      ctx.fillStyle = `rgba(233,30,99,${Math.max(0.1, alpha).toFixed(3)})`;
      drawPixelLine(ctx, attackerX + scale * 2, attackerY - scale * 13, trailX, trailY, 4, '#ec407a');
    }
  }

  return { done, hitFrame, particles: hitFrame ? createBurst(defenderX, defenderY - scale * 8, '#f06292', 10) : undefined };
};

const jamesRoseToss: AttackFunction = (ctx, attackerX, attackerY, defenderX, defenderY, elapsed, scale) => {
  const duration = 1200;
  const hitAt = 700;
  const done = elapsed >= duration;
  const hitFrame = isHitFrame(elapsed, hitAt);

  const startX = attackerX + scale * 2;
  const startY = attackerY - scale * 13;

  if (elapsed <= 720) {
    const t = clamp01(elapsed / 700);
    const x = lerp(startX, defenderX, t);
    const y = lerp(startY, defenderY - scale * 9, t) - Math.sin(Math.PI * t) * scale * 4;
    ctx.fillStyle = '#d32f2f';
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  if (elapsed >= 700 && elapsed <= 940) {
    const burstT = clamp01((elapsed - 700) / 240);
    for (let i = 0; i < 5; i += 1) {
      const angle = (Math.PI * 2 * i) / 5;
      const radius = burstT * 22;
      const x = defenderX + Math.cos(angle) * radius;
      const y = defenderY - scale * 8 + Math.sin(angle) * radius;
      ctx.fillStyle = i % 2 === 0 ? '#ef5350' : '#f8bbd0';
      ctx.fillRect(Math.round(x), Math.round(y), 5, 5);
    }
  }

  return { done, hitFrame, particles: hitFrame ? createBurst(defenderX, defenderY - scale * 8, '#ef5350', 9) : undefined };
};

export const ATTACK_MAP: Record<
  string,
  { name: string; fn: AttackFunction; cameraShake: { intensity: number; duration: number } }
> = {
  PIKACHU: { name: 'Thunderbolt', fn: pikachuThunderbolt, cameraShake: { intensity: 2, duration: 200 } },
  CHARIZARD: { name: 'Flamethrower', fn: charizardFlamethrower, cameraShake: { intensity: 8, duration: 400 } },
  SQUIRTLE: { name: 'Hydro Pump', fn: squirtleHydroPump, cameraShake: { intensity: 3, duration: 250 } },
  BULBASAUR: { name: 'Vine Whip', fn: bulbasaurVineWhip, cameraShake: { intensity: 3, duration: 250 } },
  MISTY: { name: 'Water Vortex', fn: mistyWaterVortex, cameraShake: { intensity: 3, duration: 250 } },
  ASH: { name: 'I Choose You', fn: ashIChooseYou, cameraShake: { intensity: 3, duration: 250 } },
  MEOWTH: { name: 'Fury Swipes', fn: meowthFurySwipes, cameraShake: { intensity: 2, duration: 200 } },
  ARBOK: { name: 'Poison Sting', fn: arbokPoisonSting, cameraShake: { intensity: 3, duration: 250 } },
  WEEZING: { name: 'Sludge Bomb', fn: weezingSludgeBomb, cameraShake: { intensity: 5, duration: 300 } },
  WOBBUFFET: { name: 'Counter', fn: wobbuffetCounter, cameraShake: { intensity: 5, duration: 300 } },
  JESSIE: { name: 'Hair Flip', fn: jessieHairFlip, cameraShake: { intensity: 3, duration: 250 } },
  JAMES: { name: 'Rose Toss', fn: jamesRoseToss, cameraShake: { intensity: 3, duration: 250 } },
};
