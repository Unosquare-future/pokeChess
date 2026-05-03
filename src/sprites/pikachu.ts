// Pikachu – PAWN for Team Ash
// Chibi pixel art style: big head, small body, bold outlines, orange shading
// Reference: classic pixel-art Pikachu with expressive pose

type Frame = number[][];
type Sprite = {
  palette: string[];
  frames: { idle: Frame[]; attack: Frame[]; faint: Frame[]; victory: Frame[] };
};

// 0=transparent 1=black 2=yellow 3=orange 4=red 5=white 6=brown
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
.........1...........11.........
........161.........1631........
.......12261.......136631.......
.......12221......1336.1........
......122221.....13331..........
......122221....133631..........
.....1222221111133331...........
.....122222222233331............
....12222222222231..............
....12222222222231..............
...122222222222231..............
...122252212522231..............
...122211211122231..............
...142222222222431..............
...122222224422231..............
...122222222222231..............
....12222222222231..............
....122222222223.1..............
.....1222222222.1...............
......122222231.................
......122232231.................
.......1222231..................
.......1222231..................
........12231...................
........11.11...................
................................
................................
................................
................................
................................
`;

const idle2 = clone(idle1);
// Subtle cheek spark: flash cheeks brighter
idle2[15][3] = 5; idle2[15][22] = 5;

// Attack frames: lean forward, electric bolt extends
const atk0 = shift(idle1, 1, 0);
const atk1 = shift(idle1, 2, 0);
const atk2 = (() => {
  const f = shift(idle1, 2, -1);
  // Add lightning bolt stub
  for (let x = 24; x < 28; x++) { f[13][x] = 2; f[14][x] = 2; }
  return f;
})();
const atk3 = (() => {
  const f = shift(idle1, 1, -1);
  // Full lightning bolt
  for (let x = 23; x < 30; x++) { f[12][x] = 2; f[13][x] = 2; }
  f[11][28] = 2; f[11][29] = 2; f[14][26] = 2; f[14][27] = 2;
  return f;
})();
const atk4 = clone(atk3);
// Screen flash frame - add white pixels
for (let x = 22; x < 31; x++) { atk4[11][x] = 5; atk4[12][x] = 5; atk4[13][x] = 5; atk4[14][x] = 5; }
const atk5 = clone(atk3);
const atk6 = shift(idle1, 1, 0);
const atk7 = clone(idle1);

// Faint frames: sink down progressively
const faint0 = shift(idle1, 0, 2);
const faint1 = shift(idle1, -1, 5);
const faint2 = (() => {
  const f: Frame = Array.from({ length: 32 }, () => new Array(32).fill(0));
  // Collapsed on ground - just a flat shape at the bottom
  for (let x = 8; x < 24; x++) { f[28][x] = 2; f[29][x] = 1; }
  for (let x = 10; x < 22; x++) { f[27][x] = 2; }
  return f;
})();

// Victory: arms up pose
const vic = clone(idle1);
// Raise "arms" - add yellow pixels above body
vic[20][7] = 2; vic[20][8] = 2; vic[20][23] = 2; vic[20][24] = 2;

export const pikachuSprite: Sprite = {
  palette: ['transparent', '#000000', '#F5D442', '#E88A00', '#E53935', '#FFFFFF', '#8B6914'],
  frames: {
    idle: [idle1, idle2],
    attack: [atk0, atk1, atk2, atk3, atk4, atk5, atk6, atk7],
    faint: [faint0, faint1, faint2],
    victory: [vic],
  },
};
