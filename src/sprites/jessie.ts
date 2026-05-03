// Jessie – QUEEN for Team Rocket
// Chibi pixel art: long magenta hair flowing up, white uniform, red R

type Frame = number[][];
type Sprite = {
  palette: string[];
  frames: { idle: Frame[]; attack: Frame[]; faint: Frame[]; victory: Frame[] };
};

// 0=transparent 1=black 2=magenta(hair) 3=white(uniform) 4=red(R) 5=skin 6=blue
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
.......1...1....................
......121.121...................
......12212221..................
.......122221...................
.......122221...................
......1222222221................
......1222222221................
......1222222221................
.....155522225521...............
.....15555555551................
.....15515515551................
.....15115115151................
.....15555555551................
......155555551.................
......155555551.................
.......155551...................
.......1.551....................
......13315331..................
.....1333153331.................
.....1334414331.................
.....1334414331.................
......1334433.1.................
......1334433.1.................
.......133431...................
.......133331...................
........161161..................
.......11...11..................
................................
................................
................................
................................
`;

const idle2 = clone(idle1);
// Hair tip sway
idle2[1][11] = 2; idle2[2][12] = 2;

const atk0 = shift(idle1, 1, 0);
const atk1 = shift(idle1, 2, 0);
const atk2 = (() => {
  const f = shift(idle1, 2, 0);
  // Hair sweep starts
  f[9][22] = 2; f[9][23] = 2; f[10][23] = 2; f[10][24] = 2;
  return f;
})();
const atk3 = (() => {
  const f = shift(idle1, 1, 0);
  // Hair sweep arc across
  for (let x = 20; x < 28; x++) { f[8][x] = 2; f[9][x] = 2; }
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
  for (let x = 7; x < 23; x++) { f[28][x] = 3; f[29][x] = 1; }
  for (let x = 9; x < 21; x++) f[27][x] = 2;
  return f;
})();

const vic = clone(idle1);
// Pose with hair flowing
vic[1][6] = 2; vic[1][7] = 2; vic[0][7] = 2;

export const jessieSprite: Sprite = {
  palette: ['transparent', '#000000', '#E91E63', '#FFFFFF', '#E53935', '#FFD5B4', '#1565C0'],
  frames: {
    idle: [idle1, idle2],
    attack: [atk0, atk1, atk2, atk3, atk4, atk5, atk6, atk7],
    faint: [faint0, faint1, faint2],
    victory: [vic],
  },
};
