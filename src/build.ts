import { Grid, W, H } from './grid';
import { type Rnd, mulberry32, pick, int } from './util';
import { type Pal, type Extras, type Motif } from './types';
import { knitBase, makeLayout, makePalette, zone } from './sweater';
import { MOTIFS, drawMotif } from './motifs';
import { type DecorSet, makeDecor, scoreOf } from './decor';

export interface Built {
  seed: number;
  grid: Grid;
  pal: Pal;
  motif: Motif;
  extras: Extras;
  decor: DecorSet;
  title: string;
  subtitle: string;
  score: number;
  rating: string;
  price: string;
}

const OWNERS = [
  "Grandma's", "Uncle Gary's", "Aunt Linda's", "Dad's", "Karen's", "Todd From Accounting's", "Nana's", "Cousin Kyle's",
  "Mrs. Claus's", "Steve From IT's", "Grandpa Joe's", "Big Mike's",
];
const ADJ = ['Epic Win', 'Much Wow', 'Totally Rad', 'Turbo', 'Mega', 'Ultimate', 'LOL', 'Extreme', 'Hyper', 'XXL Noob-Slayer', 'Leet'];
const GARMENT = ['Cardigan', 'Pullover', 'Jumper', 'Turtleneck', 'Knit Tee 2000', 'Sweater', 'Hoodie-ish'];
const RATINGS = [
  'Mildly Tacky', 'Kinda Cringe', 'Pretty Ugly', 'Proper Hideous', 'Dangerously Garish',
  'Retina Damage', 'Fashion Crime', 'Call The Fashion Police', 'ABSOLUTELY LEGENDARY', 'ILLEGAL IN 14 STATES',
];

export function ratingFor(score: number): string {
  return RATINGS[Math.min(RATINGS.length - 1, Math.floor(score / 10.5))] as string;
}

function slop(g: Grid, r: Rnd, pal: Pal): void {
  // stray stitches, dropped stitches and a wonky patch or two
  const cols = [pal.a, pal.b, pal.c, pal.d, '#ffffff'];
  for (let i = 0; i < 30; i++) {
    const x = int(r, 4, W - 5);
    const y = int(r, 3, H - 12);
    if (zone(x, y) !== 'body' && zone(x, y) !== 'sleeve') continue;
    if (x >= 41 && x <= 110 && y >= 36 && y <= 85) continue;
    g.px(x, y, pick(r, cols));
  }
}

export function build(seed: number, motifIdx?: number): Built {
  const r = mulberry32(seed);
  const pal = makePalette(r);
  const lay = makeLayout(r);
  const g = new Grid();
  knitBase(g, pal, lay);
  const motif = MOTIFS[motifIdx ?? int(r, 0, MOTIFS.length - 1)] as Motif;
  const extras = drawMotif(motif, { g, pal, r });
  slop(g, r, pal);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!zone(x, y)) g.cells[y * W + x] = null;
  const decor = makeDecor(r, [pal.a, pal.b, pal.c, pal.d], extras.eyes ?? []);
  const clash = int(r, 10, 22);
  const score = scoreOf(decor.counts, clash);
  const title = `${pick(r, OWNERS)} ${pick(r, ADJ)} ${pick(r, GARMENT)}`;
  const price = `$${int(r, 9, 39)}.${pick(r, ['99', '95', '49', '00'])}`;
  return { seed, grid: g, pal, motif, extras, decor, title, subtitle: motif.label, score, rating: ratingFor(score), price };
}
