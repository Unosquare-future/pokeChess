export function shakeCamera(
  _ctx: CanvasRenderingContext2D,
  intensity: number,
  elapsed: number,
  duration: number,
): { offsetX: number; offsetY: number } | null {
  if (duration <= 0 || elapsed >= duration) {
    return null;
  }

  const clampedIntensity = Math.max(0, intensity);
  const progress = Math.min(1, Math.max(0, elapsed / duration));
  const decay = 1 - progress;
  const radius = clampedIntensity * decay;

  const angle = Math.random() * Math.PI * 2;
  const dist = Math.random() * radius;

  return {
    offsetX: Math.cos(angle) * dist,
    offsetY: Math.sin(angle) * dist,
  };
}

export function screenFlash(
  ctx: CanvasRenderingContext2D,
  color: string,
  elapsed: number,
  totalFrames: number,
  frameRate: number,
): boolean {
  const safeFrames = Math.max(1, totalFrames);
  const safeRate = Math.max(1, frameRate);
  const duration = (safeFrames / safeRate) * 1000;

  if (elapsed < 0 || elapsed >= duration) {
    return false;
  }

  const progress = Math.min(1, Math.max(0, elapsed / duration));
  const alpha = 0.8 * (1 - progress);

  if (alpha <= 0) {
    return false;
  }

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.restore();

  return true;
}

export function chevronWipe(
  ctx: CanvasRenderingContext2D,
  direction: 'in' | 'out',
  teamColor: string,
  elapsed: number,
  duration: number,
  canvasSize: number,
): boolean {
  if (duration <= 0 || elapsed < 0 || elapsed >= duration) {
    return false;
  }

  const progress = Math.min(1, Math.max(0, elapsed / duration));
  const travel = canvasSize * 2;
  const start = direction === 'in' ? -canvasSize : canvasSize;
  const sweep = direction === 'in' ? start + travel * progress : start - travel * progress;

  const stripeCount = 8;
  const stripeHeight = Math.ceil(canvasSize / stripeCount);
  const skew = Math.round(canvasSize * 0.35);

  ctx.save();
  for (let i = 0; i < stripeCount; i += 1) {
    const y = i * stripeHeight;
    const chevronOffset = i * 24;
    const x = sweep + chevronOffset;

    ctx.fillStyle = i % 2 === 0 ? teamColor : '#000000';

    const topLeft = x - skew;
    const topRight = x + skew;
    const bottomRight = x + stripeHeight + skew;
    const bottomLeft = x + stripeHeight - skew;

    ctx.beginPath();
    ctx.moveTo(topLeft, y);
    ctx.lineTo(topRight, y);
    ctx.lineTo(bottomRight, y + stripeHeight);
    ctx.lineTo(bottomLeft, y + stripeHeight);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  return true;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

const MAX_PARTICLES = 32;
const GRAVITY = 0.0009;

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export function createParticles(
  type: 'dust' | 'spark' | 'splash' | 'fragment',
  x: number,
  y: number,
  count: number,
  color?: string,
): Particle[] {
  const total = Math.min(MAX_PARTICLES, Math.max(0, Math.floor(count)));
  const particles: Particle[] = [];

  for (let i = 0; i < total; i += 1) {
    if (type === 'dust') {
      particles.push({
        x,
        y,
        vx: rand(-0.12, 0.12),
        vy: rand(-0.4, -0.12),
        life: rand(220, 420),
        maxLife: rand(220, 420),
        color: color ?? '#9a8f85',
        size: rand(3, 6),
      });
      continue;
    }

    if (type === 'spark') {
      particles.push({
        x,
        y,
        vx: rand(-0.5, 0.5),
        vy: rand(-0.7, 0.3),
        life: rand(120, 260),
        maxLife: rand(120, 260),
        color: color ?? '#fdd835',
        size: rand(2, 4),
      });
      continue;
    }

    if (type === 'splash') {
      particles.push({
        x,
        y,
        vx: rand(-0.45, 0.45),
        vy: rand(-0.9, -0.15),
        life: rand(280, 520),
        maxLife: rand(280, 520),
        color: color ?? '#56d6ff',
        size: rand(2, 5),
      });
      continue;
    }

    particles.push({
      x,
      y,
      vx: rand(-0.35, 0.35),
      vy: rand(-0.65, -0.1),
      life: rand(260, 560),
      maxLife: rand(260, 560),
      color: color ?? '#b0b0d0',
      size: rand(2, 5),
    });
  }

  return particles;
}

export function updateParticles(particles: Particle[], dt: number): Particle[] {
  const delta = Math.max(0, dt);
  const living: Particle[] = [];

  for (const particle of particles) {
    const nextLife = particle.life - delta;
    if (nextLife <= 0) {
      continue;
    }

    const nextVy = particle.vy + GRAVITY * delta;
    living.push({
      ...particle,
      x: particle.x + particle.vx * delta,
      y: particle.y + nextVy * delta,
      vy: nextVy,
      life: nextLife,
    });
  }

  return living;
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  for (const particle of particles) {
    const alpha = Math.max(0, Math.min(1, particle.life / Math.max(1, particle.maxLife)));
    if (alpha <= 0) {
      continue;
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = particle.color;
    const size = Math.max(1, Math.round(particle.size));
    ctx.fillRect(Math.round(particle.x), Math.round(particle.y), size, size);
    ctx.restore();
  }
}
