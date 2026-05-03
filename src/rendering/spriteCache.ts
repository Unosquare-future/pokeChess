import { SPRITE_REGISTRY } from '../sprites';
import { getImageSprite } from '../sprites/imageSprites';
import { drawSprite } from './drawSprite';

type AnimationName = 'idle' | 'attack' | 'faint' | 'victory';
type CachedCanvas = OffscreenCanvas | HTMLCanvasElement;

type SpriteLike = {
  palette: string[];
  frames: Record<AnimationName, number[][][]>;
};

const SPRITE_SIZE = 32;
const DEFAULT_SCALES = [1.5, 3, 8];
const cache = new Map<string, CachedCanvas>();
let initialized = false;

function createCanvas(width: number, height: number): CachedCanvas {
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(width, height);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

function get2DContext(
  canvas: CachedCanvas
): CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D {
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
  if (!ctx) {
    throw new Error('Unable to acquire 2D context for sprite cache.');
  }
  return ctx;
}

function normalizeCharacter(character: string): string {
  return character.toLowerCase();
}

function makeKey(
  character: string,
  animation: AnimationName,
  frameIndex: number,
  scale: number,
  mirror: boolean
): string {
  return `${normalizeCharacter(character)}-${animation}-${frameIndex}-${scale}-${mirror}`;
}

function renderFrame(
  character: string,
  animation: AnimationName,
  frameIndex: number,
  scale: number,
  mirror: boolean
): CachedCanvas {
  const normalized = normalizeCharacter(character);

  const imageSprite = getImageSprite(normalized);
  if (imageSprite && (animation === 'idle' || animation === 'victory')) {
    const targetSize = Math.round(SPRITE_SIZE * scale);
    const canvas = createCanvas(targetSize, targetSize);
    const ctx = get2DContext(canvas);
    ctx.imageSmoothingEnabled = false;

    if (mirror) {
      ctx.save();
      ctx.scale(-1, 1);
      ctx.translate(-targetSize, 0);
    }

    ctx.drawImage(imageSprite, 0, 0, targetSize, targetSize);

    if (mirror) {
      ctx.restore();
    }

    return canvas;
  }

  const sprite = SPRITE_REGISTRY[normalized] as SpriteLike | undefined;
  if (!sprite) {
    throw new Error(`Unknown sprite character: ${character}`);
  }

  const frames = sprite.frames[animation];
  const safeIndex = ((frameIndex % frames.length) + frames.length) % frames.length;
  const frame = frames[safeIndex];

  const size = Math.round(SPRITE_SIZE * scale);
  const canvas = createCanvas(size, size);
  const ctx = get2DContext(canvas);
  drawSprite(ctx, frame, sprite.palette, 0, 0, scale, mirror);
  return canvas;
}

function ensureCached(
  character: string,
  animation: AnimationName,
  frameIndex: number,
  scale: number,
  mirror = false
): CachedCanvas {
  const key = makeKey(character, animation, frameIndex, scale, mirror);
  const existing = cache.get(key);
  if (existing) {
    return existing;
  }

  const rendered = renderFrame(character, animation, frameIndex, scale, mirror);
  cache.set(key, rendered);
  return rendered;
}

export function initSpriteCache(): void {
  if (initialized) {
    return;
  }

  for (const [character, sprite] of Object.entries(SPRITE_REGISTRY) as Array<[string, SpriteLike]>) {
    for (const animation of Object.keys(sprite.frames) as AnimationName[]) {
      const frames = sprite.frames[animation];
      for (let frame = 0; frame < frames.length; frame += 1) {
        for (const scale of DEFAULT_SCALES) {
          ensureCached(character, animation, frame, scale, false);
          ensureCached(character, animation, frame, scale, true);
        }
      }
    }
  }

  initialized = true;
}

export function reinitSpriteCache(): void {
  cache.clear();
  initialized = false;
  initSpriteCache();
}

export function getSpriteFrame(
  character: string,
  animation: AnimationName,
  frameIndex: number,
  scale: number,
  mirror = false
): CachedCanvas {
  return ensureCached(character, animation, frameIndex, scale, mirror);
}
