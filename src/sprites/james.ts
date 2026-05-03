// James – KING for Team Rocket
// Chibi pixel art: lavender hair, white Team Rocket uniform with red R

type Frame = number[][];
type Sprite = {
  palette: string[];
  frames: { idle: Frame[]; attack: Frame[]; faint: Frame[]; victory: Frame[] };
};

// 0=transparent 1=black 2=lavender(hair) 3=white(uniform) 4=red(R) 5=skin 6=blue(boots)
const P = (s: TemplateStringsArray): Frame =>
  s[0].trim().split('\n').map(r => {
    const row = r.trim();
    const out: number[] = [];
    for (let i = 0; i < 32; i++) out.push(i < row.length ? (row[i] === '.' ? 0 : +row[i]) : 0);
    return out;
  });

const clone = (f: Frame): Frame => f.map(r => [...r]);
const shift = (f: Frame, dx: number, dy: number): Frame => {
  const n: Frame = Array.from({ length: 32 }, () => new Array(32).fill(0));
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && nx < 32 && ny >= 0 && ny < 32) n[ny][nx] = f[y][x];
    }
  return n;
};

const idle1 = P`
................................
................................
................................
...........11111................
..........1222221...............
.........122222221..............
.........122222221..............
........12222222221.............
........12222222221.............
.......155522225521.............
.......15555555551..............
.......15515515551..............
.......15115115151..............
.......15555555551..............
........155555551...............
........155555551...............
.........155551.................
.........1.551..................
........13315331................
.......1333153331...............
.......1334414331...............
.......1334414331...............
........133443.1................
........133443.1................
.........13331..................
.........133331.................
..........161161................
.........11...11................
................................
................................
................................
................................
`;

const idle2 = clone(idle1);
// Hair sway 1px
idle2[4][9] = 2; idle2[5][8] = 2;

const atk0 = shift(idle1, 1, 0);
const atk1 = shift(idle1, 2, 0);
const atk2 = (() => {
  const f = shift(idle1, 2, 0);
  // Rose appears
  f[16][23] = 5; f[15][24] = 4; f[16][24] = 4; f[17][24] = 4; f[16][25] = 4;
  return f;
})();
const atk3 = (() => {
  const f = shift(idle1, 1, 0);
  // Rose in flight (arc)
  f[12][25] = 4; f[11][26] = 4; f[12][26] = 4; f[13][26] = 4; f[12][27] = 4;
  return f;
})();
const atk4 = (() => {
  const f = shift(idle1, 1, 0);
  // Rose impact burst
  for (let dx = -1; dx <= 1; dx++)
    for (let dy = -1; dy <= 1; dy++)
      f[13 + dy][28 + dx] = 4;
  return f;
})();
const atk5 = clone(atk4);
const atk6 = shift(idle1, 1, 0);
const atk7 = clone(idle1);

const faint0 = shift(idle1, 0, 2);
const faint1 = shift(idle1, -1, 5);
const faint2 = (() => {
  const f: Frame = Array.from({ length: 32 }, () => new Array(32).fill(0));
  for (let x = 8; x < 24; x++) { f[28][x] = 3; f[29][x] = 1; }
  for (let x = 10; x < 22; x++) f[27][x] = 2;
  return f;
})();

const vic = clone(idle1);
// Hair flip + rose
vic[3][10] = 2; vic[3][11] = 2;
vic[16][10] = 4; vic[15][10] = 2;

export const jamesSprite: Sprite = {
  palette: ['transparent', '#000000', '#9C27B0', '#FFFFFF', '#E53935', '#FFD5B4', '#1565C0'],
  frames: {
    idle: [idle1, idle2],
    attack: [atk0, atk1, atk2, atk3, atk4, atk5, atk6, atk7],
    faint: [faint0, faint1, faint2],
    victory: [vic],
  },
};
