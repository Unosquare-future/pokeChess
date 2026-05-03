import { BOARD_SIZE, COLORS } from '../constants';
import { SPRITE_REGISTRY } from '../sprites';
import type { CharacterName, Team } from '../types';
import { ATTACK_MAP } from './attacks';
import { chevronWipe, createParticles, drawParticles, shakeCamera, updateParticles, type Particle } from './effects';
import { drawSprite } from '../rendering/drawSprite';
import { drawPixelText } from '../rendering/pixelText';
import { getSpriteFrame } from '../rendering/spriteCache';

export type BattlePhase = 'INTRO' | 'ACTIVE' | 'OUTRO' | 'DONE';

export interface BattleState {
  phase: BattlePhase;
  elapsed: number;
  attacker: {
    character: string;
    team: string;
    x: number;
    y: number;
    scale: number;
    animFrame: number;
  };
  defender: {
    character: string;
    team: string;
    x: number;
    y: number;
    scale: number;
    animFrame: number;
    hp: number;
    isHit: boolean;
    isFainted: boolean;
  };
  particles: Particle[];
  cameraShake: { intensity: number; duration: number; elapsed: number } | null;
  skipRequested: boolean;
  banner: { text: string; visible: boolean; y: number } | null;
}

const INTRO_MS = 1500;
const ACTIVE_MS = 3000;
const OUTRO_MS = 1000;
const ATTACK_START_MS = 900;
const TAP_TO_SKIP_MS = 2000;
const FRAME_12FPS = 1000 / 12;

const LEFT_X = 220;
const RIGHT_X = 548;
const BASE_Y = 520;

const HIT_AT_MS: Record<string, number> = {
  PIKACHU: 600,
  CHARIZARD: 700,
  SQUIRTLE: 500,
  BULBASAUR: 600,
  MISTY: 900,
  ASH: 700,
  MEOWTH: 300,
  ARBOK: 500,
  WEEZING: 800,
  WOBBUFFET: 1000,
  JESSIE: 600,
  JAMES: 700,
};

const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * clamp01(t);
const easeOutCubic = (t: number): number => 1 - Math.pow(1 - clamp01(t), 3);
const easeInCubic = (t: number): number => Math.pow(clamp01(t), 3);
const easeOutBack = (t: number): number => {
  const x = clamp01(t);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

function normCharacter(character: string): string {
  return character.toLowerCase();
}

function teamColor(team: string): string {
  return team === 'ASH' ? COLORS.ashBlue : COLORS.rocketRed;
}

function safePixelText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, scale: number): void {
  try {
    (drawPixelText as unknown as (...args: unknown[]) => void)(ctx, text, x, y, color, scale);
  } catch {
    ctx.fillStyle = color;
    ctx.font = `${Math.max(10, scale * 6)}px monospace`;
    ctx.fillText(text, x, y + Math.max(10, scale * 6));
  }
}

function safeDrawCharacter(
  ctx: CanvasRenderingContext2D,
  character: string,
  animation: 'idle' | 'attack' | 'faint' | 'victory',
  frameIndex: number,
  x: number,
  y: number,
  scale: number,
  mirror: boolean,
): void {
  try {
    const frame = (getSpriteFrame as unknown as (...args: unknown[]) => unknown)(
      character,
      animation,
      frameIndex,
      scale,
      mirror,
    );
    if (
      frame &&
      typeof frame === 'object' &&
      'width' in frame &&
      'height' in frame
    ) {
      ctx.drawImage(frame as CanvasImageSource, Math.round(x), Math.round(y));
      return;
    }
  } catch {
    // Fallback below.
  }

  const sprite = SPRITE_REGISTRY[normCharacter(character)];
  if (!sprite) {
    ctx.fillStyle = teamColor(character);
    ctx.fillRect(Math.round(x), Math.round(y), 32 * scale, 32 * scale);
    return;
  }

  const frames = sprite.frames[animation] ?? sprite.frames.idle;
  const safeIndex = ((frameIndex % frames.length) + frames.length) % frames.length;
  try {
    (drawSprite as unknown as (...args: unknown[]) => void)(ctx, frames[safeIndex], sprite.palette, Math.round(x), Math.round(y), scale, mirror);
  } catch {
    ctx.fillStyle = sprite.palette[1] ?? '#999';
    ctx.fillRect(Math.round(x), Math.round(y), 32 * scale, 32 * scale);
  }
}

function drawBackground(ctx: CanvasRenderingContext2D, canvasSize: number): void {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, canvasSize, canvasSize);

  ctx.fillStyle = '#23233d';
  for (let y = 0; y < canvasSize; y += 16) {
    for (let x = 0; x < canvasSize; x += 16) {
      ctx.fillRect(x + ((y / 16) % 2) * 2, y, 2, 2);
    }
  }

  const platY = BASE_Y + 90;
  ctx.fillStyle = '#4a4a6a';
  ctx.fillRect(110, platY + 22, 220, 26);
  ctx.fillRect(438, platY + 22, 220, 26);
  ctx.fillStyle = '#6e6e8e';
  ctx.fillRect(96, platY, 248, 24);
  ctx.fillRect(424, platY, 248, 24);

  ctx.fillStyle = '#7d7da0';
  for (let i = 0; i < 16; i += 1) {
    ctx.fillRect(108 + i * 14, platY + (i % 3) * 3, 6, 3);
    ctx.fillRect(436 + i * 14, platY + ((i + 1) % 3) * 3, 6, 3);
  }
}

function drawBanner(ctx: CanvasRenderingContext2D, text: string, y: number, color: string, canvasSize: number): void {
  const width = canvasSize - 120;
  const x = 60;
  ctx.fillStyle = '#2d2d44';
  ctx.fillRect(x, Math.round(y), width, 72);
  ctx.fillStyle = color;
  ctx.fillRect(x, Math.round(y), width, 4);
  ctx.fillRect(x, Math.round(y + 68), width, 4);
  ctx.fillRect(x, Math.round(y), 4, 72);
  ctx.fillRect(x + width - 4, Math.round(y), 4, 72);
  safePixelText(ctx, text, x + 18, Math.round(y + 24), COLORS.textWhite, 3);
}

function applyHitAndHpEffects(state: BattleState, previousElapsed: number): BattleState {
  const key = state.attacker.character.toUpperCase();
  const hitAt = HIT_AT_MS[key] ?? 600;
  const hitTime = ATTACK_START_MS + hitAt;

  let next = state;
  if (!state.defender.isHit && previousElapsed < hitTime && state.elapsed >= hitTime) {
    const attackDef = ATTACK_MAP[key];
    const shakeDef = attackDef?.cameraShake ?? { intensity: 3, duration: 220 };
    next = {
      ...next,
      defender: { ...next.defender, isHit: true },
      cameraShake: { intensity: shakeDef.intensity, duration: shakeDef.duration, elapsed: 0 },
      particles: [
        ...next.particles,
        ...createParticles('spark', next.defender.x + 120, next.defender.y + 90, 12, '#f5f5f5'),
      ],
    };
  }

  if (next.defender.isHit) {
    const hitElapsed = Math.max(0, next.elapsed - hitTime);

    let hp = next.defender.hp;
    if (hitElapsed <= 600) {
      hp = Math.round(100 * (1 - clamp01(hitElapsed / 600)));
    } else {
      hp = 0;
    }

    let isFainted = next.defender.isFainted;
    if (hitElapsed >= 900) {
      isFainted = true;
    }

    next = {
      ...next,
      defender: {
        ...next.defender,
        hp,
        isFainted,
      },
    };
  }

  return next;
}

export function createBattleState(
  attackerChar: string,
  attackerTeam: string,
  defenderChar: string,
  defenderTeam: string,
): BattleState {
  return {
    phase: 'INTRO',
    elapsed: 0,
    attacker: {
      character: attackerChar as CharacterName,
      team: attackerTeam as Team,
      x: -300,
      y: BASE_Y - 256,
      scale: 8,
      animFrame: 0,
    },
    defender: {
      character: defenderChar as CharacterName,
      team: defenderTeam as Team,
      x: BOARD_SIZE + 40,
      y: BASE_Y - 256,
      scale: 8,
      animFrame: 0,
      hp: 100,
      isHit: false,
      isFainted: false,
    },
    particles: [],
    cameraShake: null,
    skipRequested: false,
    banner: {
      text: `WILD ${defenderChar.toUpperCase()} APPEARED!`,
      visible: true,
      y: -90,
    },
  };
}

export function requestSkip(state: BattleState): BattleState {
  return { ...state, skipRequested: true };
}

export function updateBattle(state: BattleState, dt: number): BattleState {
  if (state.phase === 'DONE') {
    return state;
  }

  const delta = Math.max(0, dt);
  const previousElapsed = state.elapsed;
  let elapsed = state.elapsed + delta;

  let next: BattleState = {
    ...state,
    elapsed,
    attacker: { ...state.attacker },
    defender: { ...state.defender },
    banner: state.banner ? { ...state.banner } : null,
    particles: updateParticles(state.particles, delta),
    cameraShake: state.cameraShake
      ? {
          ...state.cameraShake,
          elapsed: state.cameraShake.elapsed + delta,
        }
      : null,
  };

  if (next.cameraShake && next.cameraShake.elapsed >= next.cameraShake.duration) {
    next.cameraShake = null;
  }

  next.attacker.animFrame = Math.floor(elapsed / FRAME_12FPS);
  next.defender.animFrame = Math.floor(elapsed / FRAME_12FPS);

  if (next.phase === 'INTRO') {
    if (elapsed >= 600 && elapsed <= 1100) {
      const t = easeOutBack((elapsed - 600) / 500);
      next.attacker.x = lerp(-300, LEFT_X - 128, t);
      next.defender.x = lerp(BOARD_SIZE + 40, RIGHT_X - 128, t);

      if (previousElapsed < 1080 && elapsed >= 1080) {
        next.particles = [
          ...next.particles,
          ...createParticles('dust', LEFT_X + 40, BASE_Y + 84, 12, '#9a8f85'),
          ...createParticles('dust', RIGHT_X + 40, BASE_Y + 84, 12, '#9a8f85'),
        ];
        next.cameraShake = { intensity: 3, duration: 120, elapsed: 0 };
      }
    } else if (elapsed > 1100) {
      next.attacker.x = LEFT_X - 128;
      next.defender.x = RIGHT_X - 128;
    }

    if (next.banner) {
      if (elapsed >= 1100 && elapsed <= 1500) {
        const t = easeOutCubic((elapsed - 1100) / 400);
        next.banner.y = lerp(-90, 40, t);
      } else if (elapsed > 1500) {
        next.banner.y = 40;
      }
    }

    if (elapsed >= INTRO_MS) {
      next.phase = 'ACTIVE';
      next.elapsed = 0;
      next.banner = {
        text: `${next.attacker.character.toUpperCase()} USED ${ATTACK_MAP[next.attacker.character.toUpperCase()]?.name ?? 'ATTACK'}!`,
        visible: true,
        y: -90,
      };
    }

    return next;
  }

  if (next.phase === 'ACTIVE') {
    if (next.skipRequested && elapsed >= TAP_TO_SKIP_MS) {
      next.phase = 'OUTRO';
      next.elapsed = 0;
      next.defender.hp = 0;
      next.defender.isHit = true;
      next.defender.isFainted = true;
      return next;
    }

    next = applyHitAndHpEffects(next, previousElapsed);

    if (elapsed >= ACTIVE_MS || (next.defender.isFainted && elapsed >= 2400)) {
      next.phase = 'OUTRO';
      next.elapsed = 0;
      next.banner = { text: 'DEFEATED', visible: true, y: 300 };
    }

    return next;
  }

  if (next.phase === 'OUTRO') {
    if (elapsed >= OUTRO_MS) {
      next.phase = 'DONE';
      next.elapsed = 0;
      next.banner = null;
    }
    return next;
  }

  return next;
}

export function renderBattle(ctx: CanvasRenderingContext2D, state: BattleState, canvasSize: number): void {
  const size = canvasSize || BOARD_SIZE;
  ctx.clearRect(0, 0, size, size);

  let offsetX = 0;
  let offsetY = 0;
  if (state.cameraShake) {
    const shake = shakeCamera(ctx, state.cameraShake.intensity, state.cameraShake.elapsed, state.cameraShake.duration);
    if (shake) {
      offsetX = shake.offsetX;
      offsetY = shake.offsetY;
    }
  }

  ctx.save();
  ctx.translate(Math.round(offsetX), Math.round(offsetY));

  drawBackground(ctx, size);

  const attackerAnim: 'idle' | 'attack' | 'faint' | 'victory' = state.phase === 'OUTRO' ? 'victory' : state.phase === 'ACTIVE' ? 'attack' : 'idle';
  const defenderAnim: 'idle' | 'attack' | 'faint' | 'victory' = state.defender.isFainted ? 'faint' : 'idle';

  let defenderY = state.defender.y;
  let defenderAlpha = 1;
  if (state.phase === 'ACTIVE' && state.defender.isFainted) {
    const hitAt = ATTACK_START_MS + (HIT_AT_MS[state.attacker.character.toUpperCase()] ?? 600);
    const faintStart = hitAt + 900;
    const t = clamp01((state.elapsed - faintStart) / 500);
    defenderY = lerp(state.defender.y, state.defender.y + 140, easeInCubic(t));
    defenderAlpha = 1 - t;
  }

  safeDrawCharacter(
    ctx,
    state.attacker.character,
    attackerAnim,
    state.attacker.animFrame,
    state.attacker.x,
    state.attacker.y,
    state.attacker.scale,
    false,
  );

  ctx.save();
  ctx.globalAlpha = defenderAlpha;
  safeDrawCharacter(
    ctx,
    state.defender.character,
    defenderAnim,
    state.defender.animFrame,
    state.defender.x,
    defenderY,
    state.defender.scale,
    true,
  );
  ctx.restore();

  drawParticles(ctx, state.particles);

  if (state.phase === 'INTRO' && state.elapsed <= 200) {
    chevronWipe(ctx, 'in', teamColor(state.attacker.team), state.elapsed, 200, size);
  }

  if (state.phase === 'ACTIVE') {
    const hpFade = clamp01(state.elapsed / 300);
    ctx.save();
    ctx.globalAlpha = hpFade;

    ctx.fillStyle = '#000';
    ctx.fillRect(80, 90, 260, 36);
    ctx.fillRect(size - 340, 90, 260, 36);
    ctx.fillStyle = teamColor(state.attacker.team);
    ctx.fillRect(80, 90, 260, 4);
    ctx.fillRect(size - 340, 90, 260, 4);
    ctx.fillStyle = '#4caf50';
    ctx.fillRect(size - 332, 98, Math.round((state.defender.hp / 100) * 244), 20);
    ctx.fillRect(88, 98, 244, 20);

    ctx.restore();

    if (state.banner?.visible) {
      const slideIn = clamp01(state.elapsed / 300);
      const holdEnd = 900;
      const y = state.elapsed < holdEnd
        ? lerp(-90, 24, easeOutCubic(slideIn))
        : lerp(24, -90, clamp01((state.elapsed - holdEnd) / 300));
      drawBanner(ctx, state.banner.text, y, teamColor(state.attacker.team), size);
    }

    const atkKey = state.attacker.character.toUpperCase();
    const atk = ATTACK_MAP[atkKey];
    if (atk && state.elapsed >= ATTACK_START_MS) {
      const localElapsed = state.elapsed - ATTACK_START_MS;
      const attackResult = atk.fn(
        ctx,
        state.attacker.x + 156,
        state.attacker.y + 220,
        state.defender.x + 110,
        defenderY + 180,
        localElapsed,
        state.attacker.scale,
      );

      if (attackResult.particles?.length) {
        drawParticles(ctx, attackResult.particles);
      }
    }

    if (state.defender.isHit) {
      const hitAt = ATTACK_START_MS + (HIT_AT_MS[atkKey] ?? 600);
      const hitElapsed = Math.max(0, state.elapsed - hitAt);

      if (hitElapsed <= 600) {
        const pulse = hitElapsed <= 33 ? true : Math.floor(hitElapsed / 80) % 2 === 0;
        if (pulse) {
          ctx.fillStyle = 'rgba(255,255,255,0.35)';
          ctx.fillRect(state.defender.x, defenderY, 32 * state.defender.scale, 32 * state.defender.scale);
        }
      }

      if (hitElapsed <= 800) {
        const rise = easeOutCubic(clamp01(hitElapsed / 800));
        const bounce = Math.sin(clamp01(hitElapsed / 800) * Math.PI) * 6;
        safePixelText(
          ctx,
          '-42',
          state.defender.x + 70,
          defenderY - 20 - rise * 24 - bounce,
          COLORS.damageYellow,
          4,
        );
      }

      if (state.defender.hp <= 0 && hitElapsed <= 900) {
        const shake = Math.floor(hitElapsed / 40) % 2 === 0 ? -2 : 2;
        ctx.fillStyle = 'rgba(255,0,0,0.35)';
        ctx.fillRect(size - 340 + shake, 90, 260, 36);
      }

      if (state.defender.isFainted && hitElapsed >= 900 && hitElapsed <= 1300) {
        const stampT = clamp01((hitElapsed - 900) / 200);
        const stampScale = lerp(8, 1, easeOutCubic(stampT));
        ctx.save();
        ctx.translate(size / 2, size / 2 - 60);
        ctx.scale(stampScale, stampScale);
        drawBanner(ctx, 'DEFEATED', -36, COLORS.rocketRed, 220);
        ctx.restore();
      }
    }

    if (state.elapsed >= TAP_TO_SKIP_MS) {
      safePixelText(ctx, 'TAP TO SKIP', size - 220, size - 60, COLORS.textMuted, 2);
    }
  }

  if (state.phase === 'OUTRO') {
    safePixelText(ctx, `${state.attacker.character.toUpperCase()} WINS!`, 240, 40, COLORS.textWhite, 3);
    if (state.elapsed <= 400) {
      chevronWipe(ctx, 'out', teamColor(state.attacker.team), state.elapsed, 400, size);
    }
  }

  ctx.restore();
}
