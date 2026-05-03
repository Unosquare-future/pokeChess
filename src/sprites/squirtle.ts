// Squirtle – BISHOP for Team Ash
// Chibi pixel art: blue turtle, brown shell, Squirtle Squad sunglasses

type Frame = number[][];
type Sprite = {
  palette: string[];
  frames: { idle: Frame[]; attack: Frame[]; faint: Frame[]; victory: Frame[] };
};

// 0=transparent 1=black 2=blue(body) 3=brown(shell) 4=cream(belly) 5=white 6=yellow(shades glint)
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
................................
..........111111................
.........12222221...............
........1222222221..............
........1222222221..............
.......122222222221.............
.......122222222221.............
.......111111111121.............
.......111111111121.............
.......122222222221.............
.......12224442221..............
........122444221...............
........12224421................
.........122221.................
.........1.22.1.................
........12211221................
.......1221..1221...............
.......122133122.1..............
.......122133122.1..............
........12133121................
........12133121................
.........13331..................
.........131131.................
..........1..1..................
................................
................................
................................
................................
................................
`;

const idle2 = clone(idle1);
// Shades glint
idle2[10][11] = 6; idle2[10][15] = 6;

const atk0 = shift(idle1, 1, 0);
const atk1 = shift(idle1, 2, 0);
const atk2 = (() => {
  const f = shift(idle1, 2, -1);
  // Water jet start
  f[13][23] = 2; f[13][24] = 5; f[13][25] = 2;
  return f;
})();
const atk3 = (() => {
  const f = shift(idle1, 2, -1);
  // Water jet full
  for (let x = 22; x < 30; x++) { f[12][x] = 2; f[13][x] = 5; f[14][x] = 2; }
  return f;
})();
const atk4 = clone(atk3);
const atk5 = clone(atk2);
const atk6 = shift(idle1, 1, 0);
const atk7 = clone(idle1);

const faint0 = shift(idle1, 0, 2);
const faint1 = shift(idle1, -1, 5);
const faint2 = (() => {
  const f: Frame = Array.from({ length: 32 }, () => new Array(32).fill(0));
  for (let x = 9; x < 23; x++) { f[28][x] = 3; f[29][x] = 1; }
  for (let x = 11; x < 21; x++) f[27][x] = 2;
  return f;
})();

const vic = clone(idle1);
// Cool pose - shades glint
vic[10][11] = 6; vic[10][12] = 6; vic[10][15] = 6; vic[10][16] = 6;

export const squirtleSprite: Sprite = {
  palette: ['transparent', '#000000', '#4FC3F7', '#8B5E3C', '#F5E6C8', '#FFFFFF', '#F5D442'],
  frames: {
    idle: [idle1, idle2],
    attack: [atk0, atk1, atk2, atk3, atk4, atk5, atk6, atk7],
    faint: [faint0, faint1, faint2],
    victory: [vic],
  },
};
