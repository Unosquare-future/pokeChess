import type { Board, Move, Team } from '../types';
import { evaluateBoard, PIECE_VALUES } from './evaluate';
import { applyMove, getAllLegalMoves, isCheckmate, isStalemate } from './rules';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

const DEPTH_MAP: Record<Difficulty, number> = {
  EASY: 1,
  MEDIUM: 2,
  HARD: 3,
};

const CHECKMATE_SCORE = 1_000_000;

function getOpponent(team: Team): Team {
  return team === 'ASH' ? 'ROCKET' : 'ASH';
}

function getCaptureScore(move: Move): number {
  if (!move.captured) {
    return Number.NEGATIVE_INFINITY;
  }

  const victim = PIECE_VALUES[move.captured.type];
  const attacker = PIECE_VALUES[move.piece.type];
  return victim * 10 - attacker;
}

function orderMoves(moves: Move[]): Move[] {
  return [...moves].sort((a, b) => getCaptureScore(b) - getCaptureScore(a));
}

function minimax(
  board: Board,
  moveHistory: Move[],
  currentTeam: Team,
  perspectiveTeam: Team,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
): number {
  if (isCheckmate(board, currentTeam, moveHistory)) {
    return maximizing ? -CHECKMATE_SCORE - depth : CHECKMATE_SCORE + depth;
  }

  if (isStalemate(board, currentTeam, moveHistory)) {
    return 0;
  }

  if (depth === 0) {
    return evaluateBoard(board, perspectiveTeam);
  }

  const legalMoves = orderMoves(getAllLegalMoves(board, currentTeam, moveHistory));

  if (maximizing) {
    let maxEval = Number.NEGATIVE_INFINITY;

    for (const move of legalMoves) {
      const nextBoard = applyMove(board, move);
      const evaluation = minimax(
        nextBoard,
        [...moveHistory, move],
        getOpponent(currentTeam),
        perspectiveTeam,
        depth - 1,
        alpha,
        beta,
        false,
      );

      if (evaluation > maxEval) {
        maxEval = evaluation;
      }
      if (evaluation > alpha) {
        alpha = evaluation;
      }
      if (beta <= alpha) {
        break;
      }
    }

    return maxEval;
  }

  let minEval = Number.POSITIVE_INFINITY;

  for (const move of legalMoves) {
    const nextBoard = applyMove(board, move);
    const evaluation = minimax(
      nextBoard,
      [...moveHistory, move],
      getOpponent(currentTeam),
      perspectiveTeam,
      depth - 1,
      alpha,
      beta,
      true,
    );

    if (evaluation < minEval) {
      minEval = evaluation;
    }
    if (evaluation < beta) {
      beta = evaluation;
    }
    if (beta <= alpha) {
      break;
    }
  }

  return minEval;
}

export function computeAIMove(board: Board, moveHistory: Move[], team: Team, difficulty: Difficulty): Move | null {
  const legalMoves = getAllLegalMoves(board, team, moveHistory);
  if (legalMoves.length === 0) {
    return null;
  }

  if (difficulty === 'EASY' && Math.random() < 0.3) {
    const randomIndex = Math.floor(Math.random() * legalMoves.length);
    return legalMoves[randomIndex];
  }

  const orderedMoves = orderMoves(legalMoves);
  const depth = DEPTH_MAP[difficulty];
  let bestMove: Move | null = null;
  let bestScore = Number.NEGATIVE_INFINITY;

  for (const move of orderedMoves) {
    const nextBoard = applyMove(board, move);
    const score = minimax(
      nextBoard,
      [...moveHistory, move],
      getOpponent(team),
      team,
      depth - 1,
      Number.NEGATIVE_INFINITY,
      Number.POSITIVE_INFINITY,
      false,
    );

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  return bestMove;
}
