// Wobbuffet – ROOK for Team Rocket
// Chibi pixel art: tall blue cylinder body, squinty eyes, big smile, flipper arms

type Frame = number[][];
type Sprite = {
  palette: string[];
  frames: { idle: Frame[]; attack: Frame[]; faint: Frame[]; victory: Frame[] };
};

// 0=transparent 1=black 2=blue(body) 3=darkblue(tail) 4=pink(mouth) 5=white(eyes) 6=lightblue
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
........1222222221..............
........1222222221..............
........1222222221..............
........1211112221..............
........1255512221..............
........1222222221..............
........1244444221..............
........1224442221..............
........1222222221..............
.........12222221...............
.......121222221211.............
......12.12222212.21............
......12..1222212..21...........
.......1..12222.1..1............
..........122221................
..........122221................
..........122221................
..........122221................
..........122221................
...........12221................
...........1221.................
...........1111.................
................................
................................
................................
`;

const idle2 = shift(idle1, 1, 0); // Wobble right
const idle3 = shift(idle1, -1, 0); // Wobble left (not used, keeping 2 frames)

const atk0 = clone(idle1);
const atk1 = (() => {
  const f = clone(idle1);
  // White glow starts
  for (let y = 4; y < 16; y++)
    for (let x = 9; x < 19; x++)
      if (f[y][x] === 2) f[y][x] = 6;
  return f;
})();
const atk2 = (() => {
  const f = clone(idle1);
  // Full glow
  for (let y = 3; y < 17; y++)
    for (let x = 8; x < 20; x++)
      if (f[y][x] === 2) f[y][x] = 5;
  return f;
})();
const atk3 = (() => {
  const f = shift(idle1, 3, 0); // Headbutt forward
  return f;
})();
const atk4 = shift(idle1, 5, 0);
const atk5 = shift(idle1, 3, 0);
const atk6 = shift(idle1, 1, 0);
const atk7 = clone(idle1);

const faint0 = shift(idle1, 0, 2);
const faint1 = shift(idle1, -1, 4);
const faint2 = (() => {
  const f: Frame = Array.from({ length: 32 }, () => new Array(32).fill(0));
  for (let x = 8; x < 22; x++) { f[28][x] = 2; f[29][x] = 1; }
  for (let x = 10; x < 20; x++) f[27][x] = 2;
  return f;
})();

const vic = clone(idle1);
// Salute - arm up
vic[6][7] = 2; vic[5][7] = 2; vic[4][7] = 2;
vic[6][20] = 2; vic[5][20] = 2; vic[4][20] = 2;

export const wobbuffetSprite: Sprite = {
  palette: ['transparent', '#000000', '#4FC3F7', '#1A237E', '#E91E63', '#FFFFFF', '#B3E5FC'],
  frames: {
    idle: [idle1, idle2],
    attack: [atk0, atk1, atk2, atk3, atk4, atk5, atk6, atk7],
    faint: [faint0, faint1, faint2],
    victory: [vic, idle1],
  },
};
