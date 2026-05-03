export interface IdleConfig {
  frameCount: number;
  frameDuration: number;
}

export const IDLE_CONFIGS: Record<string, IdleConfig> = {
  ASH: { frameCount: 2, frameDuration: 600 },
  MISTY: { frameCount: 2, frameDuration: 1200 },
  CHARIZARD: { frameCount: 3, frameDuration: 250 },
  SQUIRTLE: { frameCount: 2, frameDuration: 2000 },
  BULBASAUR: { frameCount: 2, frameDuration: 1500 },
  PIKACHU: { frameCount: 2, frameDuration: 1800 },
  JAMES: { frameCount: 2, frameDuration: 1000 },
  JESSIE: { frameCount: 2, frameDuration: 1000 },
  WOBBUFFET: { frameCount: 2, frameDuration: 800 },
  ARBOK: { frameCount: 2, frameDuration: 1500 },
  WEEZING: { frameCount: 2, frameDuration: 1000 },
  MEOWTH: { frameCount: 2, frameDuration: 2000 },
};

const DEFAULT_IDLE: IdleConfig = { frameCount: 2, frameDuration: 1000 };

export function getIdleFrame(character: string, elapsedMs: number): number {
  const config = IDLE_CONFIGS[character.toUpperCase()] ?? DEFAULT_IDLE;
  const totalCycle = config.frameCount * config.frameDuration;

  if (totalCycle <= 0) {
    return 0;
  }

  const cycleTime = ((elapsedMs % totalCycle) + totalCycle) % totalCycle;
  return Math.floor(cycleTime / config.frameDuration) % config.frameCount;
}
