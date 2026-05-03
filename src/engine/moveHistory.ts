import { cloneBoard, getPieceAt, setPieceAt } from './board';
import { isCheckmate, isInCheck } from './rules';
import type { Board, Move, PieceType, Team } from '../types';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;

function getOpponent(team: Team): Team {
  return team === 'ASH' ? 'ROCKET' : 'ASH';
}

function isOnBoard(rank: number, file: number): boolean {
  return rank >= 0 && rank < 8 && file >= 0 && file < 8;
}

function isSquareAttacked(board: Board, targetRank: number, targetFile: number, byTeam: Team): boolean {
  const pawnDirection = byTeam === 'ASH' ? -1 : 1;
  const pawnAttackRank = targetRank - pawnDirection;

  for (const fileOffset of [-1, 1]) {
    const rank = pawnAttackRank;
    const file = targetFile - fileOffset;
    if (!isOnBoard(rank, file)) {
      continue;
    }
    const piece = getPieceAt(board, rank, file);
    if (piece && piece.team === byTeam && piece.type === 'PAWN') {
      return true;
    }
  }

  const knightOffsets: Array<[number, number]> = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
  ];

  for (const [rankOffset, fileOffset] of knightOffsets) {
    const rank = targetRank + rankOffset;
    const file = targetFile + fileOffset;
    if (!isOnBoard(rank, file)) {
      continue;
    }
    const piece = getPieceAt(board, rank, file);
    if (piece && piece.team === byTeam && piece.type === 'KNIGHT') {
      return true;
    }
  }

  const lines: Array<{ delta: [number, number]; threats: PieceType[] }> = [
    { delta: [-1, 0], threats: ['ROOK', 'QUEEN'] },
    { delta: [1, 0], threats: ['ROOK', 'QUEEN'] },
    { delta: [0, -1], threats: ['ROOK', 'QUEEN'] },
    { delta: [0, 1], threats: ['ROOK', 'QUEEN'] },
    { delta: [-1, -1], threats: ['BISHOP', 'QUEEN'] },
    { delta: [-1, 1], threats: ['BISHOP', 'QUEEN'] },
    { delta: [1, -1], threats: ['BISHOP', 'QUEEN'] },
    { delta: [1, 1], threats: ['BISHOP', 'QUEEN'] },
  ];

  for (const { delta, threats } of lines) {
    let rank = targetRank + delta[0];
    let file = targetFile + delta[1];

    while (isOnBoard(rank, file)) {
      const piece = getPieceAt(board, rank, file);
      if (piece) {
        if (piece.team === byTeam && threats.includes(piece.type)) {
          return true;
        }
        break;
      }
      rank += delta[0];
      file += delta[1];
    }
  }

  for (let rankOffset = -1; rankOffset <= 1; rankOffset += 1) {
    for (let fileOffset = -1; fileOffset <= 1; fileOffset += 1) {
      if (rankOffset === 0 && fileOffset === 0) {
        continue;
      }
      const rank = targetRank + rankOffset;
      const file = targetFile + fileOffset;
      if (!isOnBoard(rank, file)) {
        continue;
      }
      const piece = getPieceAt(board, rank, file);
      if (piece && piece.team === byTeam && piece.type === 'KING') {
        return true;
      }
    }
  }

  return false;
}

function applyMove(board: Board, move: Move): Board {
  const next = cloneBoard(board);
  const piece = getPieceAt(next, move.from[0], move.from[1]);
  if (!piece) {
    return next;
  }

  setPieceAt(next, move.from[0], move.from[1], null);

  if (move.isEnPassant) {
    const captureRank = piece.team === 'ASH' ? move.to[0] + 1 : move.to[0] - 1;
    setPieceAt(next, captureRank, move.to[1], null);
  }

  if (move.isCastle) {
    const rank = move.from[0];
    if (move.to[1] === 6) {
      const rook = getPieceAt(next, rank, 7);
      if (rook) {
        setPieceAt(next, rank, 7, null);
        setPieceAt(next, rank, 5, { ...rook, hasMoved: true });
      }
    }
    if (move.to[1] === 2) {
      const rook = getPieceAt(next, rank, 0);
      if (rook) {
        setPieceAt(next, rank, 0, null);
        setPieceAt(next, rank, 3, { ...rook, hasMoved: true });
      }
    }
  }

  setPieceAt(next, move.to[0], move.to[1], {
    ...piece,
    type: move.promotion ?? piece.type,
    hasMoved: true,
  });

  return next;
}

function squareToAlgebraic(rank: number, file: number): string {
  return `${FILES[file]}${8 - rank}`;
}

function pieceLetter(type: PieceType): string {
  switch (type) {
    case 'KING':
      return 'K';
    case 'QUEEN':
      return 'Q';
    case 'ROOK':
      return 'R';
    case 'BISHOP':
      return 'B';
    case 'KNIGHT':
      return 'N';
    case 'PAWN':
      return '';
    default:
      return '';
  }
}

export function pushMove(history: Move[], move: Move): Move[] {
  return [...history, move];
}

export function popMove(history: Move[]): Move[] {
  return history.slice(0, Math.max(0, history.length - 1));
}

export function getLastMove(history: Move[]): Move | null {
  return history.length > 0 ? history[history.length - 1] : null;
}

export function canCastleKingside(board: Board, team: Team, _history: Move[]): boolean {
  const rank = team === 'ASH' ? 7 : 0;
  const king = getPieceAt(board, rank, 4);
  const rook = getPieceAt(board, rank, 7);

  if (!king || !rook) {
    return false;
  }
  if (king.team !== team || king.type !== 'KING' || king.hasMoved) {
    return false;
  }
  if (rook.team !== team || rook.type !== 'ROOK' || rook.hasMoved) {
    return false;
  }
  if (getPieceAt(board, rank, 5) || getPieceAt(board, rank, 6)) {
    return false;
  }
  if (isInCheck(board, team)) {
    return false;
  }

  const enemy = getOpponent(team);
  if (isSquareAttacked(board, rank, 5, enemy) || isSquareAttacked(board, rank, 6, enemy)) {
    return false;
  }

  return true;
}

export function canCastleQueenside(board: Board, team: Team, _history: Move[]): boolean {
  const rank = team === 'ASH' ? 7 : 0;
  const king = getPieceAt(board, rank, 4);
  const rook = getPieceAt(board, rank, 0);

  if (!king || !rook) {
    return false;
  }
  if (king.team !== team || king.type !== 'KING' || king.hasMoved) {
    return false;
  }
  if (rook.team !== team || rook.type !== 'ROOK' || rook.hasMoved) {
    return false;
  }
  if (getPieceAt(board, rank, 1) || getPieceAt(board, rank, 2) || getPieceAt(board, rank, 3)) {
    return false;
  }
  if (isInCheck(board, team)) {
    return false;
  }

  const enemy = getOpponent(team);
  if (isSquareAttacked(board, rank, 3, enemy) || isSquareAttacked(board, rank, 2, enemy)) {
    return false;
  }

  return true;
}

export function toAlgebraic(move: Move, board: Board): string {
  if (move.isCastle) {
    const castle = move.to[1] === 6 ? 'O-O' : 'O-O-O';
    const moved = applyMove(board, move);
    const enemy = getOpponent(move.piece.team);
    if (isCheckmate(moved, enemy, [])) {
      return `${castle}#`;
    }
    if (isInCheck(moved, enemy)) {
      return `${castle}+`;
    }
    return castle;
  }

  const destination = squareToAlgebraic(move.to[0], move.to[1]);
  const capture = Boolean(move.captured || move.isEnPassant);
  let notation = '';

  if (move.piece.type === 'PAWN') {
    notation = capture ? `${FILES[move.from[1]]}x${destination}` : destination;
  } else {
    notation = `${pieceLetter(move.piece.type)}${capture ? 'x' : ''}${destination}`;
  }

  if (move.promotion) {
    notation += `=${pieceLetter(move.promotion)}`;
  }

  const moved = applyMove(board, move);
  const enemy = getOpponent(move.piece.team);
  if (isCheckmate(moved, enemy, [])) {
    notation += '#';
  } else if (isInCheck(moved, enemy)) {
    notation += '+';
  }

  return notation;
}
