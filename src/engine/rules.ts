import { createInitialBoard, cloneBoard, getPieceAt, setPieceAt } from './board';
import type { Board, Move, Piece, Team } from '../types';

const BOARD_MIN = 0;
const BOARD_MAX = 7;

function isInsideBoard(rank: number, file: number): boolean {
  return rank >= BOARD_MIN && rank <= BOARD_MAX && file >= BOARD_MIN && file <= BOARD_MAX;
}

function getOpponent(team: Team): Team {
  return team === 'ASH' ? 'ROCKET' : 'ASH';
}

function getPawnForward(team: Team): number {
  return team === 'ASH' ? -1 : 1;
}

function getPawnStartRank(team: Team): number {
  return team === 'ASH' ? 6 : 1;
}

function getPromotionRank(team: Team): number {
  return team === 'ASH' ? 0 : 7;
}

function findKing(board: Board, team: Team): [number, number] | null {
  for (let rank = 0; rank < 8; rank += 1) {
    for (let file = 0; file < 8; file += 1) {
      const piece = getPieceAt(board, rank, file);
      if (piece && piece.team === team && piece.type === 'KING') {
        return [rank, file];
      }
    }
  }
  return null;
}

function isSquareAttacked(board: Board, target: [number, number], byTeam: Team): boolean {
  const [targetRank, targetFile] = target;

  for (let rank = 0; rank < 8; rank += 1) {
    for (let file = 0; file < 8; file += 1) {
      const piece = getPieceAt(board, rank, file);
      if (!piece || piece.team !== byTeam) {
        continue;
      }

      if (piece.type === 'PAWN') {
        const attackRank = rank + getPawnForward(byTeam);
        if (attackRank === targetRank && (file - 1 === targetFile || file + 1 === targetFile)) {
          return true;
        }
        continue;
      }

      if (piece.type === 'KNIGHT') {
        const jumps: Array<[number, number]> = [
          [-2, -1],
          [-2, 1],
          [-1, -2],
          [-1, 2],
          [1, -2],
          [1, 2],
          [2, -1],
          [2, 1],
        ];
        for (const [dr, df] of jumps) {
          if (rank + dr === targetRank && file + df === targetFile) {
            return true;
          }
        }
        continue;
      }

      if (piece.type === 'KING') {
        for (let dr = -1; dr <= 1; dr += 1) {
          for (let df = -1; df <= 1; df += 1) {
            if (dr === 0 && df === 0) {
              continue;
            }
            if (rank + dr === targetRank && file + df === targetFile) {
              return true;
            }
          }
        }
        continue;
      }

      const isBishopLike = piece.type === 'BISHOP' || piece.type === 'QUEEN';
      const isRookLike = piece.type === 'ROOK' || piece.type === 'QUEEN';
      const directions: Array<[number, number]> = [];

      if (isBishopLike) {
        directions.push([-1, -1], [-1, 1], [1, -1], [1, 1]);
      }
      if (isRookLike) {
        directions.push([-1, 0], [1, 0], [0, -1], [0, 1]);
      }

      for (const [dr, df] of directions) {
        let r = rank + dr;
        let f = file + df;
        while (isInsideBoard(r, f)) {
          if (r === targetRank && f === targetFile) {
            return true;
          }
          if (getPieceAt(board, r, f)) {
            break;
          }
          r += dr;
          f += df;
        }
      }
    }
  }

  return false;
}

export function applyMove(board: Board, move: Move): Board {
  const next = cloneBoard(board);
  const [fromRank, fromFile] = move.from;
  const [toRank, toFile] = move.to;
  const movingPiece = getPieceAt(next, fromRank, fromFile);

  if (!movingPiece) {
    return next;
  }

  setPieceAt(next, fromRank, fromFile, null);

  if (move.isEnPassant) {
    const captureRank = movingPiece.team === 'ASH' ? toRank + 1 : toRank - 1;
    setPieceAt(next, captureRank, toFile, null);
  }

  if (move.isCastle) {
    if (toFile === 6) {
      const rook = getPieceAt(next, toRank, 7);
      if (rook) {
        setPieceAt(next, toRank, 7, null);
        setPieceAt(next, toRank, 5, { ...rook, hasMoved: true });
      }
    } else if (toFile === 2) {
      const rook = getPieceAt(next, toRank, 0);
      if (rook) {
        setPieceAt(next, toRank, 0, null);
        setPieceAt(next, toRank, 3, { ...rook, hasMoved: true });
      }
    }
  }

  const placed: Piece = {
    ...movingPiece,
    hasMoved: true,
    ...(move.promotion ? { type: move.promotion } : {}),
  };
  setPieceAt(next, toRank, toFile, placed);

  return next;
}

function createMove(
  board: Board,
  from: [number, number],
  to: [number, number],
  flags: Partial<Pick<Move, 'isEnPassant' | 'isCastle' | 'promotion'>> = {},
): Move {
  const piece = getPieceAt(board, from[0], from[1]);
  if (!piece) {
    throw new Error('Cannot create move without piece');
  }

  let captured = getPieceAt(board, to[0], to[1]) ?? undefined;
  if (flags.isEnPassant) {
    const captureRank = piece.team === 'ASH' ? to[0] + 1 : to[0] - 1;
    captured = getPieceAt(board, captureRank, to[1]) ?? undefined;
  }

  return {
    from,
    to,
    piece: { ...piece },
    captured: captured ? { ...captured } : undefined,
    ...flags,
  };
}

function generatePawnMoves(board: Board, from: [number, number], moveHistory: Move[]): Move[] {
  const [rank, file] = from;
  const piece = getPieceAt(board, rank, file);
  if (!piece) {
    return [];
  }

  const moves: Move[] = [];
  const forward = getPawnForward(piece.team);
  const oneAhead = rank + forward;

  if (isInsideBoard(oneAhead, file) && !getPieceAt(board, oneAhead, file)) {
    moves.push(
      createMove(board, from, [oneAhead, file], {
        promotion: oneAhead === getPromotionRank(piece.team) ? 'QUEEN' : undefined,
      }),
    );

    const twoAhead = rank + 2 * forward;
    if (rank === getPawnStartRank(piece.team) && isInsideBoard(twoAhead, file) && !getPieceAt(board, twoAhead, file)) {
      moves.push(createMove(board, from, [twoAhead, file]));
    }
  }

  for (const sideFile of [file - 1, file + 1]) {
    if (!isInsideBoard(oneAhead, sideFile)) {
      continue;
    }
    const target = getPieceAt(board, oneAhead, sideFile);
    if (target && target.team !== piece.team) {
      moves.push(
        createMove(board, from, [oneAhead, sideFile], {
          promotion: oneAhead === getPromotionRank(piece.team) ? 'QUEEN' : undefined,
        }),
      );
    }
  }

  const lastMove = moveHistory[moveHistory.length - 1];
  if (
    lastMove &&
    lastMove.piece.type === 'PAWN' &&
    lastMove.piece.team !== piece.team &&
    Math.abs(lastMove.from[0] - lastMove.to[0]) === 2 &&
    lastMove.to[0] === rank &&
    Math.abs(lastMove.to[1] - file) === 1
  ) {
    const epRank = rank + forward;
    if (isInsideBoard(epRank, lastMove.to[1])) {
      moves.push(createMove(board, from, [epRank, lastMove.to[1]], { isEnPassant: true }));
    }
  }

  return moves;
}

function generateKnightMoves(board: Board, from: [number, number]): Move[] {
  const [rank, file] = from;
  const piece = getPieceAt(board, rank, file);
  if (!piece) {
    return [];
  }

  const moves: Move[] = [];
  const jumps: Array<[number, number]> = [
    [-2, -1],
    [-2, 1],
    [-1, -2],
    [-1, 2],
    [1, -2],
    [1, 2],
    [2, -1],
    [2, 1],
  ];

  for (const [dr, df] of jumps) {
    const toRank = rank + dr;
    const toFile = file + df;
    if (!isInsideBoard(toRank, toFile)) {
      continue;
    }
    const target = getPieceAt(board, toRank, toFile);
    if (!target || target.team !== piece.team) {
      moves.push(createMove(board, from, [toRank, toFile]));
    }
  }

  return moves;
}

function generateSlidingMoves(board: Board, from: [number, number], directions: Array<[number, number]>): Move[] {
  const [rank, file] = from;
  const piece = getPieceAt(board, rank, file);
  if (!piece) {
    return [];
  }

  const moves: Move[] = [];

  for (const [dr, df] of directions) {
    let r = rank + dr;
    let f = file + df;

    while (isInsideBoard(r, f)) {
      const target = getPieceAt(board, r, f);
      if (!target) {
        moves.push(createMove(board, from, [r, f]));
      } else {
        if (target.team !== piece.team) {
          moves.push(createMove(board, from, [r, f]));
        }
        break;
      }
      r += dr;
      f += df;
    }
  }

  return moves;
}

function generateKingMoves(board: Board, from: [number, number]): Move[] {
  const [rank, file] = from;
  const piece = getPieceAt(board, rank, file);
  if (!piece) {
    return [];
  }

  const moves: Move[] = [];

  for (let dr = -1; dr <= 1; dr += 1) {
    for (let df = -1; df <= 1; df += 1) {
      if (dr === 0 && df === 0) {
        continue;
      }
      const toRank = rank + dr;
      const toFile = file + df;
      if (!isInsideBoard(toRank, toFile)) {
        continue;
      }
      const target = getPieceAt(board, toRank, toFile);
      if (!target || target.team !== piece.team) {
        moves.push(createMove(board, from, [toRank, toFile]));
      }
    }
  }

  if (!piece.hasMoved && !isInCheck(board, piece.team)) {
    const enemy = getOpponent(piece.team);

    const kingsideRook = getPieceAt(board, rank, 7);
    if (
      kingsideRook &&
      kingsideRook.type === 'ROOK' &&
      kingsideRook.team === piece.team &&
      !kingsideRook.hasMoved &&
      !getPieceAt(board, rank, 5) &&
      !getPieceAt(board, rank, 6) &&
      !isSquareAttacked(board, [rank, 5], enemy) &&
      !isSquareAttacked(board, [rank, 6], enemy)
    ) {
      moves.push(createMove(board, from, [rank, 6], { isCastle: true }));
    }

    const queensideRook = getPieceAt(board, rank, 0);
    if (
      queensideRook &&
      queensideRook.type === 'ROOK' &&
      queensideRook.team === piece.team &&
      !queensideRook.hasMoved &&
      !getPieceAt(board, rank, 1) &&
      !getPieceAt(board, rank, 2) &&
      !getPieceAt(board, rank, 3) &&
      !isSquareAttacked(board, [rank, 3], enemy) &&
      !isSquareAttacked(board, [rank, 2], enemy)
    ) {
      moves.push(createMove(board, from, [rank, 2], { isCastle: true }));
    }
  }

  return moves;
}

export function generatePseudoLegalMoves(board: Board, from: [number, number], moveHistory: Move[]): Move[] {
  const piece = getPieceAt(board, from[0], from[1]);
  if (!piece) {
    return [];
  }

  switch (piece.type) {
    case 'PAWN':
      return generatePawnMoves(board, from, moveHistory);
    case 'KNIGHT':
      return generateKnightMoves(board, from);
    case 'BISHOP':
      return generateSlidingMoves(board, from, [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
      ]);
    case 'ROOK':
      return generateSlidingMoves(board, from, [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]);
    case 'QUEEN':
      return generateSlidingMoves(board, from, [
        [-1, -1],
        [-1, 1],
        [1, -1],
        [1, 1],
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
      ]);
    case 'KING':
      return generateKingMoves(board, from);
    default:
      return [];
  }
}

export function getLegalMoves(board: Board, from: [number, number], moveHistory: Move[]): Move[] {
  const piece = getPieceAt(board, from[0], from[1]);
  if (!piece) {
    return [];
  }

  const pseudo = generatePseudoLegalMoves(board, from, moveHistory);
  return pseudo.filter((move) => !isInCheck(applyMove(board, move), piece.team));
}

export function isInCheck(board: Board, team: Team): boolean {
  const king = findKing(board, team);
  if (!king) {
    return false;
  }
  return isSquareAttacked(board, king, getOpponent(team));
}

function teamHasAnyLegalMove(board: Board, team: Team, moveHistory: Move[]): boolean {
  for (let rank = 0; rank < 8; rank += 1) {
    for (let file = 0; file < 8; file += 1) {
      const piece = getPieceAt(board, rank, file);
      if (!piece || piece.team !== team) {
        continue;
      }
      if (getLegalMoves(board, [rank, file], moveHistory).length > 0) {
        return true;
      }
    }
  }
  return false;
}

export function isCheckmate(board: Board, team: Team, moveHistory: Move[]): boolean {
  return isInCheck(board, team) && !teamHasAnyLegalMove(board, team, moveHistory);
}

export function isStalemate(board: Board, team: Team, moveHistory: Move[]): boolean {
  return !isInCheck(board, team) && !teamHasAnyLegalMove(board, team, moveHistory);
}

export function getAllLegalMoves(board: Board, team: Team, moveHistory: Move[]): Move[] {
  const allMoves: Move[] = [];
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const piece = getPieceAt(board, rank, file);
      if (piece && piece.team === team) {
        allMoves.push(...getLegalMoves(board, [rank, file], moveHistory));
      }
    }
  }
  return allMoves;
}

function moveToken(move: Move): string {
  const capture = move.captured ? 'x' : '-';
  const ep = move.isEnPassant ? 'ep' : '';
  const castle = move.isCastle ? 'c' : '';
  const promo = move.promotion ? `=${move.promotion}` : '';
  return `${move.piece.team}:${move.piece.type}:${move.from[0]},${move.from[1]}${capture}${move.to[0]},${move.to[1]}${ep}${castle}${promo}`;
}

function boardKey(state: Board, active: Team): string {
  const rows = state
    .map((rank) =>
      rank
        .map((square) => {
          if (!square) {
            return '.';
          }
          const teamToken = square.team === 'ASH' ? 'A' : 'R';
          const movedToken = square.hasMoved ? '1' : '0';
          return `${teamToken}${square.type[0]}${movedToken}`;
        })
        .join(''),
    )
    .join('/');
  return `${rows}|${active}`;
}

export function isThreefoldRepetition(moveHistory: Move[]): boolean {
  const counts = new Map<string, number>();
  let board = createInitialBoard();
  let active: Team = 'ASH';

  counts.set(boardKey(board, active), 1);

  for (const move of moveHistory) {
    const legal = getLegalMoves(board, move.from, []);
    const canonical = legal.find((candidate) => moveToken(candidate) === moveToken(move)) ?? move;
    board = applyMove(board, canonical);
    active = getOpponent(active);

    const key = boardKey(board, active);
    const nextCount = (counts.get(key) ?? 0) + 1;
    if (nextCount >= 3) {
      return true;
    }
    counts.set(key, nextCount);
  }

  return false;
}
