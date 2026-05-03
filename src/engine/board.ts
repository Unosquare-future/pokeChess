import type { Board, PieceType, Square, Team } from '../types';

const EMPTY_RANK: Square[] = Array.from({ length: 8 }, () => null);

function createPiece(type: PieceType, team: Team) {
  return { type, team, hasMoved: false };
}

export function createInitialBoard(): Board {
  const backRank: PieceType[] = [
    'ROOK',
    'KNIGHT',
    'BISHOP',
    'QUEEN',
    'KING',
    'BISHOP',
    'KNIGHT',
    'ROOK',
  ];

  return [
    backRank.map((type) => createPiece(type, 'ROCKET')),
    Array.from({ length: 8 }, () => createPiece('PAWN', 'ROCKET')),
    [...EMPTY_RANK],
    [...EMPTY_RANK],
    [...EMPTY_RANK],
    [...EMPTY_RANK],
    Array.from({ length: 8 }, () => createPiece('PAWN', 'ASH')),
    backRank.map((type) => createPiece(type, 'ASH')),
  ];
}

export function cloneBoard(board: Board): Board {
  return board.map((rank) =>
    rank.map((square) => (square ? { ...square } : null)),
  );
}

export function getPieceAt(board: Board, rank: number, file: number): Square {
  return board[rank]?.[file] ?? null;
}

export function setPieceAt(board: Board, rank: number, file: number, piece: Square): void {
  board[rank][file] = piece;
}
