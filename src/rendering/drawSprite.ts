type SpriteContext = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export function drawSprite(
  ctx: SpriteContext,
  spriteData: number[][],
  palette: string[],
  x: number,
  y: number,
  scale: number,
  mirror = false
): void {
  const draw = (): void => {
    for (let row = 0; row < spriteData.length; row += 1) {
      const rowData = spriteData[row];
      for (let col = 0; col < rowData.length; col += 1) {
        const paletteIndex = rowData[col];
        if (paletteIndex === 0) continue;

        const color = palette[paletteIndex];
        if (!color || color === 'transparent') continue;

        ctx.fillStyle = color;
        ctx.fillRect(x + col * scale, y + row * scale, scale, scale);
      }
    }
  };

  if (!mirror) {
    draw();
    return;
  }

  ctx.save();
  ctx.scale(-1, 1);
  ctx.translate(-2 * x - 32 * scale, 0);
  draw();
  ctx.restore();
}
