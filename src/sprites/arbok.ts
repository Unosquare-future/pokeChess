// Arbok – BISHOP for Team Rocket
// Chibi pixel art: purple cobra with spread hood, yellow V-pattern, forked tongue

type Frame = number[][];
type Sprite = {
  palette: string[];
  frames: { idle: Frame[]; attack: Frame[]; faint: Frame[]; victory: Frame[] };
};

// 0=transparent 1=black 2=purple(body) 3=darkpurple(hood pattern) 4=yellow(V/eyes) 5=cream(belly) 6=red(tongue)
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
.........111111111..............
........12222222221.............
.......1222222222221............
......12223222232221............
......12224222242221............
.....122224222242221............
.....122222422422221............
.....122222244222221............
.....122222222222221............
......12241221424221............
......12214112141221............
.......1222222222221............
.......1222266222221............
........12222222221.............
.........122222221..............
..........1222221...............
...........122221...............
...........152221...............
...........152221...............
...........152221...............
............15221...............
............15221...............
.............1221...............
..............121...............
...............11...............
................................
................................
................................
................................
`;

const idle2 = clone(idle1);
// Tongue flick
idle2[15][14] = 6; idle2[15][15] = 6; idle2[16][15] = 6; idle2[16][16] = 6;

const atk0 = shift(idle1, 1, 0);
const atk1 = shift(idle1, 2, -1);
const atk2 = (() => {
  const f = shift(idle1, 3, -1);
  // Poison barbs start
  f[12][25] = 2; f[11][26] = 2;
  return f;
})();
const atk3 = (() => {
  const f = shift(idle1, 2, -1);
  // Poison barbs spread
  f[10][26] = 3; f[11][27] = 3; f[12][28] = 3; f[13][27] = 3; f[14][26] = 3;
  return f;
})();
const atk4 = (() => {
  const f = shift(idle1, 2, -1);
  f[9][28] = 3; f[10][29] = 3; f[11][30] = 3; f[12][29] = 3; f[13][28] = 3;
  return f;
})();
const atk5 = clone(atk4);
const atk6 = shift(idle1, 1, 0);
const atk7 = clone(idle1);

const faint0 = shift(idle1, 0, 2);
const faint1 = shift(idle1, -1, 4);
const faint2 = (() => {
  const f: Frame = Array.from({ length: 32 }, () => new Array(32).fill(0));
  for (let x = 8; x < 24; x++) { f[28][x] = 2; f[29][x] = 1; }
  for (let x = 10; x < 22; x++) f[27][x] = 5;
  return f;
})();

const vic = clone(idle1);
// Hood spread wider
vic[3][7] = 1; vic[4][6] = 1; vic[4][7] = 2;
vic[3][20] = 1; vic[4][21] = 1; vic[4][20] = 2;

export const arbokSprite: Sprite = {
  palette: ['transparent', '#000000', '#7B1FA2', '#4A148C', '#F5D442', '#E8D5B5', '#E53935'],
  frames: {
    idle: [idle1, idle2],
    attack: [atk0, atk1, atk2, atk3, atk4, atk5, atk6, atk7],
    faint: [faint0, faint1, faint2],
    victory: [vic],
  },
};
