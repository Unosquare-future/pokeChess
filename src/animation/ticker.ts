let speedMultiplier = 1.0;

export function setAnimationSpeed(s: number): void {
  speedMultiplier = s;
}

export function getAnimationSpeed(): number {
  return speedMultiplier;
}

export function startTicker(callback: (dt: number) => void): () => void {
  let lastTime = 0;
  let animId = 0;

  const tick = (time: number): void => {
    if (lastTime === 0) {
      lastTime = time;
    }

    const dt = (time - lastTime) * speedMultiplier;
    lastTime = time;
    callback(dt);
    animId = requestAnimationFrame(tick);
  };

  animId = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(animId);
}
