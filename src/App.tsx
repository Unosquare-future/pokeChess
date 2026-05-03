import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { TopBar } from './components/TopBar';
import { CapturedShelf } from './components/CapturedShelf';
import { BattleLog } from './components/BattleLog';
import { TurnIndicator } from './components/TurnIndicator';
import { SettingsOverlay } from './components/SettingsOverlay';
import { createInitialBoard, cloneBoard, getPieceAt, setPieceAt } from './engine/board';
import { getLegalMoves, isCheckmate, isStalemate } from './engine/rules';
import { computeAIMove, type Difficulty } from './engine/ai';
import { pushMove } from './engine/moveHistory';
import { initSpriteCache, reinitSpriteCache } from './rendering/spriteCache';
import { loadImageSprites } from './sprites/imageSprites';
import { audioSynth } from './audio/synthesizer';
import { createMoveAnimation, type MoveAnimation } from './animation/move';
import { getAnimationSpeed } from './animation/ticker';
import type { Board, GamePhase, Move, Piece, Team } from './types';

const BATTLE_INTRO_MS = 1000;

function otherTeam(team: Team): Team {
  return team === 'ASH' ? 'ROCKET' : 'ASH';
}

function applyMoveToBoard(board: Board, move: Move): Board {
  const next = cloneBoard(board);
  const movingPiece = getPieceAt(next, move.from[0], move.from[1]);
  if (!movingPiece) {
    return next;
  }

  setPieceAt(next, move.from[0], move.from[1], null);

  if (move.isEnPassant) {
    const captureRank = movingPiece.team === 'ASH' ? move.to[0] + 1 : move.to[0] - 1;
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

  const promoted = move.promotion ? move.promotion : movingPiece.type;
  setPieceAt(next, move.to[0], move.to[1], {
    ...movingPiece,
    type: promoted,
    hasMoved: true,
  });

  return next;
}

export function App(): JSX.Element {
  const [board, setBoard] = useState<Board>(() => createInitialBoard());
  const [phase, setPhase] = useState<GamePhase>('BOARD_IDLE');
  const [activeTeam, setActiveTeam] = useState<Team>('ASH');
  const [selectedSquare, setSelectedSquare] = useState<[number, number] | null>(null);
  const [legalMoves, setLegalMoves] = useState<Move[]>([]);
  const [moveHistory, setMoveHistory] = useState<Move[]>([]);
  const [capturedPieces, setCapturedPieces] = useState<{ ASH: Piece[]; ROCKET: Piece[] }>({ ASH: [], ROCKET: [] });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [gameMode, setGameMode] = useState<'1P' | '2P'>('1P');
  const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');
  const [aiThinking, setAiThinking] = useState(false);
  const [moveAnimation, setMoveAnimation] = useState<MoveAnimation | null>(null);
  const battleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    initSpriteCache(); // instant - palette sprites available immediately

    loadImageSprites().then(() => {
      reinitSpriteCache(); // re-cache with PNG images
    });
  }, []);

  useEffect(() => {
    return () => {
      if (battleTimerRef.current !== null) {
        window.clearTimeout(battleTimerRef.current);
      }
    };
  }, []);

  const hasActiveGame = moveHistory.length > 0;

  const clearSelection = useCallback((): void => {
    setSelectedSquare(null);
    setLegalMoves([]);
  }, []);

  const finalizeTurn = useCallback(
    (nextBoard: Board, nextHistory: Move[], nextActive: Team): void => {
      if (isCheckmate(nextBoard, nextActive, nextHistory) || isStalemate(nextBoard, nextActive, nextHistory)) {
        setPhase('GAME_OVER');
        audioSynth.checkmateSting();
        return;
      }
      setPhase('BOARD_IDLE');
    },
    [],
  );

  const onSelectPiece = useCallback(
    (rank: number, file: number): void => {
      if (phase !== 'BOARD_IDLE' && phase !== 'PIECE_SELECTED') {
        return;
      }
      if (gameMode === '1P' && activeTeam === 'ROCKET') {
        return;
      }
      const piece = getPieceAt(board, rank, file);
      if (!piece || piece.team !== activeTeam) {
        return;
      }

      const nextMoves = getLegalMoves(board, [rank, file], moveHistory);
      setSelectedSquare([rank, file]);
      setLegalMoves(nextMoves);
      setPhase('PIECE_SELECTED');
      audioSynth.selectionBlip();
    },
    [activeTeam, board, gameMode, moveHistory, phase],
  );

  const onDeselect = useCallback((): void => {
    if (phase !== 'PIECE_SELECTED') {
      return;
    }
    clearSelection();
    setPhase('BOARD_IDLE');
  }, [clearSelection, phase]);

  const onExecuteMove = useCallback(
    (move: Move): void => {
      if (phase !== 'PIECE_SELECTED' && phase !== 'BOARD_IDLE') {
        return;
      }

      const nextBoard = applyMoveToBoard(board, move);
      const nextHistory = pushMove(moveHistory, move);
      const nextActive = otherTeam(activeTeam);

      setBoard(nextBoard);
      setMoveHistory(nextHistory);
      setActiveTeam(nextActive);
      clearSelection();

      const anim = createMoveAnimation(move);
      const speed = Math.max(0.25, getAnimationSpeed());
      anim.duration = anim.duration / speed;
      anim.startTime = performance.now();
      setMoveAnimation(anim);
      window.setTimeout(() => setMoveAnimation(null), Math.max(1, anim.duration));

      if (move.captured) {
        setCapturedPieces((prev) => ({
          ...prev,
          [activeTeam]: [...prev[activeTeam], move.captured as Piece],
        }));
      }

      if (move.captured || move.isEnPassant) {
        audioSynth.captureEngage();
        setPhase('BATTLE_INTRO');

        if (battleTimerRef.current !== null) {
          window.clearTimeout(battleTimerRef.current);
        }

        battleTimerRef.current = window.setTimeout(
          () => {
            battleTimerRef.current = null;
            finalizeTurn(nextBoard, nextHistory, nextActive);
          },
          BATTLE_INTRO_MS / speed,
        );
        return;
      }

      audioSynth.moveThunk();
      finalizeTurn(nextBoard, nextHistory, nextActive);
    },
    [activeTeam, board, clearSelection, finalizeTurn, moveHistory, phase],
  );

  useEffect(() => {
    if (gameMode !== '1P' || activeTeam !== 'ROCKET' || phase !== 'BOARD_IDLE') {
      return;
    }
    if (aiThinking) {
      return;
    }

    setAiThinking(true);
    const timer = window.setTimeout(() => {
      const aiMove = computeAIMove(board, moveHistory, 'ROCKET', difficulty);
      if (aiMove) {
        onExecuteMove(aiMove);
      }
      setAiThinking(false);
    }, 400);

    return () => window.clearTimeout(timer);
  }, [activeTeam, phase, gameMode, aiThinking, board, moveHistory, difficulty, onExecuteMove]);

  const onReset = useCallback((): void => {
    if (battleTimerRef.current !== null) {
      window.clearTimeout(battleTimerRef.current);
      battleTimerRef.current = null;
    }

    setBoard(createInitialBoard());
    setPhase('BOARD_IDLE');
    setActiveTeam('ASH');
    setSelectedSquare(null);
    setLegalMoves([]);
    setMoveHistory([]);
    setCapturedPieces({ ASH: [], ROCKET: [] });
    setAiThinking(false);
    setMoveAnimation(null);
  }, []);

  const battleBanner = useMemo(() => {
    if (phase === 'BATTLE_INTRO') {
      return 'BATTLE INTRO...';
    }
    if (phase === 'BATTLE_ACTIVE') {
      return 'BATTLE ACTIVE';
    }
    if (phase === 'BATTLE_OUTRO') {
      return 'BATTLE OUTRO';
    }
    if (phase === 'GAME_OVER') {
      return 'GAME OVER';
    }
    return null;
  }, [phase]);

  return (
    <div className="app-shell">
      <div className="topbar-slot">
        <TopBar onHome={onReset} onSettings={() => setSettingsOpen(true)} hasActiveGame={hasActiveGame} />
      </div>

      <div className="shelf-slot">
        <CapturedShelf capturedPieces={capturedPieces} />
      </div>

      <div className="board-slot">
        <div className="nes-box" style={{ padding: 6, position: 'relative' }}>
          <GameCanvas
            board={board}
            phase={phase}
            activeTeam={activeTeam}
            selectedSquare={selectedSquare}
            legalMoves={legalMoves}
            moveAnimation={moveAnimation}
            onSelectPiece={onSelectPiece}
            onExecuteMove={onExecuteMove}
            onDeselect={onDeselect}
          />
          {battleBanner ? (
            <div
              className="nes-box"
              style={{
                position: 'absolute',
                left: 12,
                right: 12,
                bottom: 12,
                padding: '8px 10px',
                color: phase === 'GAME_OVER' ? 'var(--rocket-red)' : 'var(--damage-yellow)',
                fontWeight: 700,
                letterSpacing: 1,
                textAlign: 'center',
              }}
            >
              {battleBanner}
            </div>
          ) : null}
        </div>
      </div>

      <div className="log-slot">
        <BattleLog moveHistory={moveHistory} board={board} />
        <TurnIndicator activeTeam={activeTeam} aiThinking={aiThinking} />
      </div>

      <SettingsOverlay
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onReset={onReset}
        gameMode={gameMode}
        onGameModeChange={setGameMode}
        difficulty={difficulty}
        onDifficultyChange={setDifficulty}
      />
    </div>
  );
}
