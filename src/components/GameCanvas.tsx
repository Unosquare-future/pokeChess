import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { BOARD_SIZE, SQUARE_SIZE } from '../constants';
import { getPieceAt } from '../engine/board';
import { drawBoard } from '../rendering/boardRenderer';
import { startTicker } from '../animation/ticker';
import { getIdleFrame } from '../animation/idle';
import { getMovePosition, type MoveAnimation } from '../animation/move';
import { PIECE_TO_CHARACTER, type Board, type GamePhase, type Move, type Team } from '../types';

interface GameCanvasProps {
  board: Board;
  phase: GamePhase;
  activeTeam: Team;
  selectedSquare: [number, number] | null;
  legalMoves: Move[];
  moveAnimation?: MoveAnimation | null;
  onSelectPiece: (rank: number, file: number) => void;
  onExecuteMove: (move: Move) => void;
  onDeselect: () => void;
}

interface InvalidFlash {
  square: [number, number] | null;
  expiresAt: number;
}

export function GameCanvas({
  board,
  phase,
  activeTeam,
  selectedSquare,
  legalMoves,
  moveAnimation = null,
  onSelectPiece,
  onExecuteMove,
  onDeselect,
}: GameCanvasProps): JSX.Element {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const elapsedRef = useRef(0);
  const invalidFlashRef = useRef<InvalidFlash>({ square: null, expiresAt: 0 });
  const moveStartRef = useRef<{ key: string; startTime: number } | null>(null);
  const [displaySize, setDisplaySize] = useState(BOARD_SIZE);

  const triggerInvalidFlash = useCallback((rank: number, file: number): void => {
    invalidFlashRef.current = {
      square: [rank, file],
      expiresAt: performance.now() + 200,
    };
  }, []);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) {
      return;
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) {
        return;
      }

      const available = Math.min(entry.contentRect.width, entry.contentRect.height);
      const nextSize = Math.min(BOARD_SIZE, Math.floor(available));
      setDisplaySize(nextSize > 0 ? nextSize : BOARD_SIZE);
    });

    observer.observe(wrapper);

    return () => {
      observer.disconnect();
    };
  }, []);

  const handlePointerDown = useCallback(
    (event: PointerEvent<HTMLCanvasElement>): void => {
      const canvas = canvasRef.current;
      if (!canvas) {
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const scaleX = BOARD_SIZE / rect.width;
      const scaleY = BOARD_SIZE / rect.height;
      const x = (event.clientX - rect.left) * scaleX;
      const y = (event.clientY - rect.top) * scaleY;

      if (x < 0 || y < 0 || x >= BOARD_SIZE || y >= BOARD_SIZE) {
        return;
      }

      const file = Math.floor(x / SQUARE_SIZE);
      const rank = Math.floor(y / SQUARE_SIZE);
      const piece = getPieceAt(board, rank, file);

      if (phase === 'BOARD_IDLE') {
        if (piece && piece.team === activeTeam) {
          navigator.vibrate?.(10);
          onSelectPiece(rank, file);
        }
        return;
      }

      if (phase !== 'PIECE_SELECTED') {
        return;
      }

      const move = legalMoves.find((candidate) => candidate.to[0] === rank && candidate.to[1] === file);
      if (move) {
        navigator.vibrate?.(20);
        onExecuteMove(move);
        return;
      }

      if (selectedSquare && selectedSquare[0] === rank && selectedSquare[1] === file) {
        onDeselect();
        return;
      }

      if (piece && piece.team === activeTeam) {
        navigator.vibrate?.(10);
        onSelectPiece(rank, file);
        return;
      }

      triggerInvalidFlash(rank, file);
    },
    [activeTeam, board, legalMoves, onDeselect, onExecuteMove, onSelectPiece, phase, selectedSquare, triggerInvalidFlash],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const dpr = window.devicePixelRatio || 1;
    canvas.width = BOARD_SIZE * dpr;
    canvas.height = BOARD_SIZE * dpr;
    canvas.style.width = `${displaySize}px`;
    canvas.style.height = `${displaySize}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    const stopTicker = startTicker((dt) => {
      elapsedRef.current += dt;

      const animationFrames = new Map<string, number>();
      for (let rank = 0; rank < 8; rank += 1) {
        for (let file = 0; file < 8; file += 1) {
          const piece = getPieceAt(board, rank, file);
          if (!piece) {
            continue;
          }
          const character = PIECE_TO_CHARACTER[piece.team][piece.type];
          animationFrames.set(`${rank},${file}`, getIdleFrame(character, elapsedRef.current));
        }
      }

      const now = performance.now();
      const flash = invalidFlashRef.current;
      const invalidSquare = flash.expiresAt > now ? flash.square : null;
      if (flash.expiresAt <= now && flash.square) {
        invalidFlashRef.current = { square: null, expiresAt: 0 };
      }

      let movingPiece:
        | {
            piece: MoveAnimation['piece'];
            fromX: number;
            fromY: number;
            currentX: number;
            currentY: number;
          }
        | null = null;

      if (moveAnimation) {
        const moveKey = `${moveAnimation.from[0]},${moveAnimation.from[1]}-${moveAnimation.to[0]},${moveAnimation.to[1]}-${moveAnimation.piece.type}-${moveAnimation.piece.team}`;
        const existingStart = moveStartRef.current;
        if (!existingStart || existingStart.key !== moveKey) {
          moveStartRef.current = { key: moveKey, startTime: now };
        }

        const startTime = moveStartRef.current ? moveStartRef.current.startTime : now;
        const animWithStart = { ...moveAnimation, startTime };
        const pos = getMovePosition(animWithStart, now);
        if (!pos.done) {
          movingPiece = {
            piece: moveAnimation.piece,
            fromX: moveAnimation.from[1] * SQUARE_SIZE,
            fromY: moveAnimation.from[0] * SQUARE_SIZE,
            currentX: pos.x,
            currentY: pos.y,
          };
        }
      } else {
        moveStartRef.current = null;
      }

      ctx.clearRect(0, 0, BOARD_SIZE, BOARD_SIZE);
      drawBoard(ctx, board, {
        selectedSquare,
        legalMoves,
        activeTeam,
        animationFrames,
        invalidSquare,
        movingPiece,
      });
    });

    return () => {
      stopTicker();
    };
  }, [activeTeam, board, displaySize, legalMoves, moveAnimation, selectedSquare]);

  return (
    <div ref={wrapperRef} style={{ width: '100%', maxWidth: BOARD_SIZE, aspectRatio: '1' }}>
      <canvas
        ref={canvasRef}
        width={BOARD_SIZE}
        height={BOARD_SIZE}
        onPointerDown={handlePointerDown}
        style={{ width: displaySize, height: displaySize, imageRendering: 'pixelated', touchAction: 'none' }}
      />
    </div>
  );
}
