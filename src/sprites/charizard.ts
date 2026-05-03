// Charizard – ROOK for Team Ash
// Chibi pixel art: orange dragon, wings, cream belly, flame tail

type Frame = number[][];
type Sprite = {
  palette: string[];
  frames: { idle: Frame[]; attack: Frame[]; faint: Frame[]; victory: Frame[] };
};

// 0=transparent 1=black 2=orange(body) 3=cream(belly) 4=blue(wings) 5=red(flame) 6=yellow(flame)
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
.........1....1.................
........121..121................
.......12221121.................
......12222221..........11......
......12222221.........14.1.....
.....122222221........144.1.....
.....122252221.......1444.1.....
.....121122221......14444.1.....
.....122222221.....1444441......
......12222221....14444.1.......
......12322221...1444441........
.......1322221..144441..........
.......1322221.14441............
........132221.14.1.............
........132221.1.1..............
.........13221..................
.........132221.................
.........132221.................
..........1321..................
..........13221.................
..........13221.............1...
...........1321............151..
...........1221...........1561..
............121............151..
............1221............1...
.............121................
..............11................
................................
................................
................................
................................
`;

// Wing flap frame - wings up
const idle2 = clone(idle1);
for (let y = 5; y < 14; y++)
  for (let x = 25; x < 32; x++) idle2[y][x] = 0;
idle2[3][26] = 1; idle2[3][27] = 4; idle2[3][28] = 4; idle2[3][29] = 1;
idle2[4][25] = 1; idle2[4][26] = 4; idle2[4][27] = 4; idle2[4][28] = 4; idle2[4][29] = 4; idle2[4][30] = 1;
idle2[5][25] = 1; idle2[5][26] = 4; idle2[5][27] = 4; idle2[5][28] = 4; idle2[5][29] = 1;
idle2[6][26] = 1; idle2[6][27] = 4; idle2[6][28] = 1;

// Wing down frame
const idle3 = clone(idle1);
for (let y = 5; y < 14; y++)
  for (let x = 25; x < 32; x++) idle3[y][x] = 0;
idle3[10][26] = 1; idle3[10][27] = 4; idle3[10][28] = 1;
idle3[11][25] = 1; idle3[11][26] = 4; idle3[11][27] = 4; idle3[11][28] = 4; idle3[11][29] = 1;
idle3[12][25] = 1; idle3[12][26] = 4; idle3[12][27] = 4; idle3[12][28] = 4; idle3[12][29] = 4; idle3[12][30] = 1;
idle3[13][26] = 1; idle3[13][27] = 4; idle3[13][28] = 4; idle3[13][29] = 1;

const atk0 = shift(idle1, 1, 0);
const atk1 = shift(idle1, 2, -1);
const atk2 = (() => {
  const f = shift(idle1, 2, -1);
  // Flame breath start
  f[7][22] = 5; f[7][23] = 6; f[7][24] = 5;
  f[8][23] = 5; f[8][24] = 6; f[8][25] = 5;
  return f;
})();
const atk3 = (() => {
  const f = shift(idle1, 2, -1);
  // Full flame breath
  for (let x = 22; x < 30; x++) { f[6][x] = 5; f[7][x] = 6; f[8][x] = 5; f[9][x] = 6; }
  return f;
})();
const atk4 = (() => {
  const f = clone(atk3);
  for (let x = 22; x < 31; x++) { f[5][x] = 6; f[6][x] = 6; f[7][x] = 5; f[8][x] = 6; f[9][x] = 5; f[10][x] = 6; }
  return f;
})();
const atk5 = clone(atk3);
const atk6 = clone(atk2);
const atk7 = shift(idle1, 1, 0);
const atk8 = clone(idle1);
const atk9 = clone(idle1);

const faint0 = shift(idle1, 0, 2);
const faint1 = shift(idle1, -1, 4);
const faint2 = shift(idle1, -2, 6);
const faint3 = (() => {
  const f: Frame = Array.from({ length: 32 }, () => new Array(32).fill(0));
  for (let x = 7; x < 25; x++) { f[29][x] = 2; f[30][x] = 1; }
  for (let x = 9; x < 23; x++) f[28][x] = 2;
  return f;
})();

const vic = clone(idle2); // Wings up for victory
// Flame burst on tail
vic[21][29] = 5; vic[21][30] = 6; vic[20][29] = 6; vic[20][30] = 5;

export const charizardSprite: Sprite = {
  palette: ['transparent', '#000000', '#FF8C00', '#F5E6C8', '#4FC3F7', '#E53935', '#F5D442'],
  frames: {
    idle: [idle1, idle2, idle3],
    attack: [atk0, atk1, atk2, atk3, atk4, atk5, atk6, atk7, atk8, atk9],
    faint: [faint0, faint1, faint2, faint3],
    victory: [vic, idle1],
  },
};
