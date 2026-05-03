// Weezing – KNIGHT for Team Rocket
// Chibi pixel art: two connected purple smog spheres, crater marks, green gas wisps

type Frame = number[][];
type Sprite = {
  palette: string[];
  frames: { idle: Frame[]; attack: Frame[]; faint: Frame[]; victory: Frame[] };
};

// 0=transparent 1=black 2=purple(body) 3=darkpurple(craters) 4=cream(skull marks) 5=green(gas) 6=lightpurple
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
.........5....5.................
........5..5....................
.......111111.......1111........
......12222221.....122221.......
.....1222222221...12222221......
.....1222332221...12232221......
....122223322221.122232221......
....122222222221.122222221......
....142212214221.124214221......
....141211211421.121211421......
....122222222221.122222221......
....122232222221..12222221......
.....1223222221...12222221......
.....1222222221...12222221......
......12222221.....122221.......
.......111111.......1111........
..........5..5..................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
................................
`;

// Second body bobs opposite phase
const idle2 = clone(idle1);
for (let y = 3; y < 17; y++)
  for (let x = 20; x < 30; x++) idle2[y][x] = 0;
// Shift right body up by 1
for (let y = 3; y < 17; y++)
  for (let x = 20; x < 30; x++)
    if (idle1[y][x]) idle2[y - 1][x] = idle1[y][x];
// Left body down by 1
const idle2b = clone(idle2);
for (let y = 3; y < 17; y++)
  for (let x = 4; x < 19; x++) idle2b[y][x] = 0;
for (let y = 3; y < 17; y++)
  for (let x = 4; x < 19; x++)
    if (idle2[y][x] && y + 1 < 32) idle2b[y + 1][x] = idle2[y][x];
// Merge
for (let y = 0; y < 32; y++)
  for (let x = 20; x < 32; x++) idle2b[y][x] = idle2[y][x];

const atk0 = shift(idle1, 1, 0);
const atk1 = shift(idle1, 2, 0);
const atk2 = (() => {
  const f = shift(idle1, 2, -1);
  // Sludge projectile starts
  f[10][24] = 5; f[11][24] = 2; f[10][25] = 2;
  return f;
})();
const atk3 = (() => {
  const f = shift(idle1, 1, 0);
  // Sludge in arc
  f[8][26] = 5; f[9][26] = 2; f[8][27] = 2;
  f[9][27] = 5; f[10][27] = 2;
  return f;
})();
const atk4 = (() => {
  const f = shift(idle1, 1, 0);
  // Sludge impact
  for (let dy = -2; dy <= 2; dy++)
    for (let dx = -1; dx <= 1; dx++)
      if (12 + dy >= 0 && 12 + dy < 32) f[12 + dy][28 + dx] = dy === 0 ? 5 : 2;
  return f;
})();
const atk5 = clone(atk4);
const atk6 = shift(idle1, 1, 0);
const atk7 = clone(idle1);

const faint0 = shift(idle1, 0, 2);
const faint1 = shift(idle1, -1, 5);
const faint2 = (() => {
  const f: Frame = Array.from({ length: 32 }, () => new Array(32).fill(0));
  for (let x = 6; x < 26; x++) { f[28][x] = 2; f[29][x] = 1; }
  f[27][10] = 5; f[27][15] = 5; f[27][20] = 5;
  return f;
})();

const vic = clone(idle1);
// Puff up with gas
vic[1][8] = 5; vic[1][10] = 5; vic[0][9] = 5;
vic[1][22] = 5; vic[1][24] = 5;

export const weezingSprite: Sprite = {
  palette: ['transparent', '#000000', '#7B1FA2', '#4A148C', '#E8D5B5', '#4CAF50', '#CE93D8'],
  frames: {
    idle: [idle1, idle2b],
    attack: [atk0, atk1, atk2, atk3, atk4, atk5, atk6, atk7],
    faint: [faint0, faint1, faint2],
    victory: [vic],
  },
};
