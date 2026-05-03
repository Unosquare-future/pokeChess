import type { Team } from '../types';

interface TurnIndicatorProps {
  activeTeam: Team;
  aiThinking?: boolean;
}

export function TurnIndicator({ activeTeam, aiThinking = false }: TurnIndicatorProps): JSX.Element {
  const isAsh = activeTeam === 'ASH';
  const text = aiThinking ? 'ROCKET IS THINKING...' : isAsh ? 'TURN: ASH ▶' : "◀ ROCKET'S TURN";

  return (
    <div
      style={{
        marginTop: 8,
        border: '4px solid var(--border-hard)',
        background: 'var(--surface-charcoal)',
        padding: '10px 12px',
        color: isAsh ? 'var(--ash-blue)' : 'var(--rocket-red)',
        fontWeight: 700,
        letterSpacing: 1,
        animation: 'turnPulse 1s steps(2, end) infinite',
      }}
    >
      {text}
    </div>
  );
}
