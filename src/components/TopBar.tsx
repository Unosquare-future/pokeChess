import { useEffect, useState, type CSSProperties } from 'react';

interface TopBarProps {
  onHome: () => void;
  onSettings: () => void;
  hasActiveGame?: boolean;
}

const barStyle: CSSProperties = {
  height: 64,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '0 12px',
  background: 'var(--surface-charcoal)',
  border: '4px solid var(--border-hard)',
  borderRadius: 0,
};

const iconButtonStyle: CSSProperties = {
  width: 40,
  height: 40,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'transparent',
  border: '2px solid var(--border-hard)',
  color: 'var(--text-white)',
  cursor: 'pointer',
};

const titleStyle: CSSProperties = {
  fontSize: 22,
  fontWeight: 700,
  letterSpacing: 1,
  textTransform: 'uppercase',
  lineHeight: 1,
};

function HomeIcon(): JSX.Element {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="10" width="16" height="10" fill="currentColor" />
      <rect x="9" y="14" width="6" height="6" fill="var(--surface-charcoal)" />
      <path d="M3 11L12 3L21 11H18L12 6L6 11H3Z" fill="currentColor" />
    </svg>
  );
}

function GearIcon(): JSX.Element {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M10 2h4v3l2 1 3-2 2 3-2 2 1 2h3v4h-3l-1 2 2 2-2 3-3-2-2 1v3h-4v-3l-2-1-3 2-2-3 2-2-1-2H2v-4h3l1-2-2-2 2-3 3 2 2-1V2zm2 7a3 3 0 100 6 3 3 0 000-6z"
      />
    </svg>
  );
}

export function TopBar({ onHome, onSettings, hasActiveGame = true }: TopBarProps): JSX.Element {
  const [compact, setCompact] = useState(window.innerWidth < 600);

  useEffect(() => {
    const handleResize = (): void => {
      setCompact(window.innerWidth < 600);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const handleHome = (): void => {
    if (hasActiveGame) {
      const approved = window.confirm('Reset the current game and return to start position?');
      if (!approved) {
        return;
      }
    }
    onHome();
  };

  return (
    <header style={barStyle}>
      <button type="button" onClick={handleHome} style={iconButtonStyle} aria-label="Reset game">
        <HomeIcon />
      </button>

      <h1 style={titleStyle}>{compact ? 'POKeCHESS' : 'POKeCHESS: PIXEL BATTLE'}</h1>

      <button type="button" onClick={onSettings} style={iconButtonStyle} aria-label="Open settings">
        <GearIcon />
      </button>
    </header>
  );
}
