export const PIXEL = 4;
export const SQUARE_SIZE = 96;
export const BOARD_SIZE = 768; // 8 * 96
export const BOARD_RANKS = 8;
export const BOARD_FILES = 8;

export const TOP_BAR_HEIGHT = 64;
export const SHELF_WIDTH = 240;
export const LOG_WIDTH = 280;

export const COLORS = {
  bgOnyx: '#1a1a2e',
  surfaceCharcoal: '#2d2d44',
  borderHard: '#4a4a6a',
  boardLight: '#e8d5b5',
  boardDark: '#b58863',
  ashBlue: '#3d7dca',
  rocketRed: '#e53935',
  voltGreen: '#4caf50',
  voltGreenDim: 'rgba(76, 175, 80, 0.3)',
  damageYellow: '#fdd835',
  textWhite: '#f5f5f5',
  textMuted: '#9e9e9e',
  selectedHighlight: 'rgba(61, 125, 202, 0.4)',
  captureHighlight: 'rgba(229, 57, 53, 0.4)',
} as const;

export const IDLE_FRAME_DURATION = 400; // ms per idle frame
export const MOVE_DURATION = 350; // ms for piece slide
