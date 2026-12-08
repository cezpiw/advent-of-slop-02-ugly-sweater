// A grid of stitches. Everything on the sweater is painted here, one chunky pixel at a time.
export const W = 152;
export const H = 116;
export type Pt = [number, number];

export class Grid {
  cells: (string | null)[] = new Array<string | null>(W * H).fill(null);
  clip: [number, number, number, number] | null = null;

  px(x: number, y: number, c: string | null): void {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= W || yi >= H) return;
    if (this.clip) {
      const [a, b, c2, d] = this.clip;
      if (xi < a || xi > c2 || yi < b || yi > d) return;
    }
    this.cells[yi * W + xi] = c;
  }

  get(x: number, y: number): string | null {
    if (x < 0 || y < 0 || x >= W || y >= H) return null;
    return this.cells[y * W + x] ?? null;
  }

  rect(x: number, y: number, w: number, h: number, c: string): void {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c);
  }

  ell(cx: number, cy: number, rx: number, ry: number, c: string): void {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = (x - cx) / (rx + 0.5);
        const dy = (y - cy) / (ry + 0.5);
        if (dx * dx + dy * dy <= 1) this.px(x, y, c);
      }
    }
  }

  /** Ellipse with a dark outline. */
  blob(cx: number, cy: number, rx: number, ry: number, fill: string, line = '#241028'): void {
    this.ell(cx, cy, rx + 1, ry + 1, line);
    this.ell(cx, cy, rx, ry, fill);
  }

  line(x0: number, y0: number, x1: number, y1: number, c: string, t = 1): void {
    let x = Math.round(x0);
    let y = Math.round(y0);
    const xe = Math.round(x1);
    const ye = Math.round(y1);
    const dx = Math.abs(xe - x);
    const dy = -Math.abs(ye - y);
    const sx = x < xe ? 1 : -1;
    const sy = y < ye ? 1 : -1;
    let err = dx + dy;
    for (let n = 0; n < 1000; n++) {
      this.rect(x, y, t, t, c);
      if (x === xe && y === ye) break;
      const e2 = 2 * err;
      if (e2 >= dy) {
        err += dy;
        x += sx;
      }
      if (e2 <= dx) {
        err += dx;
        y += sy;
      }
    }
  }

  poly(pts: Pt[], fill: string, line?: string): void {
    let minY = Infinity;
    let maxY = -Infinity;
    for (const p of pts) {
      minY = Math.min(minY, p[1]);
      maxY = Math.max(maxY, p[1]);
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i] as Pt;
        const b = pts[(i + 1) % pts.length] as Pt;
        const ya = a[1];
        const yb = b[1];
        const yy = y + 0.5;
        if ((ya <= yy && yb > yy) || (yb <= yy && ya > yy)) {
          xs.push(a[0] + ((yy - ya) / (yb - ya)) * (b[0] - a[0]));
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.round(xs[k] as number); x < Math.round(xs[k + 1] as number); x++) this.px(x, y, fill);
      }
    }
    if (line) {
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i] as Pt;
        const b = pts[(i + 1) % pts.length] as Pt;
        this.line(a[0], a[1], b[0], b[1], line);
      }
    }
  }
}
