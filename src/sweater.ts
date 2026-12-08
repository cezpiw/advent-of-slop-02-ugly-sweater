// The sweater itself: silhouette, palettes, bands of patterns.
import { type Grid, W, H } from './grid';
import { textBitmap } from './font';
import { type Rnd, pick, shuffle, shade } from './util';
import { type Pal, P } from './types';

export const BL = 42;
export const BR = 110; // exclusive
export const TOP = 12;
export const COLLAR = { cx: 76, cy: 12, orx: 17, ory: 11, irx: 11, iry: 6 };
export const HEM_Y = 106;
export const CUFF_Y = 70;
export const SLEEVE_END = 78;

export function sleeveXl(y: number): number {
  return 24 - (y - 14) * 0.17;
}

function inSleeve(x: number, y: number): boolean {
  if (y > SLEEVE_END) return false;
  const top = TOP + Math.max(0, BL - x) * 0.15;
  if (y < top) return false;
  const xl = sleeveXl(y);
  return x >= xl && x < xl + 20 && x < BL;
}

function collarVal(x: number, y: number): number {
  const dx = (x - COLLAR.cx) / COLLAR.orx;
  const dy = (y - COLLAR.cy) / COLLAR.ory;
  return dx * dx + dy * dy;
}

export type Zone = 'body' | 'sleeve' | 'collar' | 'hole' | null;

export function zone(x: number, y: number): Zone {
  const ox = (x - COLLAR.cx) / COLLAR.orx;
  const oy = (y - COLLAR.cy) / COLLAR.ory;
  if (ox * ox + oy * oy <= 1) {
    const ix = (x - COLLAR.cx) / COLLAR.irx;
    const iy = (y - COLLAR.cy) / COLLAR.iry;
    return ix * ix + iy * iy <= 1 ? 'hole' : 'collar';
  }
  if (x >= BL && x < BR && y >= TOP && y < H) return 'body';
  if (inSleeve(x, y) || inSleeve(W - 1 - x, y)) return 'sleeve';
  return null;
}
export { collarVal };

export const PALETTES: Omit<Pal, 'bandBg' | 'rib' | 'ribDark'>[] = [
  { name: 'Clash Red', base: '#d3202f', a: '#00b84a', b: '#ffe600', c: '#ffffff', d: '#0070ff' },
  { name: 'Lime Rage', base: '#1fbf5a', a: '#ff2fa5', b: '#ffd400', c: '#7a1fff', d: '#ffffff' },
  { name: 'Grape Soda', base: '#7a1fff', a: '#ffee00', b: '#ff6a00', c: '#00e5ff', d: '#ff2f2f' },
  { name: 'Teal Disaster', base: '#00c8d8', a: '#ff3b30', b: '#fff200', c: '#ff2fa5', d: '#3a1a7a' },
  { name: 'Pumpkin Spice', base: '#ff7a00', a: '#3a2bd4', b: '#00d46a', c: '#ffffff', d: '#ff2fa5' },
  { name: 'Cream Chaos', base: '#f6efdc', a: '#ff0066', b: '#00a86b', c: '#ffcc00', d: '#3a60ff' },
  { name: 'Midnight Neon', base: '#2b2b8c', a: '#ff4fd8', b: '#b6ff00', c: '#ff9a00', d: '#00f0ff' },
  { name: 'Bubblegum', base: '#ff4fa8', a: '#00b86b', b: '#fff200', c: '#5b2bd4', d: '#ffffff' },
  { name: 'Radioactive', base: '#c6ff1a', a: '#d4145a', b: '#2a2aff', c: '#ff8a00', d: '#111133' },
];

export function makePalette(r: Rnd): Pal {
  const p = pick(r, PALETTES);
  const [a, b, c, d] = shuffle(r, [p.a, p.b, p.c, p.d]) as [string, string, string, string];
  const bandBg = pick(r, [p.base, shade(p.base, -0.45), shade(p.base, 0.45), c, '#1b1f5e']);
  const rib = pick(r, [a, b, c, d]);
  return { name: p.name, base: p.base, a, b, c, d, bandBg, rib, ribDark: shade(rib, -0.28) };
}

// ----- patterns -----
const RED = '#e3212f';
const WHITE = '#fffaf0';
const GREEN = '#14a04a';
const GOLD = '#ffd23a';
const DARK = '#241028';
const BROWN = '#8b5a2b';

type PatFn = (x: number, row: number, pal: Pal) => string | null;

function charColor(ch: string, pal: Pal): string | null {
  switch (ch) {
    case '#': return pal.a;
    case 'o': return pal.b;
    case '+': return pal.c;
    case 'r': return RED;
    case 'w': return WHITE;
    case 'g': return GREEN;
    case 'y': return GOLD;
    case 'k': return DARK;
    case 'n': return BROWN;
    default: return null;
  }
}

function tile(rows: string[], period: number): PatFn {
  return (x, row, pal) => {
    const tx = ((x % period) + period) % period;
    const line = rows[row] as string;
    if (tx >= line.length) return null;
    return charColor(line[tx] as string, pal);
  };
}

function textTile(s: string): PatFn {
  const rows = textBitmap(s);
  const per = (rows[0] as string).length;
  return tile(rows, per);
}

const zig: PatFn = (x, row, pal) => {
  const p = ((x % 12) + 12) % 12;
  const yy = p <= 6 ? p : 12 - p;
  if (row === yy) return pal.a;
  if (row === yy + 1 || row === yy - 1) return pal.c;
  return null;
};

const candy: PatFn = (x, row, pal) => (((x + row) % 6) < 3 ? RED : pal.bandBg === WHITE ? pal.a : WHITE);
const checker: PatFn = (x, row, pal) => ((x >> 1) + (row >> 1)) % 2 === 0 ? pal.a : pal.b;

const PATTERNS: Record<string, PatFn> = {
  snowflake: tile(['#..#..#', '.#.#.#.', '..###..', '#######', '..###..', '.#.#.#.', '#..#..#'], 10),
  reindeer: tile(['n.n...n.n', '.nn...nn.', '..nnnnn..', '..nknkn..', '..nnnnn..', '...nnn...', '....r....'], 12),
  tree: tile(['...y...', '..ggg..', '.ggrgg.', '..ggg..', '.gggrg.', 'ggggggg', '...n...'], 9),
  cane: tile(['.rwr', 'r..w', '...r', '...w', '...r', '...w', '...r'], 6),
  gift: tile(['.y...y.', '..y.y..', 'rrrwrrr', 'rrrwrrr', 'wwwwwww', 'rrrwrrr', 'rrrwrrr'], 9),
  diamond: tile(['...#...', '..###..', '.##o##.', '###o###', '.##o##.', '..###..', '...#...'], 8),
  star: tile(['...y...', '...y...', 'yyyyyyy', '.yyyyy.', '..yyy..', '.yy.yy.', 'yy...yy'], 9),
  heart: tile(['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...', '.......'], 9),
  zigzag: zig,
  candy,
  checker,
  hoho: textTile('HO HO HO '),
  noel: textTile('NOEL '),
  lol: textTile('LOL '),
  yolo: textTile('YOLO '),
  xmas: textTile('MERRY XMAS '),
  wow: textTile('WOW '),
};

export const BAND_KINDS = Object.keys(PATTERNS);

export function band(g: Grid, y0: number, kind: string, pal: Pal, xa: number, xb: number, off = 0): void {
  const fn = PATTERNS[kind] as PatFn;
  for (let x = xa; x < xb; x++) {
    for (let row = 0; row < 9; row++) {
      const y = y0 + row;
      if (row === 0 || row === 8) {
        g.px(x, y, ((x >> 1) % 2 === 0) ? pal.d : WHITE);
      } else {
        g.px(x, y, fn(x + off, row - 1, pal) ?? pal.bandBg);
      }
    }
  }
}

// ----- the whole knitted body -----
export interface Layout {
  yoke: string;
  band2: string;
  band3: string;
  sleeveA: string;
  sleeveB: string;
  stripes: boolean;
  offsets: number[];
}

export function makeLayout(r: Rnd): Layout {
  const ks = shuffle(r, BAND_KINDS);
  return {
    yoke: ks[0] as string,
    band2: ks[1] as string,
    band3: ks[2] as string,
    sleeveA: ks[3] as string,
    sleeveB: ks[4] as string,
    stripes: r() < 0.5,
    offsets: [Math.floor(r() * 12), Math.floor(r() * 12), Math.floor(r() * 12)],
  };
}

export function knitBase(g: Grid, pal: Pal, lay: Layout): void {
  // yarn base
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const z = zone(x, y);
      if (!z) continue;
      if (z === 'hole') {
        g.px(x, y, shade(pal.base, -0.6));
      } else if (z === 'collar') {
        g.px(x, y, x % 2 === 0 ? pal.rib : pal.ribDark);
      } else if ((z === 'body' && y >= HEM_Y) || (z === 'sleeve' && y >= CUFF_Y)) {
        g.px(x, y, x % 2 === 0 ? pal.rib : pal.ribDark);
      } else {
        g.px(x, y, pal.base);
      }
    }
  }
  const sleeveCols: [number, number][] = [
    [0, BL],
    [BR, W],
  ];
  // yoke band: only draw where the sweater exists
  const drawBand = (y0: number, kind: string, xa: number, xb: number, off: number) => {
    const tmp = new (g.constructor as new () => Grid)();
    band(tmp, y0, kind, pal, xa, xb, off);
    for (let y = y0; y < y0 + 9; y++) {
      for (let x = xa; x < xb; x++) {
        const z = zone(x, y);
        if (z === 'body' || z === 'sleeve') {
          const c = tmp.get(x, y);
          if (c) g.px(x, y, c);
        }
      }
    }
  };
  drawBand(26, lay.yoke, 0, W, lay.offsets[0] as number);
  for (const [xa, xb] of sleeveCols) {
    drawBand(42, lay.sleeveA, xa, xb, lay.offsets[1] as number);
    drawBand(57, lay.sleeveB, xa, xb, lay.offsets[2] as number);
  }
  drawBand(86, lay.band2, BL, BR, lay.offsets[1] as number);
  drawBand(96, lay.band3, BL, BR, lay.offsets[2] as number);
  if (lay.stripes) {
    for (const [xa, xb] of sleeveCols) {
      for (const y of [16, 36, 52, 67]) for (let x = xa; x < xb; x++) if (zone(x, y) === 'sleeve') g.px(x, y, pal.d);
    }
  }
  // picture panel frame
  for (let y = P.y0 - 1; y <= P.y1 + 1; y++) {
    for (let x = P.x0 - 1; x <= P.x1 + 1; x++) {
      const edge = x === P.x0 - 1 || x === P.x1 + 1 || y === P.y0 - 1 || y === P.y1 + 1;
      if (edge) g.px(x, y, (x + y) % 2 === 0 ? pal.a : pal.b);
    }
  }
}
