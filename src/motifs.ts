// The big central meme motifs, drawn as our own simplified stitch pixels. Sloppy on purpose.
import { type Grid, W } from './grid';
import { centerText, drawText, textWidth } from './font';
import { type Rnd, pick } from './util';
import { type Motif, type MotifCtx, type Extras, P, CX } from './types';
import { S, stitch } from './render';

const K = '#241028';
const WH = '#fffaf0';
const RED = '#e3212f';
const GRN = '#14a04a';
const YEL = '#ffd23a';
const BRN = '#8b5a2b';
const TAN = '#e0a35a';
const CRM = '#f7e4b8';
const PNK = '#ff8fc1';
const SKN = '#ffc9a0';
const MAG = '#ff3fd0';
const CYN = '#27e6ff';
const LIM = '#9dff2f';
const YLW = '#ffe600';

function cap(g: Grid, top: string[], bottom: string[], fill = WH): void {
  top.forEach((s, i) => centerText(g, s, P.y0 + 1 + i * 9, fill, { outline: K }));
  bottom.forEach((s, i) => centerText(g, s, P.y1 - 7 - (bottom.length - 1 - i) * 9, fill, { outline: K }));
}

function comic(g: Grid, r: Rnd, s: string, x: number, y: number, fill: string): void {
  drawText(g, s, x, y, fill, { slant: true, wonk: r, shadow: K });
}

function santaHat(g: Grid, x: number, y: number, w: number, h: number, lean = 1): void {
  g.poly(
    [
      [x - w / 2, y],
      [x + w / 2, y],
      [x + (w / 2) * 0.6 + lean * 4, y - h * 0.7],
      [x + lean * 10, y - h],
    ],
    RED,
    K,
  );
  g.rect(Math.round(x - w / 2 - 1), y - 1, w + 3, 3, WH);
  g.line(x - w / 2 - 1, y - 2, x + w / 2 + 1, y - 2, K);
  g.line(x - w / 2 - 1, y + 2, x + w / 2 + 1, y + 2, K);
  g.blob(x + lean * 10, y - h, 2.5, 2.5, WH);
}

function sparkleDots(g: Grid, r: Rnd, n: number, colors: string[]): void {
  for (let i = 0; i < n; i++) {
    const x = P.x0 + Math.floor(r() * (P.x1 - P.x0));
    const y = P.y0 + Math.floor(r() * (P.y1 - P.y0));
    const c = pick(r, colors);
    g.px(x, y, c);
    g.px(x - 1, y, c);
    g.px(x + 1, y, c);
    g.px(x, y - 1, c);
    g.px(x, y + 1, c);
  }
}

function angryBrows(g: Grid, x: number, y: number, dx: number): void {
  g.line(x - dx - 3, y - 2, x - dx + 2, y, K, 1);
  g.line(x + dx + 3, y - 2, x + dx - 2, y, K, 1);
}

// ---------------------------------------------------------------- doge
const doge: Motif = {
  id: 'doge',
  label: 'Such Festive Doge',
  bg: '#22337a',
  draw({ g, r }) {
    const hx = 90;
    const hy = 63;
    g.blob(hx, 84, 15, 10, TAN);
    g.ell(hx, 84, 8, 7, CRM);
    g.poly([[hx - 13, hy - 1], [hx - 13, hy - 14], [hx - 3, hy - 8]], TAN, K);
    g.poly([[hx + 13, hy - 1], [hx + 13, hy - 14], [hx + 3, hy - 8]], TAN, K);
    g.blob(hx, hy, 12, 10, TAN);
    g.ell(hx, hy + 4, 8, 5, CRM);
    g.rect(hx - 8, hy - 3, 4, 1, K);
    g.rect(hx + 5, hy - 3, 4, 1, K);
    g.px(hx - 7, hy - 4, K);
    g.px(hx + 8, hy - 4, K);
    g.rect(hx - 1, hy + 2, 3, 2, K);
    g.px(hx - 3, hy + 6, K);
    g.px(hx + 3, hy + 6, K);
    g.rect(hx - 2, hy + 7, 5, 1, K);
    g.rect(hx - 1, hy + 8, 3, 2, PNK);
    santaHat(g, hx, hy - 7, 22, 16, -1);
    comic(g, r, 'SUCH', 45, 40, CYN);
    comic(g, r, 'WOW', 52, 50, YLW);
    comic(g, r, 'VERY', 45, 60, LIM);
    comic(g, r, 'GIFT', 50, 70, MAG);
    comic(g, r, 'SO XMAS', 46, 77, YLW);
    return { eyes: [{ x: hx - 6, y: hy - 2, r: 3 }, { x: hx + 7, y: hy - 2, r: 3 }] };
  },
};

// ---------------------------------------------------------------- tuesday
const tuesday: Motif = {
  id: 'tuesday',
  label: 'Not Sure If Xmas',
  bg: '#c9d6ff',
  draw({ g }) {
    g.blob(CX, 64, 13, 10, SKN);
    g.rect(CX - 14, 63, 2, 3, SKN);
    g.rect(CX + 13, 63, 2, 3, SKN);
    // squint
    g.line(CX - 9, 62, CX - 4, 63, K, 1);
    g.line(CX + 4, 63, CX + 9, 62, K, 1);
    g.line(CX - 10, 59, CX - 4, 60, K, 1);
    g.line(CX + 4, 58, CX + 10, 57, K, 1);
    g.rect(CX - 1, 64, 3, 3, '#e8a07a');
    g.rect(CX - 3, 69, 7, 1, K);
    santaHat(g, CX - 2, 56, 18, 11, 1);
    cap(g, ['NOT SURE IF', 'XMAS OR'], ['JUST TUSDAY']);
    return { eyes: [{ x: CX - 7, y: 62, r: 2.5 }, { x: CX + 7, y: 61, r: 2.5 }] };
  },
};

// ---------------------------------------------------------------- one does not
const onedoes: Motif = {
  id: 'onedoes',
  label: 'One Does Not Simply',
  bg: '#27402f',
  draw({ g }) {
    g.blob(CX, 64, 11, 12, SKN);
    g.ell(CX, 54, 12, 6, BRN);
    g.poly([[CX - 11, 62], [CX + 11, 62], [CX + 9, 76], [CX, 80], [CX - 9, 76]], BRN, K);
    g.rect(CX - 4, 71, 9, 1, K);
    g.rect(CX - 6, 61, 4, 2, K);
    g.rect(CX + 3, 61, 4, 2, K);
    g.rect(CX - 1, 64, 3, 3, '#e8a07a');
    // hand
    g.blob(100, 66, 5, 7, SKN);
    for (let i = 0; i < 4; i++) g.rect(96 + i * 3, 56 + (i === 1 ? -2 : 0), 2, 6, SKN);
    g.rect(CX - 14, 76, 28, 8, WH);
    cap(g, ['ONE DOES', 'NOT SIMPLY'], ['WALK INTO', 'THE N. POLE']);
    return { eyes: [{ x: CX - 5, y: 61, r: 2.5 }, { x: CX + 6, y: 61, r: 2.5 }] };
  },
};

// ---------------------------------------------------------------- y u no
const yuno: Motif = {
  id: 'yuno',
  label: 'Y U NO Bring Gifts',
  bg: '#ff7ac8',
  draw({ g }) {
    g.line(66, 74, 54, 56, K, 2);
    g.line(86, 74, 98, 56, K, 2);
    g.blob(54, 55, 2, 2, WH);
    g.blob(98, 55, 2, 2, WH);
    g.blob(CX, 66, 11, 11, WH);
    g.ell(CX - 5, 62, 3, 4, K);
    g.ell(CX + 5, 62, 3, 4, K);
    g.px(CX - 4, 61, WH);
    g.px(CX + 6, 61, WH);
    angryBrows(g, CX, 57, 5);
    g.ell(CX, 71, 6, 4, K);
    g.rect(CX - 5, 68, 11, 2, WH);
    g.rect(CX - 1, 73, 3, 2, RED);
    santaHat(g, CX, 56, 20, 13, 1);
    cap(g, ['Y U NO'], ['BRING GIFTS']);
    return { eyes: [{ x: CX - 5, y: 62, r: 3 }, { x: CX + 5, y: 62, r: 3 }] };
  },
};

// ---------------------------------------------------------------- all your gifts
const allyour: Motif = {
  id: 'allyour',
  label: 'All Your Gifts',
  bg: '#0b0b2e',
  draw({ g, r }) {
    for (let i = 0; i < 30; i++) g.px(P.x0 + Math.floor(r() * 66), P.y0 + Math.floor(r() * 46), r() < 0.5 ? WH : CYN);
    g.blob(50, 82, 12, 8, '#3aa65a');
    g.rect(46, 78, 3, 2, '#2a7a40');
    // sleigh ship
    g.poly([[62, 60], [94, 60], [90, 70], [66, 70]], RED, K);
    g.rect(66, 63, 24, 2, YEL);
    g.line(60, 74, 96, 74, YEL, 1);
    g.line(96, 74, 99, 70, YEL, 1);
    g.line(60, 74, 58, 71, YEL, 1);
    g.line(66, 70, 66, 74, K);
    g.line(90, 70, 90, 74, K);
    g.rect(68, 54, 7, 6, GRN);
    g.rect(77, 52, 8, 8, MAG);
    g.rect(87, 56, 6, 4, CYN);
    g.line(70, 54, 76, 54, YEL);
    g.line(80, 52, 80, 60, WH);
    g.line(58, 66, 50, 64, '#ff9a00', 2);
    g.line(58, 68, 48, 70, YLW, 1);
    cap(g, ['ALL YOUR', 'GIFTS ARE'], ['BELONG 2 US']);
  },
};

// ---------------------------------------------------------------- nyan
const nyan: Motif = {
  id: 'nyan',
  label: 'Nyan Claus',
  bg: '#0e1a4a',
  draw({ g, r }) {
    const cols = [RED, '#ff8a00', YLW, '#35d44a', '#2a7bff', '#8a3dff'];
    for (let x = P.x0; x < 80; x++) {
      const wob = Math.floor((x + 2) / 4) % 2 === 0 ? 0 : 1;
      cols.forEach((c, i) => {
        g.rect(x, 54 + i * 2 + wob, 1, 2, ((x >> 3) % 2 === 0 && i % 2 === 0) ? WH : c);
      });
    }
    // pop-tart
    g.rect(74, 53, 22, 18, K);
    g.rect(75, 54, 20, 16, '#f1c27d');
    g.rect(77, 56, 16, 12, PNK);
    [[79, 58], [84, 60], [88, 57], [81, 64], [90, 65], [86, 66]].forEach(([x, y], i) =>
      g.px(x as number, y as number, ['#ff2f2f', CYN, YLW, '#35d44a'][i % 4] as string),
    );
    // head
    g.poly([[90, 62], [92, 56], [96, 61]], '#9a9aa8', K);
    g.poly([[100, 61], [104, 56], [105, 62]], '#9a9aa8', K);
    g.blob(98, 67, 7, 6, '#9a9aa8');
    g.rect(94, 65, 2, 2, K);
    g.rect(101, 65, 2, 2, K);
    g.px(98, 68, PNK);
    g.rect(95, 68, 2, 1, PNK);
    g.rect(100, 68, 2, 1, PNK);
    g.rect(96, 70, 5, 1, K);
    // legs, tail
    [76, 82, 90, 96].forEach((x) => g.rect(x, 72, 3, 3, '#9a9aa8'));
    g.rect(70, 59, 4, 3, '#9a9aa8');
    santaHat(g, 98, 62, 12, 8, 1);
    cap(g, ['NYAN NYAN'], ['NYAN-MAS']);
    sparkleDots(g, r, 5, [WH, CYN, YLW]);
    const stars: [number, number][] = [[50, 46], [66, 78], [100, 48], [58, 42], [104, 78], [46, 66]];
    return {
      anim(ctx, t) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(P.x0 * S, P.y0 * S, (P.x1 - P.x0 + 1) * S, (P.y1 - P.y0 + 1) * S);
        ctx.clip();
        stars.forEach(([x, y], i) => {
          const ph = Math.floor(t * 3 + i) % 4;
          if (ph === 3) return;
          stitch(ctx, x, y, WH);
          if (ph === 1) {
            stitch(ctx, x - 1, y, CYN);
            stitch(ctx, x + 1, y, CYN);
            stitch(ctx, x, y - 1, CYN);
            stitch(ctx, x, y + 1, CYN);
          }
        });
        ctx.restore();
      },
    } as Extras;
  },
};

// ---------------------------------------------------------------- keep calm
const keepcalm: Motif = {
  id: 'keepcalm',
  label: 'Keep Calm and Jingle On',
  bg: '#b3121f',
  draw({ g }) {
    g.rect(P.x0 + 2, P.y0 + 2, P.x1 - P.x0 - 3, 1, WH);
    g.rect(P.x0 + 2, P.y1 - 2, P.x1 - P.x0 - 3, 1, WH);
    g.rect(P.x0 + 2, P.y0 + 2, 1, P.y1 - P.y0 - 3, WH);
    g.rect(P.x1 - 2, P.y0 + 2, 1, P.y1 - P.y0 - 3, WH);
    // bell
    g.poly([[CX - 6, 54], [CX - 4, 44], [CX + 4, 44], [CX + 6, 54]], YEL, K);
    g.rect(CX - 8, 53, 17, 3, YEL);
    g.line(CX - 8, 56, CX + 8, 56, K);
    g.line(CX - 8, 53, CX - 8, 56, K);
    g.line(CX + 8, 53, CX + 8, 56, K);
    g.blob(CX, 59, 2, 2, '#c99a00');
    g.rect(CX - 1, 41, 3, 3, YEL);
    g.px(CX - 3, 47, WH);
    g.px(CX - 3, 49, WH);
    centerText(g, 'KEEP CALM', 60, WH, { shadow: K });
    centerText(g, 'AND', 67, WH, { shadow: K });
    centerText(g, 'JINGLE ON', 73, WH, { shadow: K });
  },
};

// ---------------------------------------------------------------- lolcat
const lolcat: Motif = {
  id: 'lolcat',
  label: 'I Can Haz Cookiez',
  bg: '#8fd3ff',
  draw({ g }) {
    g.poly([[58, 62], [58, 48], [70, 56]], '#9a9aa8', K);
    g.poly([[94, 62], [94, 48], [82, 56]], '#9a9aa8', K);
    g.poly([[60, 58], [60, 52], [66, 56]], PNK);
    g.poly([[92, 58], [92, 52], [86, 56]], PNK);
    g.blob(CX, 66, 18, 13, '#9a9aa8');
    for (let i = 0; i < 3; i++) {
      g.rect(CX - 6 + i * 6, 54, 2, 5, '#5e5e70');
    }
    g.rect(58, 66, 4, 2, '#5e5e70');
    g.rect(90, 66, 4, 2, '#5e5e70');
    [[CX - 8, 64], [CX + 8, 64]].forEach(([x, y]) => {
      g.blob(x as number, y as number, 4, 3, '#c6ff3a');
      g.rect((x as number) - 1, (y as number) - 2, 2, 5, K);
    });
    g.poly([[CX - 3, 68], [CX + 3, 68], [CX, 71]], PNK, K);
    g.line(CX - 20, 69, CX - 10, 70, WH);
    g.line(CX - 20, 72, CX - 10, 72, WH);
    g.line(CX + 20, 69, CX + 10, 70, WH);
    g.line(CX + 20, 72, CX + 10, 72, WH);
    // cookie
    g.blob(CX + 12, 77, 7, 6, '#c47a3a');
    [[CX + 9, 75], [CX + 14, 74], [CX + 12, 79], [CX + 16, 78], [CX + 8, 79]].forEach(([x, y]) => g.rect(x as number, y as number, 2, 2, K));
    g.rect(CX - 1, 72, 3, 2, RED);
    cap(g, ['I CAN HAZ'], ['COOKIEZ?']);
    return { eyes: [{ x: CX - 8, y: 64, r: 3.2 }, { x: CX + 8, y: 64, r: 3.2 }] };
  },
};

// ---------------------------------------------------------------- rickroll
const rickroll: Motif = {
  id: 'rickroll',
  label: 'Never Gonna Give You Gifts',
  bg: '#3a5fcd',
  draw({ g }) {
    g.blob(CX, 90, 26, 15, '#3d4f7a');
    g.poly([[CX - 8, 72], [CX + 8, 72], [CX, 84]], WH, K);
    g.rect(CX - 10, 72, 20, 3, RED);
    g.rect(CX - 10, 75, 4, 6, RED);
    g.blob(CX, 62, 10, 11, SKN);
    g.ell(CX, 50, 12, 6, '#d9a441');
    g.rect(CX - 11, 50, 23, 2, '#d9a441');
    g.rect(CX - 6, 60, 3, 2, K);
    g.rect(CX + 4, 60, 3, 2, K);
    g.rect(CX - 5, 67, 11, 3, K);
    g.rect(CX - 4, 67, 9, 1, WH);
    g.rect(CX - 1, 63, 3, 2, '#e8a07a');
    // pointing hand
    g.line(CX + 22, 78, CX + 30, 66, SKN, 3);
    g.blob(CX + 30, 64, 2, 2, SKN);
    cap(g, ['NEVER GONNA', 'GIVE YOU UP'], ['...PRESENTS']);
    return { eyes: [{ x: CX - 5, y: 60, r: 2.5 }, { x: CX + 5, y: 60, r: 2.5 }] };
  },
};

// ---------------------------------------------------------------- distracted
const distracted: Motif = {
  id: 'distracted',
  label: 'Distracted Santa',
  bg: '#8fc9b6',
  draw({ g }) {
    // Mrs Claus left
    g.blob(56, 90, 11, 16, '#c4284d');
    g.blob(56, 66, 7, 8, SKN);
    g.ell(56, 59, 8, 5, '#d8d8e0');
    g.ell(56, 54, 4, 3, '#d8d8e0');
    g.rect(52, 65, 2, 1, K);
    g.rect(58, 65, 2, 1, K);
    g.line(51, 63, 55, 64, K);
    g.line(61, 63, 57, 64, K);
    g.rect(54, 71, 5, 1, K);
    g.rect(51, 64, 4, 3, WH);
    // Santa middle
    g.blob(80, 92, 13, 17, RED);
    g.rect(78, 78, 4, 14, WH);
    g.blob(81, 68, 7, 8, SKN);
    g.ell(81, 74, 7, 5, WH);
    santaHat(g, 80, 62, 14, 10, 1);
    g.rect(83, 67, 2, 1, K);
    g.rect(88, 67, 2, 1, K);
    g.rect(87, 71, 3, 1, '#e8a07a');
    // the other cookie
    g.line(95, 88, 95, 76, K, 1);
    g.blob(101, 70, 7, 7, '#c47a3a');
    [[98, 68], [103, 66], [100, 73], [104, 72]].forEach(([x, y]) => g.rect(x as number, y as number, 2, 2, K));
    g.ell(100, 70, 1, 1, WH);
    g.ell(104, 70, 1, 1, WH);
    g.rect(100, 74, 4, 1, K);
    cap(g, ['MRS CLAUS'], []);
    centerText(g, 'SANTA', 48, WH, { outline: K }, 82);
    drawText(g, 'NEW COOKIE', 49, P.y1 - 7, WH, { outline: K });
    return { eyes: [{ x: 98.5, y: 69.5, r: 2.2 }, { x: 103.5, y: 69.5, r: 2.2 }] };
  },
};

// ---------------------------------------------------------------- this is fine
const thisisfine: Motif = {
  id: 'thisisfine',
  label: 'This Is Fine (Gingerbread)',
  bg: '#7a3b1d',
  draw({ g }) {
    // roof and icing
    g.poly([[43, 52], [76, 38], [108, 52]], '#4a2410', K);
    for (let x = 44; x < 108; x += 6) g.rect(x, 51, 4, 2, WH);
    g.rect(86, 56, 12, 12, YLW);
    g.rect(86, 56, 12, 1, K);
    g.rect(86, 67, 12, 1, K);
    g.rect(91, 56, 1, 12, K);
    g.rect(43, 77, 66, 7, '#3b1a0c');
    for (let x = 46; x < 108; x += 8) g.px(x, 80, '#6b3a1d');
    // table + mug
    g.rect(70, 70, 22, 2, TAN);
    g.rect(72, 72, 2, 8, TAN);
    g.rect(88, 72, 2, 8, TAN);
    g.rect(76, 64, 6, 6, WH);
    g.rect(82, 65, 2, 3, WH);
    g.rect(77, 65, 4, 1, '#6b3a1d');
    // dog
    g.blob(60, 70, 8, 8, TAN);
    g.blob(60, 55, 7, 6, TAN);
    g.poly([[53, 52], [52, 44], [57, 49]], BRN, K);
    g.poly([[67, 52], [68, 44], [63, 49]], BRN, K);
    g.rect(57, 54, 2, 2, K);
    g.rect(63, 54, 2, 2, K);
    g.rect(59, 58, 4, 3, K);
    g.rect(58, 62, 6, 1, K);
    g.line(66, 70, 74, 66, TAN, 2);
    santaHat(g, 60, 50, 14, 8, 1);
    cap(g, ['THIS IS FINE'], []);
    return {
      eyes: [{ x: 58, y: 55, r: 2.5 }, { x: 64, y: 55, r: 2.5 }],
      anim(ctx, t) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(P.x0 * S, P.y0 * S, (P.x1 - P.x0 + 1) * S, (P.y1 - P.y0 + 1) * S);
        ctx.clip();
        const frame = Math.floor(t * 8);
        for (let x = P.x0; x <= P.x1; x += 2) {
          const mid = x > 70 && x < 84 ? 0.35 : 1;
          const edge = x < 52 || x > 98 ? 1.6 : 1;
          const n = Math.abs(Math.sin(x * 12.9898 + frame * 4.1) * 43758.5453) % 1;
          const h = Math.floor((4 + n * 9) * mid * edge);
          for (let j = 0; j < h; j++) {
            const y = P.y1 - j;
            const c = j < h * 0.35 ? YLW : j < h * 0.7 ? '#ff8a00' : '#e3212f';
            stitch(ctx, x, y, c);
            stitch(ctx, x + 1, y, c);
          }
        }
        ctx.restore();
      },
    } as Extras;
  },
};

// ---------------------------------------------------------------- deal with it
const dealwithit: Motif = {
  id: 'dealwithit',
  label: 'Deal With It Rudolph',
  bg: '#a9ddff',
  draw({ g }) {
    // antlers
    [[-1, 1], [1, 1]].forEach(([s]) => {
      const sx = s as number;
      g.line(CX + sx * 8, 54, CX + sx * 13, 44, '#b98a52', 2);
      g.line(CX + sx * 11, 49, CX + sx * 17, 47, '#b98a52', 2);
      g.line(CX + sx * 13, 44, CX + sx * 16, 40, '#b98a52', 2);
    });
    g.blob(CX - 14, 58, 4, 3, BRN);
    g.blob(CX + 14, 58, 4, 3, BRN);
    g.blob(CX, 66, 12, 14, BRN);
    g.ell(CX, 74, 8, 7, '#c99a6a');
    g.blob(CX - 5, 61, 3, 3, WH);
    g.blob(CX + 5, 61, 3, 3, WH);
    g.rect(CX - 5, 61, 2, 2, K);
    g.rect(CX + 5, 61, 2, 2, K);
    g.blob(CX, 73, 4, 4, RED);
    g.px(CX - 1, 72, WH);
    g.rect(CX - 4, 79, 9, 1, K);
    cap(g, ['RUDOLPH:'], ['DEAL W/ IT']);
    const glasses = ['####################', '####################', '.########..########.', '..######....######..'];
    return {
      eyes: undefined,
      anim(ctx, t) {
        const p = t % 5;
        const rest = 59;
        let y = rest;
        if (p < 0.9) {
          const k = p / 0.9;
          y = rest - 30 * (1 - k * k);
        } else if (p < 1.15) {
          y = rest - Math.sin(((p - 0.9) / 0.25) * Math.PI) * 2;
        } else if (p > 4.5) {
          y = rest - ((p - 4.5) / 0.5) ** 2 * 30;
        }
        ctx.save();
        ctx.beginPath();
        ctx.rect(P.x0 * S, P.y0 * S, (P.x1 - P.x0 + 1) * S, (P.y1 - P.y0 + 1) * S);
        ctx.clip();
        const yy = Math.round(y);
        for (let rw = 0; rw < 4; rw++) {
          const row = glasses[rw] as string;
          for (let cx = 0; cx < 20; cx++) if (row[cx] === '#') stitch(ctx, CX - 10 + cx, yy + rw, K);
        }
        stitch(ctx, CX - 8, yy, WH);
        stitch(ctx, CX - 7, yy, WH);
        stitch(ctx, CX + 2, yy, WH);
        stitch(ctx, CX + 3, yy, WH);
        ctx.restore();
      },
    } as Extras;
  },
};

// ---------------------------------------------------------------- haters
const haters: Motif = {
  id: 'haters',
  label: 'Haters Gonna Hate',
  bg: '#9fd8ff',
  draw({ g, r }) {
    g.rect(P.x0, 76, 66, 8, WH);
    g.rect(P.x0, 76, 66, 1, '#c8e4f5');
    const cx = 92;
    g.blob(cx, 72, 10, 9, WH);
    g.blob(cx, 58, 7, 7, WH);
    g.blob(cx, 48, 5, 5, WH);
    // hat
    g.rect(cx - 6, 43, 13, 2, K);
    g.rect(cx - 4, 36, 9, 8, K);
    g.rect(cx - 4, 41, 9, 1, RED);
    // shades
    g.rect(cx - 5, 47, 4, 2, K);
    g.rect(cx + 1, 47, 4, 2, K);
    g.rect(cx - 1, 47, 2, 1, K);
    g.rect(cx - 4, 47, 1, 1, WH);
    g.rect(cx + 2, 47, 1, 1, WH);
    // nose
    g.line(cx, 50, cx - 7, 51, '#ff8a00', 1);
    g.line(cx, 51, cx - 6, 52, '#ff8a00', 1);
    // scarf
    g.rect(cx - 6, 53, 13, 3, RED);
    g.rect(cx + 4, 55, 3, 8, RED);
    // arms
    g.line(cx - 7, 58, cx - 18, 52, BRN, 1);
    g.line(cx + 7, 60, cx + 14, 66, BRN, 1);
    g.line(cx + 14, 66, cx + 9, 68, BRN, 1);
    // buttons
    [60, 66, 72].forEach((y) => g.rect(cx, y, 2, 2, K));
    drawText(g, 'HATERS', 45, 40, WH, { outline: K });
    drawText(g, 'GONNA', 45, 49, WH, { outline: K });
    drawText(g, 'HATE', 45, 58, WH, { outline: K });
    sparkleDots(g, r, 4, [WH]);
    return { eyes: undefined };
  },
};

// ---------------------------------------------------------------- leeroy
function deer(g: Grid, x: number, y: number, big: boolean): void {
  const s = big ? 1.4 : 1;
  const c = BRN;
  g.line(x - 6 * s, y + 2, x - 8 * s, y + 7, c, 1);
  g.line(x - 3 * s, y + 3, x - 4 * s, y + 8, c, 1);
  g.line(x + 3 * s, y + 3, x + 5 * s, y + 8, c, 1);
  g.line(x + 6 * s, y + 2, x + 9 * s, y + 6, c, 1);
  g.ell(x, y, 8 * s, 3.5 * s, c);
  g.ell(x + 9 * s, y - 3 * s, 3 * s, 2.5 * s, c);
  g.px(x + 12 * s, y - 2 * s, RED);
  g.px(x + 11 * s, y - 2 * s, RED);
  g.px(x + 10 * s, y - 4 * s, K);
  g.line(x + 8 * s, y - 5 * s, x + 6 * s, y - 9 * s, '#c8a064', 1);
  g.line(x + 10 * s, y - 5 * s, x + 12 * s, y - 9 * s, '#c8a064', 1);
  g.line(x - 8 * s, y - 1, x - 10 * s, y - 3, c, 1);
}

const leeroy: Motif = {
  id: 'leeroy',
  label: 'Leeroy Jenkins Reindeer',
  bg: '#2b1a4a',
  draw({ g, r }) {
    for (let i = 0; i < 22; i++) g.px(P.x0 + Math.floor(r() * 66), P.y0 + Math.floor(r() * 46), WH);
    for (let i = 0; i < 9; i++) {
      const y = 52 + Math.floor(r() * 28);
      g.line(P.x0 + Math.floor(r() * 18), y, P.x0 + 14 + Math.floor(r() * 14), y, '#8a6bd6', 1);
    }
    deer(g, 66, 76, false);
    deer(g, 84, 64, false);
    deer(g, 96, 77, true);
    cap(g, ['LEEEROOOY'], ['JENKINS!!!']);
  },
};

// ---------------------------------------------------------------- over 9000
const over9000: Motif = {
  id: 'over9000',
  label: 'Cookies Over 9000',
  bg: '#ff9f1a',
  draw({ g }) {
    // hair spikes
    const sp: [number, number, number][] = [[-10, 45, -3], [-6, 41, 0], [-2, 38, -1], [3, 38, 1], [7, 41, 0], [11, 45, 3]];
    sp.forEach(([dx, ty]) => g.poly([[CX + dx - 3, 54], [CX + dx + 3, 54], [CX + dx, ty]], K, K));
    g.blob(CX, 58, 10, 9, SKN);
    g.rect(CX - 7, 54, 6, 2, K);
    g.rect(CX + 2, 54, 6, 2, K);
    g.line(CX - 6, 54, CX - 1, 56, K);
    g.line(CX + 7, 54, CX + 2, 56, K);
    g.rect(CX - 6, 57, 3, 2, K);
    g.rect(CX + 4, 57, 3, 2, K);
    g.rect(CX - 4, 63, 9, 1, K);
    g.rect(CX - 3, 64, 7, 1, WH);
    // scouter
    g.rect(CX - 11, 56, 12, 1, '#2f7a3a');
    g.blob(CX - 7, 59, 4, 3, '#35e06a');
    g.px(CX - 8, 58, WH);
    g.rect(CX - 12, 52, 2, 14, '#2f7a3a');
    centerText(g, "IT'S OVER", P.y0 + 1, WH, { outline: K });
    centerText(g, '9000', 63, WH, { shadow: K, scale: 2 }, CX);
    centerText(g, 'COOKIES!', 76, WH, { outline: K });
    g.blob(50, 50, 4, 4, '#c47a3a');
    [[48, 48], [52, 51], [49, 52]].forEach(([x, y]) => g.rect(x as number, y as number, 2, 2, K));
    return { eyes: undefined };
  },
};

export const MOTIFS: Motif[] = [
  doge,
  tuesday,
  onedoes,
  yuno,
  allyour,
  nyan,
  keepcalm,
  lolcat,
  rickroll,
  distracted,
  thisisfine,
  dealwithit,
  haters,
  leeroy,
  over9000,
];

export function drawMotif(m: Motif, ctx: MotifCtx): Extras {
  const { g } = ctx;
  g.rect(P.x0, P.y0, P.x1 - P.x0 + 1, P.y1 - P.y0 + 1, m.bg);
  g.clip = [P.x0, P.y0, P.x1, P.y1];
  const ex = m.draw(ctx) ?? {};
  g.clip = null;
  void W;
  void textWidth;
  return ex;
}
