import { MOVE_DURATION, SQUARE_SIZE } from '../constants';
import type { Move, Piece } from '../types';

export interface MoveAnimation {
  piece: Piece;
  from: [number, number];
  to: [number, number];
  startTime: number;
  duration: number;
  type: 'slide' | 'hop' | 'castle';
}

export interface CastlePositions {
  king: { x: number; y: number; done: boolean };
  rook: { x: number; y: number; done: boolean };
}

export interface DustPuff {
  x: number;
  y: number;
}

function squareToPixel(square: [number, number]): { x: number; y: number } {
  return {
    x: square[1] * SQUARE_SIZE,
    y: square[0] * SQUARE_SIZE,
  };
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function getLerpPosition(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

export function createMoveAnimation(move: Move): MoveAnimation {
  const type: MoveAnimation['type'] = move.isCastle
    ? 'castle'
    : move.piece.type === 'KNIGHT'
      ? 'hop'
      : 'slide';

  return {
    piece: move.piece,
    from: move.from,
    to: move.to,
    startTime: 0,
    duration: MOVE_DURATION,
    type,
  };
}

export function getMovePosition(
  anim: MoveAnimation,
  currentTime: number
): { x: number; y: number; done: boolean } {
  const elapsed = Math.max(0, currentTime - anim.startTime);
  const rawProgress = Math.min(1, elapsed / anim.duration);

  const from = squareToPixel(anim.from);
  const to = squareToPixel(anim.to);

  if (anim.type === 'slide' || anim.type === 'castle') {
    const eased = easeOutBack(rawProgress);
    return {
      x: getLerpPosition(from.x, to.x, eased),
      y: getLerpPosition(from.y, to.y, eased),
      done: rawProgress >= 1,
    };
  }

  const x = getLerpPosition(from.x, to.x, rawProgress);
  const yBase = getLerpPosition(from.y, to.y, rawProgress);
  const arc = 60 * 4 * rawProgress * (1 - rawProgress);

  return {
    x,
    y: yBase - arc,
    done: rawProgress >= 1,
  };
}

export function getCastlingPositions(anim: MoveAnimation, currentTime: number): CastlePositions {
  const king = getMovePosition(anim, currentTime);

  const kingside = anim.to[1] > anim.from[1];
  const rookFrom: [number, number] = [anim.from[0], kingside ? 7 : 0];
  const rookTo: [number, number] = [anim.from[0], kingside ? 5 : 3];

  const rookAnim: MoveAnimation = {
    ...anim,
    from: rookFrom,
    to: rookTo,
    type: 'slide',
    duration: Math.max(1, anim.duration - 50),
  };

  const rook = getMovePosition(rookAnim, currentTime);
  return { king, rook };
}

export function getPawnDustPuff(anim: MoveAnimation, currentTime: number): DustPuff | null {
  if (anim.piece.type !== 'PAWN') {
    return null;
  }

  const elapsed = Math.max(0, currentTime - anim.startTime);
  const progress = Math.min(1, elapsed / anim.duration);

  if (progress < 0.15 || progress > 0.45) {
    return null;
  }

  const from = squareToPixel(anim.from);
  const to = squareToPixel(anim.to);
  return {
    x: getLerpPosition(from.x, to.x, progress) + SQUARE_SIZE / 2,
    y: getLerpPosition(from.y, to.y, progress) + SQUARE_SIZE - 8,
  };
}
