// Misty – QUEEN for Team Ash
// Chibi pixel art: orange side-ponytail, yellow tank top, red suspenders

type Frame = number[][];
type Sprite = {
  palette: string[];
  frames: { idle: Frame[]; attack: Frame[]; faint: Frame[]; victory: Frame[] };
};

// 0=transparent 1=black 2=orange(hair) 3=yellow(top) 4=skin 5=white 6=red(suspenders)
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
.....................11.........
..........1111......1221........
.........122221....12221........
........12222221..122221........
........12222221.1222221........
.......1222222211222221.........
.......12222222222221...........
.......12222222222221...........
.......12222222222221...........
........1222222222221...........
.......14442244422221...........
.......14451145414221...........
.......14411114414221...........
.......144444444.221............
........1444144.121.............
........14444441.1..............
.........144441.................
.........1.44.1.................
........16613661................
.......1663136631...............
.......1333133331...............
.......1333443331...............
........133344331...............
........133344331...............
.........1344431................
..........13331.................
..........141141................
.........11...11................
................................
................................
`;

const idle2 = clone(idle1);
// Ponytail sway: shift top-right hair 1px
idle2[2][22] = 2; idle2[3][23] = 2;

const atk0 = shift(idle1, 1, 0);
const atk1 = shift(idle1, 2, 0);
const atk2 = (() => {
  const f = shift(idle1, 2, -1);
  for (let x = 24; x < 29; x++) { f[16][x] = 3; f[17][x] = 3; }
  return f;
})();
const atk3 = (() => {
  const f = clone(atk2);
  // Water spiral
  for (let x = 26; x < 31; x++) { f[15][x] = 3; f[16][x] = 5; f[17][x] = 3; }
  return f;
})();
const atk4 = clone(atk3);
const atk5 = shift(idle1, 2, 0);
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
vic[19][7] = 4; vic[18][7] = 4;
vic[19][22] = 4; vic[18][22] = 4;

export const mistySprite: Sprite = {
  palette: ['transparent', '#000000', '#FF8C00', '#F5D442', '#FFD5B4', '#FFFFFF', '#E53935'],
  frames: {
    idle: [idle1, idle2],
    attack: [atk0, atk1, atk2, atk3, atk4, atk5, atk6, atk7],
    faint: [faint0, faint1, faint2],
    victory: [vic],
  },
};
