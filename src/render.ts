// Turns grid cells into knitted "V" stitches on a canvas.
import { type Grid, W, H } from './grid';
import { shade } from './util';

export const S = 7; // canvas pixels per stitch
export const CW = W * S;
export const CH = H * S;

interface Look {
  base: string;
  dark: string;
  light: string;
}
const cache = new Map<string, Look>();

function look(c: string, v: number): Look {
  const key = `${c}|${v}`;
  let l = cache.get(key);
  if (!l) {
    const b = v === 0 ? c : v === 1 ? shade(c, 0.06) : shade(c, -0.07);
    l = { base: b, dark: shade(b, -0.5), light: shade(b, 0.38) };
    cache.set(key, l);
  }
  return l;
}

export function stitch(ctx: CanvasRenderingContext2D, gx: number, gy: number, color: string): void {
  const l = look(color, (gx * 7 + gy * 13) % 3);
  const px = gx * S;
  const py = gy * S;
  ctx.fillStyle = l.dark;
  ctx.fillRect(px, py, S, S);
  const h = S / 2;
  ctx.fillStyle = l.base;
  ctx.beginPath();
  ctx.moveTo(px + 0.5, py + 0.4);
  ctx.lineTo(px + h, py + S * 0.5);
  ctx.lineTo(px + h, py + S - 0.4);
  ctx.lineTo(px + 0.5, py + S * 0.55);
  ctx.closePath();
  ctx.moveTo(px + S - 0.5, py + 0.4);
  ctx.lineTo(px + h, py + S * 0.5);
  ctx.lineTo(px + h, py + S - 0.4);
  ctx.lineTo(px + S - 0.5, py + S * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = l.light;
  ctx.fillRect(px + 1, py + 0.6, 1.4, 1.4);
  ctx.fillRect(px + S - 2.4, py + 0.6, 1.4, 1.4);
}

export function renderGrid(ctx: CanvasRenderingContext2D, g: Grid): void {
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const c = g.cells[y * W + x];
      if (c) stitch(ctx, x, y, c);
    }
  }
}
