import { useEffect, useState } from 'react';
import { audioSynth } from '../audio/synthesizer';
import { getAnimationSpeed, setAnimationSpeed } from '../animation/ticker';
import type { Difficulty } from '../engine/ai';

interface SettingsOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onReset: () => void;
  gameMode: '1P' | '2P';
  onGameModeChange: (mode: '1P' | '2P') => void;
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
}

export function SettingsOverlay({
  isOpen,
  onClose,
  onReset,
  gameMode,
  onGameModeChange,
  difficulty,
  onDifficultyChange,
}: SettingsOverlayProps): JSX.Element | null {
  const [volume, setVolume] = useState(50);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    setSpeed(getAnimationSpeed());
  }, []);

  if (!isOpen) {
    return null;
  }

  const applyVolume = (nextVolume: number): void => {
    setVolume(nextVolume);
    audioSynth.setVolume(nextVolume / 100);
  };

  const applySpeed = (nextSpeed: number): void => {
    setSpeed(nextSpeed);
    setAnimationSpeed(nextSpeed);
  };

  const handleReset = (): void => {
    const approved = window.confirm('Reset game state?');
    if (!approved) {
      return;
    }
    onReset();
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 50,
      }}
      onClick={onClose}
    >
      <section
        style={{
          width: 420,
          maxWidth: 'calc(100vw - 24px)',
          border: '4px solid var(--border-hard)',
          background: 'var(--surface-charcoal)',
          padding: 16,
          position: 'relative',
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close settings"
          style={{
            position: 'absolute',
            right: 8,
            top: 8,
            border: '2px solid var(--border-hard)',
            width: 28,
            height: 28,
            background: 'transparent',
            color: 'var(--text-white)',
            cursor: 'pointer',
            fontWeight: 700,
          }}
        >
          X
        </button>

        <h2 style={{ marginBottom: 12, letterSpacing: 1 }}>SETTINGS</h2>

        <label htmlFor="sfx-volume" style={{ display: 'block', marginBottom: 6 }}>
          SFX VOLUME: {volume}%
        </label>
        <input
          id="sfx-volume"
          type="range"
          min={0}
          max={100}
          value={volume}
          onChange={(event) => applyVolume(Number(event.target.value))}
          style={{ width: '100%', marginBottom: 16 }}
        />

        <fieldset style={{ border: '2px solid var(--border-hard)', padding: 8, marginBottom: 16 }}>
          <legend>GAME MODE</legend>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['1P', '2P'] as const).map((mode) => {
              const selected = gameMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onGameModeChange(mode)}
                  style={{
                    padding: '6px 10px',
                    border: '2px solid var(--border-hard)',
                    background: selected ? 'var(--ash-blue)' : 'transparent',
                    color: 'var(--text-white)',
                    cursor: 'pointer',
                  }}
                >
                  {mode}
                </button>
              );
            })}
          </div>
        </fieldset>

        {gameMode === '1P' ? (
          <fieldset style={{ border: '2px solid var(--border-hard)', padding: 8, marginBottom: 16 }}>
            <legend>DIFFICULTY</legend>
            <div style={{ display: 'flex', gap: 8 }}>
              {(['EASY', 'MEDIUM', 'HARD'] as const).map((option) => {
                const selected = difficulty === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => onDifficultyChange(option)}
                    style={{
                      padding: '6px 10px',
                      border: '2px solid var(--border-hard)',
                      background: selected ? 'var(--volt-green)' : 'transparent',
                      color: 'var(--text-white)',
                      cursor: 'pointer',
                    }}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ) : null}

        <fieldset style={{ border: '2px solid var(--border-hard)', padding: 8, marginBottom: 16 }}>
          <legend>ANIMATION SPEED</legend>
          <div style={{ display: 'flex', gap: 8 }}>
            {[0.5, 1, 2].map((option) => {
              const selected = speed === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => applySpeed(option)}
                  style={{
                    padding: '6px 10px',
                    border: '2px solid var(--border-hard)',
                    background: selected ? 'var(--ash-blue)' : 'transparent',
                    color: 'var(--text-white)',
                    cursor: 'pointer',
                  }}
                >
                  {option}x
                </button>
              );
            })}
          </div>
        </fieldset>

        <button
          type="button"
          onClick={handleReset}
          style={{
            border: '2px solid var(--border-hard)',
            background: 'var(--rocket-red)',
            color: 'var(--text-white)',
            padding: '8px 12px',
            cursor: 'pointer',
            fontWeight: 700,
          }}
        >
          RESET GAME
        </button>
      </section>
    </div>
  );
}
