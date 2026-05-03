// Bulbasaur – KNIGHT for Team Ash
// Chibi pixel art: green quadruped, dark spots, pink/teal bulb on back

type Frame = number[][];
type Sprite = {
  palette: string[];
  frames: { idle: Frame[]; attack: Frame[]; faint: Frame[]; victory: Frame[] };
};

// 0=transparent 1=black 2=green(body) 3=darkgreen(spots) 4=teal(bulb leaves) 5=pink(bulb center) 6=white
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
................................
...........11111................
..........144441................
.........14454441...............
.........14455441...............
........144554441...............
........14444441................
.......114444411................
......12211111122...............
.....1222222222221..............
.....1222222222221..............
....122222222222221.............
....122262212622221.............
....122211211122221.............
....12222222222221..............
.....1232222222321..............
.....1232222222321..............
......123222223.1...............
......123222223.1...............
.......12322231.................
.......12212221.................
........11.1.11.................
................................
................................
................................
................................
................................
................................
`;

const idle2 = clone(idle1);
// Bulb pulse - slightly larger
idle2[5][14] = 4; idle2[5][15] = 4;
idle2[10][8] = 4;

const atk0 = shift(idle1, 1, 0);
const atk1 = shift(idle1, 2, 0);
const atk2 = (() => {
  const f = shift(idle1, 1, 0);
  // Vine starts
  f[15][24] = 2; f[15][25] = 2; f[16][25] = 2; f[16][26] = 2;
  return f;
})();
const atk3 = (() => {
  const f = shift(idle1, 1, 0);
  // Vine extends (S-curve)
  for (let x = 23; x < 30; x++) {
    const yOff = Math.round(Math.sin((x - 23) * 0.8) * 2);
    f[15 + yOff][x] = 2;
    f[16 + yOff][x] = 2;
  }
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
  for (let x = 8; x < 24; x++) { f[28][x] = 2; f[29][x] = 1; }
  for (let x = 10; x < 22; x++) f[27][x] = 4;
  return f;
})();

const vic = clone(idle1);
// Bulb blooms
vic[5][10] = 5; vic[5][11] = 5; vic[4][12] = 5; vic[4][13] = 5;

export const bulbasaurSprite: Sprite = {
  palette: ['transparent', '#000000', '#4CAF50', '#2E7D32', '#26A69A', '#E91E63', '#FFFFFF'],
  frames: {
    idle: [idle1, idle2],
    attack: [atk0, atk1, atk2, atk3, atk4, atk5, atk6, atk7],
    faint: [faint0, faint1, faint2],
    victory: [vic],
  },
};
