import { useEffect, useRef } from 'react';
import { PIECE_TO_CHARACTER, type Piece } from '../types';
import { SPRITE_REGISTRY } from '../sprites';
import { getImageSprite } from '../sprites/imageSprites';

interface CapturedShelfProps {
  capturedPieces: { ASH: Piece[]; ROCKET: Piece[] };
}

function drawMiniSprite(canvas: HTMLCanvasElement, piece: Piece, mirror: boolean): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return;
  }

  const character = PIECE_TO_CHARACTER[piece.team][piece.type].toLowerCase();
  const image = getImageSprite(character);

  if (image) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    if (mirror) {
      ctx.save();
      ctx.scale(-1, 1);
      ctx.translate(-48, 0);
    }
    ctx.drawImage(image, 0, 0, 48, 48);
    if (mirror) {
      ctx.restore();
    }
    return;
  }

  const sprite = SPRITE_REGISTRY[character];
  if (!sprite) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }

  const frame = sprite.frames.idle[0];
  const scale = 1.5;
  const size = 32 * scale;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = false;

  if (mirror) {
    ctx.save();
    ctx.scale(-1, 1);
    ctx.translate(-size, 0);
  }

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

  if (mirror) {
    ctx.restore();
  }
}

interface PieceThumbProps {
  piece: Piece;
  mirror: boolean;
}

function PieceThumb({ piece, mirror }: PieceThumbProps): JSX.Element {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (ref.current) {
      drawMiniSprite(ref.current, piece, mirror);
    }
  }, [piece, mirror]);

  return <canvas ref={ref} width={48} height={48} style={{ width: 48, height: 48 }} />;
}

function CaptureGroup({ title, pieces, mirror }: { title: string; pieces: Piece[]; mirror: boolean }): JSX.Element {
  return (
    <section style={{ border: '4px solid var(--border-hard)', background: 'var(--surface-charcoal)', padding: 8, minHeight: 0 }}>
      <h3 style={{ color: 'var(--text-muted)', fontSize: 12, letterSpacing: 1, marginBottom: 8 }}>{title}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(48px, 1fr))', gap: 4 }}>
        {pieces.map((piece, index) => (
          <div
            key={`${piece.team}-${piece.type}-${index}`}
            style={{
              width: 48,
              height: 48,
              animation: 'captureBounce 300ms ease-out',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <PieceThumb piece={piece} mirror={mirror} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function CapturedShelf({ capturedPieces }: CapturedShelfProps): JSX.Element {
  return (
    <aside style={{ display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0, overflow: 'hidden' }}>
      <CaptureGroup title="CAPTURED BY ASH" pieces={capturedPieces.ASH} mirror />
      <CaptureGroup title="CAPTURED BY ROCKET" pieces={capturedPieces.ROCKET} mirror={false} />
    </aside>
  );
}
