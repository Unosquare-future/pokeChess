import { BOARD_SIZE, COLORS, SQUARE_SIZE } from '../constants';
import type { Team } from '../types';
import { createParticles, drawParticles, updateParticles, type Particle } from './effects';

export interface SpecialEventState {
  type: 'CHECK' | 'CHECKMATE' | 'PROMOTION' | 'EN_PASSANT';
  elapsed: number;
  team: string;
  position?: [number, number];
  done: boolean;
}

interface InternalSpecialEventState extends SpecialEventState {
  particles?: Particle[];
}

const CHECK_DURATION = 2000;
const CHECKMATE_DURATION = 3000;
const PROMOTION_DURATION = 1200;
const EN_PASSANT_DURATION = 400;

function teamColor(team: string): string {
  const normalized = (team as Team) ?? 'ASH';
  return normalized === 'ROCKET' ? COLORS.rocketRed : COLORS.ashBlue;
}

function boardToCanvas(pos?: [number, number]): { x: number; y: number } {
  if (!pos) {
    return { x: BOARD_SIZE / 2, y: BOARD_SIZE / 2 };
  }
  const [rank, file] = pos;
  return {
    x: file * SQUARE_SIZE + SQUARE_SIZE / 2,
    y: rank * SQUARE_SIZE + SQUARE_SIZE / 2,
  };
}

function renderBanner(
  ctx: CanvasRenderingContext2D,
  text: string,
  progress: number,
  border: string,
  canvasSize: number,
): void {
  const bannerW = 420;
  const bannerH = 72;
  const x = (canvasSize - bannerW) / 2;

  let y = 24;
  if (progress < 0.2) {
    const t = progress / 0.2;
    y = -bannerH + (24 + bannerH) * t;
  } else if (progress > 0.8) {
    const t = (progress - 0.8) / 0.2;
    y = 24 - (bannerH + 24) * t;
  }

  ctx.fillStyle = COLORS.surfaceCharcoal;
  ctx.fillRect(Math.round(x), Math.round(y), bannerW, bannerH);

  ctx.fillStyle = border;
  ctx.fillRect(Math.round(x), Math.round(y), bannerW, 4);
  ctx.fillRect(Math.round(x), Math.round(y + bannerH - 4), bannerW, 4);
  ctx.fillRect(Math.round(x), Math.round(y), 4, bannerH);
  ctx.fillRect(Math.round(x + bannerW - 4), Math.round(y), 4, bannerH);

  ctx.fillStyle = COLORS.textWhite;
  ctx.font = 'bold 30px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, Math.round(canvasSize / 2), Math.round(y + bannerH / 2));
}

function getDuration(type: SpecialEventState['type']): number {
  if (type === 'CHECK') return CHECK_DURATION;
  if (type === 'CHECKMATE') return CHECKMATE_DURATION;
  if (type === 'PROMOTION') return PROMOTION_DURATION;
  return EN_PASSANT_DURATION;
}

export function createCheckEvent(team: string, kingPos: [number, number]): SpecialEventState {
  return {
    type: 'CHECK',
    elapsed: 0,
    team,
    position: kingPos,
    done: false,
  };
}

export function createCheckmateEvent(team: string, kingPos: [number, number]): SpecialEventState {
  return {
    type: 'CHECKMATE',
    elapsed: 0,
    team,
    position: kingPos,
    done: false,
  };
}

export function createPromotionEvent(team: string, pos: [number, number]): SpecialEventState {
  return {
    type: 'PROMOTION',
    elapsed: 0,
    team,
    position: pos,
    done: false,
  };
}

export function createEnPassantEvent(pos: [number, number]): SpecialEventState {
  return {
    type: 'EN_PASSANT',
    elapsed: 0,
    team: 'ASH',
    position: pos,
    done: false,
  };
}

export function updateSpecialEvent(state: SpecialEventState, dt: number): SpecialEventState {
  const nextElapsed = state.elapsed + Math.max(0, dt);
  const duration = getDuration(state.type);
  const done = nextElapsed >= duration;

  const nextState: InternalSpecialEventState = {
    ...(state as InternalSpecialEventState),
    elapsed: nextElapsed,
    done,
  };

  if (state.type === 'CHECKMATE') {
    const internalState = state as InternalSpecialEventState;
    const shouldSpawn = state.elapsed < 500 && nextElapsed >= 500;
    const center = boardToCanvas(state.position);
    const spawned = shouldSpawn
      ? createParticles('fragment', center.x, center.y, 16, '#b0b0d0')
      : [];
    nextState.particles = updateParticles([...(internalState.particles ?? []), ...spawned], dt);
  }

  if (state.type === 'PROMOTION') {
    const internalState = state as InternalSpecialEventState;
    const shouldSpawn = state.elapsed < 700 && nextElapsed >= 700;
    const center = boardToCanvas(state.position);
    const spawned = shouldSpawn
      ? createParticles('spark', center.x, center.y, 10, COLORS.damageYellow)
      : [];
    nextState.particles = updateParticles([...(internalState.particles ?? []), ...spawned], dt);
  }

  return nextState;
}

export function renderSpecialEvent(
  ctx: CanvasRenderingContext2D,
  state: SpecialEventState,
  canvasSize: number,
): void {
  if (state.done) {
    return;
  }

  const size = canvasSize || BOARD_SIZE;
  const duration = getDuration(state.type);
  const progress = Math.max(0, Math.min(1, state.elapsed / duration));
  const border = teamColor(state.team);
  const center = boardToCanvas(state.position);

  if (state.type === 'CHECK') {
    const flashPeriod = 200;
    const flashIndex = Math.floor(state.elapsed / flashPeriod);
    const inFlashes = state.elapsed < 600;
    const shouldFlash = inFlashes && flashIndex % 2 === 0;

    if (shouldFlash && state.position) {
      const [rank, file] = state.position;
      ctx.fillStyle = 'rgba(229, 57, 53, 0.5)';
      ctx.fillRect(file * SQUARE_SIZE, rank * SQUARE_SIZE, SQUARE_SIZE, SQUARE_SIZE);
    }

    renderBanner(ctx, 'CHECK!', progress, border, size);
    return;
  }

  if (state.type === 'CHECKMATE') {
    const maxRadius = Math.sqrt(size * size + size * size);
    const minRadius = 28;
    const radius = Math.max(minRadius, maxRadius * (1 - progress));

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(0, 0, size, size);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const internal = state as InternalSpecialEventState;
    if (internal.particles && internal.particles.length > 0) {
      drawParticles(ctx, internal.particles);
    }

    const stampT = Math.min(1, state.elapsed / 300);
    const stampScale = 8 - 7 * stampT;
    ctx.save();
    ctx.translate(size / 2, 140);
    ctx.scale(stampScale, stampScale);
    ctx.fillStyle = COLORS.surfaceCharcoal;
    ctx.fillRect(-90, -22, 180, 44);
    ctx.fillStyle = border;
    ctx.fillRect(-90, -22, 180, 4);
    ctx.fillRect(-90, 18, 180, 4);
    ctx.fillRect(-90, -22, 4, 44);
    ctx.fillRect(86, -22, 4, 44);
    ctx.fillStyle = COLORS.textWhite;
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CHECKMATE', 0, 0);
    ctx.restore();
    return;
  }

  if (state.type === 'PROMOTION') {
    if (state.position) {
      const [rank, file] = state.position;
      const x = file * SQUARE_SIZE;
      const y = rank * SQUARE_SIZE;

      const flashAlpha = Math.max(0, 1 - progress) * 0.75;
      ctx.fillStyle = `rgba(255,255,255,${flashAlpha.toFixed(3)})`;
      ctx.fillRect(x, y, SQUARE_SIZE, SQUARE_SIZE);

      const swapProgress = Math.max(0, Math.min(1, (state.elapsed - 250) / 450));
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - swapProgress);
      ctx.fillStyle = 'rgba(245,245,245,0.45)';
      ctx.fillRect(x + 20, y + 20, SQUARE_SIZE - 40, SQUARE_SIZE - 40);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = swapProgress;
      ctx.fillStyle = border;
      ctx.fillRect(x + 16, y + 16, SQUARE_SIZE - 32, SQUARE_SIZE - 32);
      ctx.restore();
    }

    const internal = state as InternalSpecialEventState;
    if (internal.particles && internal.particles.length > 0) {
      drawParticles(ctx, internal.particles);
    }
    return;
  }

  if (state.type === 'EN_PASSANT' && state.position) {
    const [rank, file] = state.position;
    const baseX = file * SQUARE_SIZE + 24;
    const baseY = rank * SQUARE_SIZE + 16;

    const jumpUpEnd = 120;
    const jumpDownEnd = 240;

    let yOffset = 0;
    if (state.elapsed <= jumpUpEnd) {
      yOffset = -(state.elapsed / jumpUpEnd) * 8;
    } else if (state.elapsed <= jumpDownEnd) {
      const t = (state.elapsed - jumpUpEnd) / (jumpDownEnd - jumpUpEnd);
      yOffset = -(1 - t) * 8;
    }

    const fadeStart = 220;
    const alpha = state.elapsed > fadeStart ? Math.max(0, 1 - (state.elapsed - fadeStart) / 180) : 1;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = COLORS.textWhite;
    ctx.fillRect(Math.round(baseX), Math.round(baseY + yOffset), 48, 64);
    ctx.fillStyle = COLORS.borderHard;
    ctx.fillRect(Math.round(baseX + 8), Math.round(baseY + yOffset + 8), 32, 48);
    ctx.restore();
  }
}
