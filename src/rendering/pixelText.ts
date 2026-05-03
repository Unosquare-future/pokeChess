import { PIXEL_FONT } from '../sprites';

const GLYPH_WIDTH = 5;
const GLYPH_HEIGHT = 7;

export function drawPixelText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  scale: number
): void {
  const upper = text.toUpperCase();
  const spacing = (GLYPH_WIDTH + 1) * scale;

  ctx.save();
  ctx.fillStyle = color;

  for (let index = 0; index < upper.length; index += 1) {
    const char = upper[index];
    const glyph = PIXEL_FONT[char] ?? PIXEL_FONT[' '];
    const baseX = x + index * spacing;

    for (let row = 0; row < GLYPH_HEIGHT; row += 1) {
      for (let col = 0; col < GLYPH_WIDTH; col += 1) {
        if (!glyph[row]?.[col]) continue;
        ctx.fillRect(baseX + col * scale, y + row * scale, scale, scale);
      }
    }
  }

  ctx.restore();
}
