import { useMemo, useRef, useEffect } from 'react';
import { toAlgebraic } from '../engine/moveHistory';
import { PIECE_TO_CHARACTER, type Board, type Move, type Piece } from '../types';
import { SPRITE_REGISTRY } from '../sprites';

interface BattleLogProps {
  moveHistory: Move[];
  board: Board;
}

function drawTinySprite(canvas: HTMLCanvasElement, piece: Piece): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return;
  }

  const character = PIECE_TO_CHARACTER[piece.team][piece.type].toLowerCase();
  const sprite = SPRITE_REGISTRY[character];
  if (!sprite) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }

  const frame = sprite.frames.idle[0];
  const scale = 1;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;

  for (let row = 0; row < 32; row += 1) {
    for (let col = 0; col < 32; col += 1) {
      const colorIndex = frame[row][col];
      if (colorIndex === 0) {
        continue;
      }
      ctx.fillStyle = sprite.palette[colorIndex];
      ctx.fillRect(col * scale, row * scale, scale, scale);
    }
  }
}

function CaptureIcon({ piece }: { piece: Piece }): JSX.Element {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (ref.current) {
      drawTinySprite(ref.current, piece);
    }
  }, [piece]);

  return <canvas ref={ref} width={32} height={32} style={{ width: 24, height: 24, imageRendering: 'pixelated' }} />;
}

function summaryForMove(move: Move): string {
  if (move.isCastle) {
    return 'Castling maneuver';
  }
  if (move.promotion) {
    return `Promotion to ${move.promotion}`;
  }
  if (move.captured || move.isEnPassant) {
    return 'Direct hit';
  }
  return 'Repositioned';
}

export function BattleLog({ moveHistory, board }: BattleLogProps): JSX.Element {
  const listRef = useRef<HTMLDivElement | null>(null);

  const entries = useMemo(() => {
    return moveHistory
      .map((move, index) => ({
        id: `${index}-${move.from.join(',')}-${move.to.join(',')}`,
        turn: index + 1,
        notation: toAlgebraic(move, board),
        summary: summaryForMove(move),
        captured: move.captured,
      }))
      .reverse();
  }, [moveHistory, board]);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, [entries.length]);

  return (
    <aside
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
        border: '4px solid var(--border-hard)',
        background: 'var(--surface-charcoal)',
      }}
    >
      <header style={{ padding: '10px 12px', borderBottom: '4px solid var(--ash-blue)', fontWeight: 700, letterSpacing: 1 }}>
        BATTLE LOG
      </header>
      <div ref={listRef} style={{ overflowY: 'auto', padding: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {entries.map((entry) => (
          <article
            key={entry.id}
            style={{
              border: '2px solid var(--border-hard)',
              padding: 8,
              animation: 'logSlideIn 300ms ease-out',
              background: 'rgba(255, 255, 255, 0.03)',
            }}
          >
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>TURN {entry.turn}</div>
            <div style={{ fontWeight: 700 }}>{entry.notation}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {entry.captured ? <CaptureIcon piece={entry.captured} /> : null}
              <span style={{ textDecoration: entry.captured ? 'line-through' : 'none' }}>{entry.summary}</span>
            </div>
          </article>
        ))}
      </div>
    </aside>
  );
}
