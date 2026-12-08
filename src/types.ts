import type { Grid } from './grid';
import type { Rnd } from './util';

export interface Pal {
  name: string;
  base: string;
  a: string;
  b: string;
  c: string;
  d: string;
  bandBg: string;
  rib: string;
  ribDark: string;
}

export interface Eye {
  x: number;
  y: number;
  r: number;
}

export interface Extras {
  eyes?: Eye[];
  /** Animated overlay, drawn each frame in canvas pixels. t in seconds. */
  anim?: (ctx: CanvasRenderingContext2D, t: number) => void;
}

export interface MotifCtx {
  g: Grid;
  pal: Pal;
  r: Rnd;
}

export interface Motif {
  id: string;
  label: string;
  bg: string;
  draw(m: MotifCtx): Extras | void;
}

// The picture panel in the middle of the sweater (inner area).
export const P = { x0: 43, y0: 38, x1: 108, y1: 83 } as const;
export const CX = 76;
