// Ash Ketchum – KING for Team Ash
// Chibi pixel art: red/white cap, blue vest, brown hair, determined boy

type Frame = number[][];
type Sprite = {
  palette: string[];
  frames: { idle: Frame[]; attack: Frame[]; faint: Frame[]; victory: Frame[] };
};

// 0=transparent 1=black 2=red(cap) 3=blue(vest) 4=skin 5=white 6=brown(hair)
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
...........111111...............
..........12222221..............
.........1222222221.............
.........1225522221.............
........12222222222211..........
........155551111166.1..........
.......1444441..16666.1.........
.......14444441.166661..........
.......145414541166661..........
.......141414141.6661...........
.......14444444116661...........
........14444441.61.............
........144444441...............
.........144444.1...............
.........1.4441.................
........13314413................
.......133314413331.............
.......133344443331.............
.......133344443331.............
........13334443.1..............
........13334443.1..............
.........133443.1...............
..........13331.................
..........131131................
.........11...11................
................................
................................
................................
................................
`;

const idle2 = clone(idle1);
idle2[6][8] = 2; idle2[6][9] = 2;

const atk0 = shift(idle1, 1, 0);
const atk1 = shift(idle1, 2, 0);
const atk2 = (() => {
  const f = shift(idle1, 3, 0);
  f[18][25] = 4; f[18][26] = 4; f[18][27] = 4;
  f[19][27] = 4; f[19][28] = 4;
  return f;
})();
const atk3 = clone(atk2);
const atk4 = (() => {
  const f = clone(atk2);
  f[17][28] = 2; f[17][29] = 2; f[18][28] = 2; f[18][29] = 2;
  return f;
})();
const atk5 = clone(atk3);
const atk6 = shift(idle1, 1, 0);
const atk7 = clone(idle1);

const faint0 = shift(idle1, 0, 2);
const faint1 = shift(idle1, -1, 5);
const faint2 = (() => {
  const f: Frame = Array.from({ length: 32 }, () => new Array(32).fill(0));
  for (let x = 8; x < 24; x++) { f[28][x] = 3; f[29][x] = 1; }
  for (let x = 10; x < 22; x++) f[27][x] = 6;
  f[27][14] = 2; f[27][15] = 2; f[27][16] = 2;
  return f;
})();

const vic = clone(idle1);
vic[16][8] = 4; vic[15][8] = 4; vic[14][8] = 4;
vic[16][23] = 4; vic[15][23] = 4; vic[14][23] = 4;

export const ashSprite: Sprite = {
  palette: ['transparent', '#000000', '#E53935', '#3D7DCA', '#FFD5B4', '#FFFFFF', '#5D4037'],
  frames: {
    idle: [idle1, idle2],
    attack: [atk0, atk1, atk2, atk3, atk4, atk5, atk6, atk7],
    faint: [faint0, faint1, faint2],
    victory: [vic],
  },
};
