// Meowth – PAWN for Team Rocket
// Chibi pixel art: cream cat standing upright, gold coin on forehead, curled tail

type Frame = number[][];
type Sprite = {
  palette: string[];
  frames: { idle: Frame[]; attack: Frame[]; faint: Frame[]; victory: Frame[] };
};

// 0=transparent 1=black 2=cream(body) 3=brown(ear tips/tail) 4=gold(coin) 5=white(eyes) 6=pink(inner ears)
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
.......1.........1..............
......131.......131.............
......1261.....1621.............
.....12261.....12621............
.....122211111122621............
.....122222222222221............
.....12222144122221.............
.....12222144122221.............
....1222222222222221............
....1225212215222221............
....1221122111222221............
....1222222222222221............
.....12222122122221.............
.....12222222222221.............
......122222222221..............
.......1222222221...............
........12222221................
........12222221................
.........122221.................
.........122221.................
..........12221.........1.......
..........12221........131......
...........1221.........131.....
...........1.11..........31.....
............11............1.....
................................
................................
................................
................................
................................
`;

const idle2 = clone(idle1);
// Coin glint + tail twitch
idle2[8][14] = 5; idle2[9][13] = 5;
idle2[23][28] = 1; idle2[24][27] = 3;

const atk0 = shift(idle1, 1, 0);
const atk1 = shift(idle1, 2, 0);
const atk2 = (() => {
  const f = shift(idle1, 2, -1);
  // First slash
  f[12][24] = 5; f[13][25] = 5; f[14][26] = 5;
  return f;
})();
const atk3 = (() => {
  const f = shift(idle1, 2, -1);
  // Second slash
  f[11][25] = 5; f[12][26] = 5; f[13][27] = 5;
  f[14][24] = 5; f[15][25] = 5; f[16][26] = 5;
  return f;
})();
const atk4 = (() => {
  const f = shift(idle1, 2, -1);
  // Third slash (all three visible)
  f[10][26] = 5; f[11][27] = 5; f[12][28] = 5;
  f[12][25] = 5; f[13][26] = 5; f[14][27] = 5;
  f[14][24] = 5; f[15][25] = 5; f[16][26] = 5;
  return f;
})();
const atk5 = clone(atk4);

const faint0 = shift(idle1, 0, 2);
const faint1 = shift(idle1, -1, 5);
const faint2 = (() => {
  const f: Frame = Array.from({ length: 32 }, () => new Array(32).fill(0));
  for (let x = 8; x < 24; x++) { f[28][x] = 2; f[29][x] = 1; }
  for (let x = 10; x < 22; x++) f[27][x] = 2;
  f[27][15] = 4; f[27][16] = 4;
  return f;
})();

const vic = clone(idle1);
// Polishes coin
vic[7][18] = 2; vic[7][19] = 2; vic[8][19] = 2;

export const meowthSprite: Sprite = {
  palette: ['transparent', '#000000', '#F5E6C8', '#8B6914', '#F5D442', '#FFFFFF', '#E91E63'],
  frames: {
    idle: [idle1, idle2],
    attack: [atk0, atk1, atk2, atk3, atk4, atk5],
    faint: [faint0, faint1, faint2],
    victory: [vic],
  },
};
