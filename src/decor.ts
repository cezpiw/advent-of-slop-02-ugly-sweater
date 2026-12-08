// Stuck-on "3D" decorations: pom-poms, jingle bells, tinsel, googly eyes, blinking LED lights, sparkles.
import { type Rnd, pick, int, shade } from './util';
import { S, stitch } from './render';
import { zone, sleeveXl, BL, BR, COLLAR } from './sweater';
import { W } from './grid';
import type { Eye } from './types';

export interface Pt2 {
  x: number;
  y: number;
}

export type Deco =
  | { k: 'pom'; x: number; y: number; r: number; c: string; fuzz: number[] }
  | { k: 'bell'; x: number; y: number; r: number; ph: number }
  | { k: 'eye'; x: number; y: number; r: number; ph: number }
  | { k: 'tinsel'; strands: { x: number; y: number; dx: number; dy: number; c: string }[] }
  | { k: 'led'; x0: number; y0: number; x1: number; y1: number; sag: number; n: number; mode: number };

export interface Sparkle {
  x: number;
  y: number;
  ph: number;
}

export const pointer: { x: number; y: number; t: number } = { x: 0, y: 0, t: -99 };
export const state = { lights: true };

const TINSEL_COLORS = ['#f3f3ff', '#ff5ac8', '#ffd23a', '#5ae0ff', '#c9c9d8'];
const LED_COLORS = ['#ff2a2a', '#2aff5a', '#ffe02a', '#2a8cff', '#ff4fd8'];

function quad(a: number, c: number, b: number, t: number): number {
  const u = 1 - t;
  return u * u * a + 2 * u * t * c + t * t * b;
}

function swagPoints(x0: number, y0: number, x1: number, y1: number, sag: number, n: number): Pt2[] {
  const out: Pt2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push({ x: quad(x0, (x0 + x1) / 2, x1, t), y: quad(y0, (y0 + y1) / 2 + sag * 2, y1, t) });
  }
  return out;
}

function makeTinsel(r: Rnd, pts: Pt2[]): Deco {
  const strands: { x: number; y: number; dx: number; dy: number; c: string }[] = [];
  const main = pick(r, TINSEL_COLORS);
  for (const p of pts) {
    for (let k = 0; k < 3; k++) {
      const a = r() * Math.PI * 2;
      const l = 1.2 + r() * 2.6;
      strands.push({ x: p.x, y: p.y, dx: Math.cos(a) * l, dy: Math.sin(a) * l, c: r() < 0.5 ? main : pick(r, TINSEL_COLORS) });
    }
  }
  return { k: 'tinsel', strands };
}

function makePom(r: Rnd, x: number, y: number, rad: number, colors: string[]): Deco {
  const fuzz: number[] = [];
  for (let i = 0; i < 26; i++) fuzz.push(r());
  return { k: 'pom', x, y, r: rad, c: pick(r, colors), fuzz };
}

export interface DecorSet {
  decos: Deco[];
  sparkles: Sparkle[];
  counts: { pom: number; bell: number; eye: number; tinsel: number; led: number };
}

export function makeDecor(r: Rnd, pal: string[], motifEyes: Eye[]): DecorSet {
  const decos: Deco[] = [];
  const counts = { pom: 0, bell: 0, eye: 0, tinsel: 0, led: 0 };
  const lx = (y: number) => sleeveXl(y) + 10;
  const rx = (y: number) => W - 1 - lx(y);
  const pomColors = ['#fffaf0', '#ff2a4a', '#ffe02a', '#ff4fd8', '#2aff9a', ...pal];

  const ledSlots = [
    { x0: BL - 2, y0: 24, x1: BR + 1, y1: 24, sag: 5 },
    { x0: BL, y0: 85, x1: BR - 1, y1: 85, sag: 6 },
  ];
  const nled = pick(r, [0, 1, 1, 2]);
  const ledPick = ledSlots.sort(() => r() - 0.5).slice(0, nled);
  for (const s of ledPick) {
    decos.push({ k: 'led', ...s, n: int(r, 9, 13), mode: int(r, 0, 2) });
    counts.led++;
  }

  const tinselOpts: Pt2[][] = [
    swagPoints(BL + 1, 104, BR - 2, 104, 2, 60),
    swagPoints(BL, 36, BR - 1, 36, 3, 60),
    (() => {
      const o: Pt2[] = [];
      for (let i = 0; i <= 40; i++) {
        const a = Math.PI * (0.05 + (i / 40) * 0.9);
        o.push({ x: COLLAR.cx - Math.cos(a) * 17, y: COLLAR.cy + Math.sin(a) * 12 });
      }
      return o;
    })(),
    swagPoints(lx(76) - 9, 69, lx(76) + 9, 69, 1, 18),
    swagPoints(rx(76) - 9, 69, rx(76) + 9, 69, 1, 18),
  ];
  const nt = pick(r, [1, 1, 2, 2, 3]);
  const tOrder = tinselOpts.map((p, i) => ({ p, k: r() + (i > 2 ? 0.2 : 0) })).sort((a, b) => a.k - b.k);
  for (let i = 0; i < nt; i++) {
    const o = tOrder[i];
    if (o) {
      decos.push(makeTinsel(r, o.p));
      counts.tinsel++;
    }
  }

  const pomSlots: Pt2[] = [
    { x: lx(77), y: 78 },
    { x: rx(77), y: 78 },
    { x: sleeveXl(17) + 4, y: 19 },
    { x: W - 1 - (sleeveXl(17) + 4), y: 19 },
    { x: 42, y: 37 },
    { x: 109, y: 37 },
    { x: 42, y: 84 },
    { x: 109, y: 84 },
    { x: BL + 4, y: 103 },
    { x: BR - 5, y: 103 },
    { x: 76, y: 25 },
    { x: 76, y: 94 },
  ];
  const np = int(r, 3, 6);
  const used = new Set<number>();
  for (let i = 0; i < np; i++) {
    const idx = int(r, 0, pomSlots.length - 1);
    if (used.has(idx)) continue;
    used.add(idx);
    const s = pomSlots[idx] as Pt2;
    decos.push(makePom(r, s.x, s.y, 2.6 + r() * 1.8, pomColors));
    counts.pom++;
    if (r() < 0.22) {
      decos.push({ k: 'eye', x: s.x - 1, y: s.y - 0.5, r: 1.8, ph: r() * 6 });
      decos.push({ k: 'eye', x: s.x + 1.6, y: s.y - 0.5, r: 1.8, ph: r() * 6 });
      counts.eye += 2;
    }
  }

  const bellSlots: Pt2[] = [
    { x: lx(77), y: 82 },
    { x: rx(77), y: 82 },
    { x: 50, y: 110 },
    { x: 63, y: 111 },
    { x: 76, y: 110 },
    { x: 89, y: 111 },
    { x: 102, y: 110 },
    { x: 76, y: 30 },
    { x: 50, y: 90 },
    { x: 102, y: 90 },
  ];
  const nb = int(r, 2, 5);
  const usedB = new Set<number>();
  for (let i = 0; i < nb; i++) {
    const idx = int(r, 0, bellSlots.length - 1);
    if (usedB.has(idx)) continue;
    usedB.add(idx);
    const s = bellSlots[idx] as Pt2;
    decos.push({ k: 'bell', x: s.x, y: s.y, r: 2.2 + r() * 1.2, ph: r() * 6 });
    counts.bell++;
  }

  for (const e of motifEyes) {
    if (r() < 0.85) {
      decos.push({ k: 'eye', x: e.x + 0.5, y: e.y + 0.5, r: e.r, ph: r() * 6 });
      counts.eye++;
    }
  }
  const eyeSlots: Pt2[] = [
    { x: lx(52), y: 52 },
    { x: rx(52), y: 52 },
    { x: lx(30), y: 30 },
    { x: rx(30), y: 30 },
    { x: 56, y: 96 },
    { x: 96, y: 100 },
  ];
  const ne = int(r, 0, 3);
  for (let i = 0; i < ne; i++) {
    const s = eyeSlots[int(r, 0, eyeSlots.length - 1)] as Pt2;
    const rad = 2.4 + r() * 1.6;
    decos.push({ k: 'eye', x: s.x - rad, y: s.y, r: rad, ph: r() * 6 });
    decos.push({ k: 'eye', x: s.x + rad, y: s.y + (r() < 0.5 ? 0 : 1), r: rad * (0.8 + r() * 0.4), ph: r() * 6 });
    counts.eye += 2;
  }

  const sparkles: Sparkle[] = [];
  for (let n = 0; n < 400 && sparkles.length < 26; n++) {
    const x = int(r, 6, W - 7);
    const y = int(r, 3, 100);
    const z = zone(x, y);
    if (z === 'body' || z === 'sleeve') sparkles.push({ x, y, ph: r() * 4 });
  }
  return { decos, sparkles, counts };
}

function glow(ctx: CanvasRenderingContext2D, x: number, y: number, rad: number, color: string, a: number): void {
  const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = a;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawPom(ctx: CanvasRenderingContext2D, d: Extract<Deco, { k: 'pom' }>): void {
  const cx = d.x * S;
  const cy = d.y * S;
  const R = d.r * S;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(cx + 2, cy + R * 0.9, R * 0.95, R * 0.35, 0, 0, Math.PI * 2);
  ctx.fill();
  const lite = shade(d.c, 0.35);
  const dark = shade(d.c, -0.3);
  for (let i = 0; i < d.fuzz.length; i++) {
    const a = (i / d.fuzz.length) * Math.PI * 2;
    const rr = R * (0.88 + (d.fuzz[i] as number) * 0.28);
    ctx.fillStyle = i % 3 === 0 ? dark : d.c;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, S * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }
  const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.05);
  g.addColorStop(0, lite);
  g.addColorStop(0.55, d.c);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lite;
  ctx.lineWidth = 1;
  for (let i = 0; i < 10; i++) {
    const a = (d.fuzz[i] as number) * 6.28;
    const rr = R * 0.7 * (d.fuzz[i + 10] as number);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    ctx.lineTo(cx + Math.cos(a + 0.6) * (rr + 3), cy + Math.sin(a + 0.6) * (rr + 3));
    ctx.stroke();
  }
  ctx.restore();
}

function drawBell(ctx: CanvasRenderingContext2D, d: Extract<Deco, { k: 'bell' }>, t: number): void {
  const R = d.r * S;
  ctx.save();
  ctx.translate(d.x * S, (d.y - d.r) * S);
  ctx.rotate(Math.sin(t * 2.4 + d.ph) * 0.22);
  ctx.strokeStyle = '#8a6a00';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -2, 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.translate(0, R + 2);
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.arc(2, R * 0.2, R, 0, Math.PI * 2);
  ctx.fill();
  const g = ctx.createRadialGradient(-R * 0.4, -R * 0.45, R * 0.1, 0, 0, R * 1.1);
  g.addColorStop(0, '#fff7b0');
  g.addColorStop(0.45, '#ffcf2e');
  g.addColorStop(1, '#a8740a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6b4a00';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#4a3200';
  ctx.beginPath();
  ctx.ellipse(0, R * 0.25, R * 0.55, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-0.8, R * 0.25, 1.6, R * 0.7);
  ctx.restore();
}

function drawEye(ctx: CanvasRenderingContext2D, d: Extract<Deco, { k: 'eye' }>, t: number): void {
  const cx = d.x * S;
  const cy = d.y * S;
  const R = d.r * S;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.arc(cx + 1.5, cy + 2, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = '#1a1020';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  let ox: number;
  let oy: number;
  if (t - pointer.t < 6) {
    const dx = pointer.x - cx;
    const dy = pointer.y - cy;
    const l = Math.hypot(dx, dy) || 1;
    ox = (dx / l) * R * 0.42;
    oy = (dy / l) * R * 0.42;
  } else {
    ox = Math.sin(t * 2.2 + d.ph) * R * 0.38;
    oy = Math.cos(t * 1.7 + d.ph * 2) * R * 0.38;
  }
  ctx.fillStyle = '#1a1020';
  ctx.beginPath();
  ctx.arc(cx + ox, cy + oy, R * 0.48, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(cx + ox - R * 0.15, cy + oy - R * 0.17, R * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTinsel(ctx: CanvasRenderingContext2D, d: Extract<Deco, { k: 'tinsel' }>, t: number): void {
  ctx.save();
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  d.strands.forEach((s, i) => {
    ctx.strokeStyle = s.c;
    ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t * 5 + i * 1.7);
    ctx.beginPath();
    ctx.moveTo(s.x * S, s.y * S);
    ctx.lineTo((s.x + s.dx) * S, (s.y + s.dy) * S);
    ctx.stroke();
  });
  ctx.restore();
}

function drawLed(ctx: CanvasRenderingContext2D, d: Extract<Deco, { k: 'led' }>, t: number): void {
  const pts = swagPoints(d.x0, d.y0, d.x1, d.y1, d.sag, 40);
  ctx.save();
  ctx.strokeStyle = '#0b3d1c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x * S, p.y * S) : ctx.lineTo(p.x * S, p.y * S)));
  ctx.stroke();
  for (let i = 0; i < d.n; i++) {
    const tt = (i + 0.5) / d.n;
    const px = quad(d.x0, (d.x0 + d.x1) / 2, d.x1, tt) * S;
    const py = quad(d.y0, (d.y0 + d.y1) / 2 + d.sag * 2, d.y1, tt) * S;
    const col = LED_COLORS[i % LED_COLORS.length] as string;
    let on: number;
    if (!state.lights) on = 0.12;
    else if (d.mode === 0) on = (((i - t * 3.5) % 4) + 4) % 4 < 2 ? 1 : 0.18;
    else if (d.mode === 1) on = Math.floor(t * 2 + i) % 2 === 0 ? 1 : 0.2;
    else on = 0.45 + 0.55 * Math.abs(Math.sin(t * 2.2 + i * 0.5));
    ctx.fillStyle = '#144a24';
    ctx.fillRect(px - 2, py - 2, 4, 5);
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, px, py + 5, 17, col, on * 0.85);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.35 + 0.65 * on;
    ctx.beginPath();
    ctx.ellipse(px, py + 5, 3.4, 4.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillRect(px - 1.5, py + 2.5, 1.4, 1.8);
  }
  ctx.restore();
}

export function drawDecor(ctx: CanvasRenderingContext2D, set: DecorSet, t: number): void {
  for (const d of set.decos) if (d.k === 'tinsel') drawTinsel(ctx, d, t);
  for (const d of set.decos) if (d.k === 'led') drawLed(ctx, d, t);
  for (const d of set.decos) if (d.k === 'pom') drawPom(ctx, d);
  for (const d of set.decos) if (d.k === 'bell') drawBell(ctx, d, t);
  for (const d of set.decos) if (d.k === 'eye') drawEye(ctx, d, t);
  for (const s of set.sparkles) {
    const ph = Math.floor(t * 2.5 + s.ph) % 5;
    if (ph > 2) continue;
    stitch(ctx, s.x, s.y, '#ffffff');
    if (ph === 1) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) stitch(ctx, s.x + dx, s.y + dy, '#fff7a8');
    }
  }
}

export function scoreOf(counts: DecorSet['counts'], clash: number): number {
  const raw = counts.pom * 6 + counts.bell * 5 + counts.eye * 4 + counts.tinsel * 9 + counts.led * 11 + clash;
  return Math.min(100, Math.round((raw / 150) * 100));
}
