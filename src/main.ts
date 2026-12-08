import './style.css';
import { type Built, build } from './build';
import { MOTIFS } from './motifs';
import { CH, CW, S, renderGrid } from './render';
import { W, H } from './grid';
import { drawDecor, pointer, state } from './decor';
import { Jingle, hitCounter, initTrail } from './fx';
import { mulberry32, shuffle } from './util';

function $<T extends HTMLElement>(sel: string): T {
  const el = document.querySelector<T>(sel);
  if (!el) throw new Error(`Missing ${sel} in index.html`);
  return el;
}

const canvas = $<HTMLCanvasElement>('#sweater');
const ctx = canvas.getContext('2d');
if (!ctx) throw new Error('No 2d canvas');
canvas.width = CW;
canvas.height = CH;

const base = document.createElement('canvas');
base.width = CW;
base.height = CH;
const bctx = base.getContext('2d') as CanvasRenderingContext2D;

let built: Built;
let genStart = 0;
const hist: { seed: number; m: number }[] = [];
let hIdx = -1;
let bag: number[] = [];

function nextMotif(): number {
  if (bag.length === 0) bag = shuffle(Math.random, MOTIFS.map((_, i) => i));
  return bag.pop() as number;
}

function paintBase(b: Built): void {
  bctx.clearRect(0, 0, CW, CH);
  // dark outline around the silhouette
  bctx.fillStyle = '#1a0a30';
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (b.grid.cells[y * W + x]) bctx.fillRect(x * S - 3, y * S - 3, S + 6, S + 6);
    }
  }
  renderGrid(bctx, b.grid);
}

// ----- UI -----
const el = {
  title: $('#title'),
  sub: $('#subtitle'),
  price: $('#price'),
  item: $('#item'),
  fname: $('#fname'),
  swatches: $('#swatches'),
  palname: $('#palname'),
  meme: $('#meme'),
  extras: $('#extras'),
  score: $('#score'),
  rating: $('#rating'),
  meter: $('#meter'),
  ticker: $('#ticker'),
};

for (let i = 0; i < 20; i++) el.meter.append(document.createElement('i'));

function setUI(b: Built): void {
  el.title.textContent = b.title;
  el.sub.textContent = `Featuring: ${b.motif.label}. Free shipping, no returns, no shame.`;
  el.price.textContent = b.price;
  el.item.textContent = `#${(b.seed % 100000).toString().padStart(5, '0')}`;
  el.fname.textContent = `${b.title.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 22)}.knit`;
  el.swatches.textContent = '';
  for (const c of [b.pal.base, b.pal.a, b.pal.b, b.pal.c, b.pal.d]) {
    const i = document.createElement('i');
    i.style.background = c;
    el.swatches.append(i);
  }
  el.palname.textContent = b.pal.name;
  el.meme.textContent = b.motif.label;
  const c = b.decor.counts;
  const parts: string[] = [];
  if (c.pom) parts.push(`${c.pom} pom-poms`);
  if (c.bell) parts.push(`${c.bell} jingle bells`);
  if (c.eye) parts.push(`${c.eye} googly eyes`);
  if (c.tinsel) parts.push(`${c.tinsel} tinsel`);
  if (c.led) parts.push(`${c.led} LED strand${c.led > 1 ? 's' : ''}`);
  el.extras.textContent = parts.join(', ') || 'nothing (suspicious)';
  el.score.textContent = String(b.score);
  el.rating.textContent = b.rating;
  const lit = Math.round(b.score / 5);
  [...el.meter.children].forEach((n, i) => {
    const seg = n as HTMLElement;
    const col = `hsl(${Math.max(0, 125 - i * 6.5)} 100% 50%)`;
    seg.className = i < lit ? 'on' : '';
    seg.style.background = i < lit ? col : '';
    seg.style.color = col;
  });
  el.ticker.textContent = `Now knitting: ${b.title} *** ${b.motif.label} *** embarrassment ${b.score}% *** ${b.rating} ***`;
}

function show(seed: number, m: number): void {
  built = build(seed, m);
  paintBase(built);
  setUI(built);
  genStart = location.search.includes("still") ? -1e6 : performance.now();
  try {
    window.history.replaceState(null, '', `#s=${seed}&m=${m}`);
  } catch {
    /* file:// or sandbox, who cares */
  }
}

function generate(): void {
  const seed = Math.floor(Math.random() * 1e9);
  const m = nextMotif();
  hist.length = hIdx + 1;
  hist.push({ seed, m });
  hIdx = hist.length - 1;
  show(seed, m);
}

function prev(): void {
  if (hIdx > 0) {
    hIdx--;
    const h = hist[hIdx] as { seed: number; m: number };
    show(h.seed, h.m);
  }
}

// ----- frame loop -----
function frame(now: number): void {
  const t = now / 1000;
  const c = ctx as CanvasRenderingContext2D;
  c.clearRect(0, 0, CW, CH);
  const reveal = Math.min(1, (now - genStart) / 750);
  c.save();
  if (reveal < 1) {
    c.beginPath();
    c.rect(0, 0, CW, CH * reveal);
    c.clip();
  }
  c.drawImage(base, 0, 0);
  const local = Math.max(0, (now - genStart - 750) / 1000);
  built.extras.anim?.(c, local);
  drawDecor(c, built.decor, t);
  c.restore();
  if (reveal < 1) {
    const y = CH * reveal;
    c.fillStyle = '#fff';
    c.fillRect(0, y - 1, CW, 3);
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.fillRect(0, y, CW, 6);
  }
  drawEq(t);
  requestAnimationFrame(frame);
}

// ----- eq + jingle -----
const jingle = new Jingle();
const eq = $<HTMLCanvasElement>('#eq');
const eqc = eq.getContext('2d') as CanvasRenderingContext2D;
const lcd = $('#lcd');
const playBtn = $<HTMLButtonElement>('#play');
function drawEq(t: number): void {
  eqc.clearRect(0, 0, eq.width, eq.height);
  const bars = 16;
  for (let i = 0; i < bars; i++) {
    const amp = jingle.playing
      ? 0.25 + 0.75 * Math.abs(Math.sin(t * (4 + (i % 5)) + i * 1.3) * Math.cos(t * 2.1 + i))
      : 0.08 + 0.06 * Math.sin(t * 2 + i);
    const h = Math.round(amp * eq.height);
    for (let y = 0; y < h; y += 3) {
      const f = y / eq.height;
      eqc.fillStyle = f > 0.75 ? '#ff3a3a' : f > 0.45 ? '#ffe600' : '#39ff14';
      eqc.fillRect(i * 7.5, eq.height - y - 2, 6, 2);
    }
  }
  const s = Math.floor(jingle.time());
  lcd.textContent = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// ----- download -----
function savePng(): void {
  const out = document.createElement('canvas');
  out.width = CW + 120;
  out.height = CH + 190;
  const o = out.getContext('2d') as CanvasRenderingContext2D;
  const g = o.createLinearGradient(0, 0, out.width, out.height);
  ['#ffc6ee', '#bfe9ff', '#d8ffd0', '#fff3b0', '#f2c6ff'].forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
  o.fillStyle = g;
  o.fillRect(0, 0, out.width, out.height);
  o.font = '900 54px Impact, "Arial Black", sans-serif';
  o.textAlign = 'center';
  o.lineWidth = 6;
  o.strokeStyle = '#1b1f6a';
  o.strokeText('UGLY SWEATER 2000', out.width / 2, 62);
  o.fillStyle = '#ffffff';
  o.fillText('UGLY SWEATER 2000', out.width / 2, 62);
  o.drawImage(canvas, 60, 84);
  o.font = '700 34px "Comic Sans MS", "Comic Neue", cursive';
  o.fillStyle = '#c4126f';
  o.fillText(built.title, out.width / 2, CH + 134);
  o.font = '20px "Comic Sans MS", "Comic Neue", cursive';
  o.fillStyle = '#3a3a8a';
  o.fillText(`${built.motif.label} - embarrassment ${built.score}% - ${built.rating}`, out.width / 2, CH + 170);
  out.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${el.fname.textContent?.replace('.knit', '') ?? 'ugly-sweater'}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }, 'image/png');
}

// ----- wiring -----
$('#gen').addEventListener('click', generate);
$('#next').addEventListener('click', generate);
$('#prev').addEventListener('click', prev);
$('#dl').addEventListener('click', savePng);
const lightsBtn = $<HTMLButtonElement>('#lights');
lightsBtn.addEventListener('click', () => {
  state.lights = !state.lights;
  lightsBtn.textContent = `Lights: ${state.lights ? 'ON' : 'OFF'}`;
  lightsBtn.setAttribute('aria-pressed', String(state.lights));
});
playBtn.addEventListener('click', () => {
  const on = jingle.toggle();
  playBtn.classList.toggle('on', on);
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement) && !e.repeat) {
    e.preventDefault();
    generate();
  } else if (e.code === 'ArrowLeft') prev();
  else if (e.code === 'ArrowRight') generate();
});
window.addEventListener(
  'pointermove',
  (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * CW;
    pointer.y = ((e.clientY - r.top) / r.height) * CH;
    pointer.t = performance.now() / 1000;
  },
  { passive: true },
);

initTrail();
hitCounter($('#counter'));

const m = /s=(\d+)&m=(\d+)/.exec(location.hash);
if (m) {
  const seed = Number(m[1]);
  const mi = Math.min(MOTIFS.length - 1, Number(m[2]));
  hist.push({ seed, m: mi });
  hIdx = 0;
  show(seed, mi);
} else {
  const seed = Math.floor(mulberry32(Date.now())() * 1e9);
  const mi = nextMotif();
  hist.push({ seed, m: mi });
  hIdx = 0;
  show(seed, mi);
}
requestAnimationFrame(frame);
