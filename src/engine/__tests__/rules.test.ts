import { describe, expect, test } from 'vitest';
import { cloneBoard, createInitialBoard, getPieceAt, setPieceAt } from '../board';
import { getLegalMoves, isCheckmate, isInCheck, isStalemate } from '../rules';
import type { Board, Move, Piece, PieceType, Team } from '../../types';

function emptyBoard(): Board {
  return Array.from({ length: 8 }, () => Array.from({ length: 8 }, () => null));
}

function piece(type: PieceType, team: Team, hasMoved = false): Piece {
  return { type, team, hasMoved };
}

function applyMove(board: Board, move: Move): Board {
  const next = cloneBoard(board);
  const moving = getPieceAt(next, move.from[0], move.from[1]);
  if (!moving) {
    throw new Error('Invalid move: missing moving piece');
  }

  setPieceAt(next, move.from[0], move.from[1], null);

  if (move.isEnPassant) {
    const captureRank = moving.team === 'ASH' ? move.to[0] + 1 : move.to[0] - 1;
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
    } else if (move.to[1] === 2) {
      const rook = getPieceAt(next, rank, 0);
      if (rook) {
        setPieceAt(next, rank, 0, null);
        setPieceAt(next, rank, 3, { ...rook, hasMoved: true });
      }
    }
  }

  setPieceAt(next, move.to[0], move.to[1], {
    ...moving,
    type: move.promotion ?? moving.type,
    hasMoved: true,
  });

  return next;
}

function legalMove(
  board: Board,
  from: [number, number],
  to: [number, number],
  history: Move[] = [],
): Move {
  const move = getLegalMoves(board, from, history).find(
    (candidate) => candidate.to[0] === to[0] && candidate.to[1] === to[1],
  );
  if (!move) {
    throw new Error(`Expected legal move from ${from} to ${to}`);
  }
  return move;
}

describe('rules engine', () => {
  test('opening position: Ash has 20 legal moves (16 pawn + 4 knight)', () => {
    const board = createInitialBoard();
    let total = 0;

    for (let rank = 0; rank < 8; rank += 1) {
      for (let file = 0; file < 8; file += 1) {
        const p = getPieceAt(board, rank, file);
        if (p?.team === 'ASH') {
          total += getLegalMoves(board, [rank, file], []).length;
        }
      }
    }

    expect(total).toBe(20);
  });

  test('each piece type generates expected moves from controlled positions', () => {
    const board = emptyBoard();
    setPieceAt(board, 7, 4, piece('KING', 'ASH'));
    setPieceAt(board, 0, 4, piece('KING', 'ROCKET'));

    setPieceAt(board, 4, 3, piece('KNIGHT', 'ASH'));
    expect(getLegalMoves(board, [4, 3], []).length).toBe(8);
    setPieceAt(board, 4, 3, null);

    setPieceAt(board, 4, 3, piece('BISHOP', 'ASH'));
    expect(getLegalMoves(board, [4, 3], []).length).toBe(13);
    setPieceAt(board, 4, 3, null);

    setPieceAt(board, 4, 3, piece('ROOK', 'ASH'));
    expect(getLegalMoves(board, [4, 3], []).length).toBe(14);
    setPieceAt(board, 4, 3, null);

    setPieceAt(board, 4, 3, piece('QUEEN', 'ASH'));
    expect(getLegalMoves(board, [4, 3], []).length).toBe(27);
    setPieceAt(board, 4, 3, null);

    setPieceAt(board, 4, 3, piece('KING', 'ASH'));
    expect(getLegalMoves(board, [4, 3], []).length).toBe(8);
    setPieceAt(board, 4, 3, null);

    setPieceAt(board, 6, 3, piece('PAWN', 'ASH'));
    expect(
      getLegalMoves(board, [6, 3], []).some((move) => move.to[0] === 5 && move.to[1] === 3),
    ).toBe(true);
    expect(
      getLegalMoves(board, [6, 3], []).some((move) => move.to[0] === 4 && move.to[1] === 3),
    ).toBe(true);
  });

  test('castling: kingside and queenside work, and are blocked by pieces/check/attacked transit', () => {
    const base = emptyBoard();
    setPieceAt(base, 7, 4, piece('KING', 'ASH'));
    setPieceAt(base, 7, 7, piece('ROOK', 'ASH'));
    setPieceAt(base, 7, 0, piece('ROOK', 'ASH'));
    setPieceAt(base, 0, 4, piece('KING', 'ROCKET'));

    const openMoves = getLegalMoves(base, [7, 4], []);
    expect(openMoves.some((move) => move.isCastle && move.to[1] === 6)).toBe(true);
    expect(openMoves.some((move) => move.isCastle && move.to[1] === 2)).toBe(true);

    const blockedByPiece = cloneBoard(base);
    setPieceAt(blockedByPiece, 7, 5, piece('KNIGHT', 'ASH'));
    expect(getLegalMoves(blockedByPiece, [7, 4], []).some((move) => move.isCastle)).toBe(true);
    expect(
      getLegalMoves(blockedByPiece, [7, 4], []).some((move) => move.isCastle && move.to[1] === 6),
    ).toBe(false);

    const blockedByCheck = cloneBoard(base);
    setPieceAt(blockedByCheck, 0, 4, piece('ROOK', 'ROCKET'));
    expect(getLegalMoves(blockedByCheck, [7, 4], []).some((move) => move.isCastle)).toBe(false);

    const blockedByTransitAttack = cloneBoard(base);
    setPieceAt(blockedByTransitAttack, 0, 5, piece('ROOK', 'ROCKET'));
    expect(
      getLegalMoves(blockedByTransitAttack, [7, 4], []).some(
        (move) => move.isCastle && move.to[1] === 6,
      ),
    ).toBe(false);
  });

  test('en passant: immediate only after enemy double-push', () => {
    const board = emptyBoard();
    setPieceAt(board, 7, 4, piece('KING', 'ASH'));
    setPieceAt(board, 0, 4, piece('KING', 'ROCKET'));
    setPieceAt(board, 3, 4, piece('PAWN', 'ASH', true)); // e5
    setPieceAt(board, 3, 3, piece('PAWN', 'ROCKET', true)); // d5 after double push

    const doublePush: Move = {
      from: [1, 3],
      to: [3, 3],
      piece: piece('PAWN', 'ROCKET', false),
    };

    const immediate = getLegalMoves(board, [3, 4], [doublePush]);
    const ep = immediate.find((move) => move.isEnPassant);
    expect(ep?.to).toEqual([2, 3]);

    const unrelated: Move = {
      from: [7, 4],
      to: [7, 3],
      piece: piece('KING', 'ASH', false),
    };

    const delayed = getLegalMoves(board, [3, 4], [doublePush, unrelated]);
    expect(delayed.some((move) => move.isEnPassant)).toBe(false);
  });

  test('promotion: pawn reaching back rank auto-promotes to queen', () => {
    const board = emptyBoard();
    setPieceAt(board, 7, 4, piece('KING', 'ASH'));
    setPieceAt(board, 0, 4, piece('KING', 'ROCKET'));
    setPieceAt(board, 1, 0, piece('PAWN', 'ASH', true)); // a7

    const move = legalMove(board, [1, 0], [0, 0]);
    expect(move.promotion).toBe('QUEEN');
  });

  test('check detection from rook, bishop, knight, and pawn attacks', () => {
    const rookCheck = emptyBoard();
    setPieceAt(rookCheck, 7, 4, piece('KING', 'ASH'));
    setPieceAt(rookCheck, 0, 4, piece('KING', 'ROCKET'));
    setPieceAt(rookCheck, 2, 4, piece('ROOK', 'ROCKET'));
    expect(isInCheck(rookCheck, 'ASH')).toBe(true);

    const bishopCheck = emptyBoard();
    setPieceAt(bishopCheck, 7, 4, piece('KING', 'ASH'));
    setPieceAt(bishopCheck, 0, 4, piece('KING', 'ROCKET'));
    setPieceAt(bishopCheck, 5, 2, piece('BISHOP', 'ROCKET'));
    expect(isInCheck(bishopCheck, 'ASH')).toBe(true);

    const knightCheck = emptyBoard();
    setPieceAt(knightCheck, 7, 4, piece('KING', 'ASH'));
    setPieceAt(knightCheck, 0, 4, piece('KING', 'ROCKET'));
    setPieceAt(knightCheck, 5, 5, piece('KNIGHT', 'ROCKET'));
    expect(isInCheck(knightCheck, 'ASH')).toBe(true);

    const pawnCheck = emptyBoard();
    setPieceAt(pawnCheck, 7, 4, piece('KING', 'ASH'));
    setPieceAt(pawnCheck, 0, 4, piece('KING', 'ROCKET'));
    setPieceAt(pawnCheck, 6, 3, piece('PAWN', 'ROCKET'));
    expect(isInCheck(pawnCheck, 'ASH')).toBe(true);
  });

  test("checkmate: Scholar's Mate sequence ends in checkmate", () => {
    let board = createInitialBoard();
    const history: Move[] = [];

    const play = (from: [number, number], to: [number, number]) => {
      const move = legalMove(board, from, to, history);
      history.push(move);
      board = applyMove(board, move);
    };

    play([6, 4], [4, 4]); // e4
    play([1, 4], [3, 4]); // e5
    play([7, 3], [3, 7]); // Qh5
    play([0, 1], [2, 2]); // Nc6
    play([7, 5], [4, 2]); // Bc4
    play([0, 6], [2, 5]); // Nf6
    play([3, 7], [1, 5]); // Qxf7#

    expect(isCheckmate(board, 'ROCKET', history)).toBe(true);
  });

  test('stalemate: known king+queen vs king stalemate position', () => {
    const board = emptyBoard();
    setPieceAt(board, 0, 0, piece('KING', 'ROCKET'));
    setPieceAt(board, 2, 2, piece('KING', 'ASH'));
    setPieceAt(board, 1, 2, piece('QUEEN', 'ASH'));

    expect(isInCheck(board, 'ROCKET')).toBe(false);
    expect(isStalemate(board, 'ROCKET', [])).toBe(true);
  });

  test('pin: piece pinned to king cannot move off the pin line', () => {
    const board = emptyBoard();
    setPieceAt(board, 7, 4, piece('KING', 'ASH')); // e1
    setPieceAt(board, 6, 4, piece('ROOK', 'ASH')); // e2
    setPieceAt(board, 0, 4, piece('ROOK', 'ROCKET')); // e8
    setPieceAt(board, 0, 0, piece('KING', 'ROCKET'));

    const moves = getLegalMoves(board, [6, 4], []);
    expect(moves.length).toBeGreaterThan(0);
    expect(moves.every((move) => move.to[1] === 4)).toBe(true);
  });
});
