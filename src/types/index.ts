export type Team = 'ASH' | 'ROCKET';
export type PieceType = 'KING' | 'QUEEN' | 'ROOK' | 'BISHOP' | 'KNIGHT' | 'PAWN';

export interface Piece {
  type: PieceType;
  team: Team;
  hasMoved: boolean;
}

export type Square = Piece | null;
export type Board = Square[][]; // [rank][file], rank 0 = rank 8 (top of board)

export interface Move {
  from: [number, number]; // [rank, file]
  to: [number, number];
  piece: Piece;
  captured?: Piece;
  isEnPassant?: boolean;
  isCastle?: boolean;
  promotion?: PieceType;
}

export type GamePhase =
  | 'TITLE'
  | 'BOARD_IDLE'
  | 'PIECE_SELECTED'
  | 'MOVE_RESOLVING'
  | 'BATTLE_INTRO'
  | 'BATTLE_ACTIVE'
  | 'BATTLE_OUTRO'
  | 'GAME_OVER';

export interface GameState {
  board: Board;
  phase: GamePhase;
  activeTeam: Team;
  selectedSquare: [number, number] | null;
  legalMoves: Move[];
  moveHistory: Move[];
  capturedPieces: { ASH: Piece[]; ROCKET: Piece[] };
}

export type CharacterName =
  | 'ASH'
  | 'MISTY'
  | 'CHARIZARD'
  | 'SQUIRTLE'
  | 'BULBASAUR'
  | 'PIKACHU'
  | 'JAMES'
  | 'JESSIE'
  | 'WOBBUFFET'
  | 'ARBOK'
  | 'WEEZING'
  | 'MEOWTH';

export const PIECE_TO_CHARACTER: Record<Team, Record<PieceType, CharacterName>> = {
  ASH: {
    KING: 'ASH',
    QUEEN: 'MISTY',
    ROOK: 'CHARIZARD',
    BISHOP: 'SQUIRTLE',
    KNIGHT: 'BULBASAUR',
    PAWN: 'PIKACHU',
  },
  ROCKET: {
    KING: 'JAMES',
    QUEEN: 'JESSIE',
    ROOK: 'WOBBUFFET',
    BISHOP: 'ARBOK',
    KNIGHT: 'WEEZING',
    PAWN: 'MEOWTH',
  },
};
