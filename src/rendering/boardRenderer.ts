import { COLORS, SQUARE_SIZE } from '../constants';
import { getPieceAt } from '../engine/board';
import { PIECE_TO_CHARACTER, type Board, type Move, type Piece, type Team } from '../types';
import { getSpriteFrame } from './spriteCache';

interface MovingPiece {
  piece: Piece;
  fromX: number;
  fromY: number;
  currentX: number;
  currentY: number;
}

interface BoardRenderOptions {
  selectedSquare?: [number, number] | null;
  legalMoves?: Move[];
  activeTeam?: Team;
  animationFrames?: Map<string, number>;
  invalidSquare?: [number, number] | null;
  movingPiece?: MovingPiece | null;
}

function isCaptureMove(board: Board, move: Move): boolean {
  if (move.captured) return true;
  if (move.isEnPassant) return true;
  const pieceAtTarget = getPieceAt(board, move.to[0], move.to[1]);
  return pieceAtTarget !== null;
}

function drawInvalidX(ctx: CanvasRenderingContext2D, rank: number, file: number): void {
  const x = file * SQUARE_SIZE;
  const y = rank * SQUARE_SIZE;
  const padding = 16;

  ctx.save();
  ctx.strokeStyle = COLORS.rocketRed;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + padding, y + padding);
  ctx.lineTo(x + SQUARE_SIZE - padding, y + SQUARE_SIZE - padding);
  ctx.moveTo(x + SQUARE_SIZE - padding, y + padding);
  ctx.lineTo(x + padding, y + SQUARE_SIZE - padding);
  ctx.stroke();
  ctx.restore();
}

export function drawBoard(ctx: CanvasRenderingContext2D, board: Board, options: BoardRenderOptions): void {
  const { selectedSquare, legalMoves = [], activeTeam, animationFrames, invalidSquare, movingPiece } = options;

  for (let rank = 0; rank < 8; rank += 1) {
    for (let file = 0; file < 8; file += 1) {
      const lightSquare = (rank + file) % 2 === 0;
      ctx.fillStyle = lightSquare ? COLORS.boardLight : COLORS.boardDark;
      ctx.fillRect(file * SQUARE_SIZE, rank * SQUARE_SIZE, SQUARE_SIZE, SQUARE_SIZE);
    }
  }

  if (selectedSquare) {
    const [rank, file] = selectedSquare;
    ctx.save();
    ctx.strokeStyle = activeTeam === 'ROCKET' ? COLORS.rocketRed : COLORS.ashBlue;
    ctx.lineWidth = 4;
    ctx.strokeRect(file * SQUARE_SIZE + 2, rank * SQUARE_SIZE + 2, SQUARE_SIZE - 4, SQUARE_SIZE - 4);
    ctx.restore();
  }

  for (const move of legalMoves) {
    const [rank, file] = move.to;
    const centerX = file * SQUARE_SIZE + SQUARE_SIZE / 2;
    const centerY = rank * SQUARE_SIZE + SQUARE_SIZE / 2;

    if (isCaptureMove(board, move)) {
      ctx.save();
      ctx.strokeStyle = COLORS.rocketRed;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(centerX, centerY, SQUARE_SIZE / 2 - 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      continue;
    }

    ctx.save();
    ctx.fillStyle = COLORS.voltGreenDim;
    ctx.beginPath();
    ctx.arc(centerX, centerY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const movingOrigin = movingPiece
    ? `${Math.round(movingPiece.fromY / SQUARE_SIZE)},${Math.round(movingPiece.fromX / SQUARE_SIZE)}`
    : null;

  for (let rank = 0; rank < 8; rank += 1) {
    for (let file = 0; file < 8; file += 1) {
      const key = `${rank},${file}`;
      if (movingOrigin === key) {
        continue;
      }

      const piece = getPieceAt(board, rank, file);
      if (!piece) continue;

      const character = PIECE_TO_CHARACTER[piece.team][piece.type];
      const idleFrame = animationFrames?.get(key) ?? 0;
      const sprite = getSpriteFrame(character, 'idle', idleFrame, 3, piece.team === 'ROCKET');
      ctx.drawImage(sprite, file * SQUARE_SIZE, rank * SQUARE_SIZE);
    }
  }

  if (movingPiece) {
    const character = PIECE_TO_CHARACTER[movingPiece.piece.team][movingPiece.piece.type];
    const sprite = getSpriteFrame(character, 'idle', 0, 3, movingPiece.piece.team === 'ROCKET');
    ctx.drawImage(sprite, movingPiece.currentX, movingPiece.currentY);
  }

  if (invalidSquare) {
    drawInvalidX(ctx, invalidSquare[0], invalidSquare[1]);
  }
}
