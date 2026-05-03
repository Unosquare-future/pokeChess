import { describe, expect, test } from 'vitest';
import { cloneBoard, createInitialBoard, getPieceAt, setPieceAt } from '../board';

describe('board utilities', () => {
  test('createInitialBoard produces correct starting position', () => {
    const board = createInitialBoard();

    expect(board).toHaveLength(8);
    expect(board.every((rank) => rank.length === 8)).toBe(true);

    expect(board[0][0]).toEqual({ type: 'ROOK', team: 'ROCKET', hasMoved: false });
    expect(board[0][4]).toEqual({ type: 'KING', team: 'ROCKET', hasMoved: false });
    expect(board[1].every((square) => square?.type === 'PAWN' && square.team === 'ROCKET')).toBe(true);

    expect(board[6].every((square) => square?.type === 'PAWN' && square.team === 'ASH')).toBe(true);
    expect(board[7][3]).toEqual({ type: 'QUEEN', team: 'ASH', hasMoved: false });
    expect(board[7][4]).toEqual({ type: 'KING', team: 'ASH', hasMoved: false });

    for (let rank = 2; rank <= 5; rank += 1) {
      expect(board[rank].every((square) => square === null)).toBe(true);
    }
  });

  test('cloneBoard creates independent copy', () => {
    const board = createInitialBoard();
    const cloned = cloneBoard(board);

    expect(cloned).not.toBe(board);
    expect(cloned[0]).not.toBe(board[0]);
    expect(cloned[0][0]).not.toBe(board[0][0]);
    expect(cloned).toEqual(board);

    cloned[0][0] = null;
    expect(board[0][0]).not.toBeNull();
  });

  test('getPieceAt/setPieceAt work correctly', () => {
    const board = createInitialBoard();

    const rook = getPieceAt(board, 0, 0);
    expect(rook?.type).toBe('ROOK');
    expect(rook?.team).toBe('ROCKET');

    setPieceAt(board, 0, 0, null);
    expect(getPieceAt(board, 0, 0)).toBeNull();

    setPieceAt(board, 4, 4, { type: 'QUEEN', team: 'ASH', hasMoved: true });
    expect(getPieceAt(board, 4, 4)).toEqual({ type: 'QUEEN', team: 'ASH', hasMoved: true });
  });
});
