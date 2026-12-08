// Y2K extras: star cursor trail, chiptune jingle, hit counter.

export function initTrail(): void {
  const cv = document.querySelector<HTMLCanvasElement>('#trail');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  const size = () => {
    cv.width = window.innerWidth;
    cv.height = window.innerHeight;
  };
  size();
  window.addEventListener('resize', size);
  interface P {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    hue: number;
  }
  const ps: P[] = [];
  let running = false;
  let lastX = -100;
  let lastY = -100;
  let hue = 0;
  const loop = (): void => {
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i] as P;
      p.life -= 0.022;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.05;
      if (p.life <= 0) {
        ps.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.min(1, p.life * 1.6);
      ctx.fillStyle = `hsl(${p.hue} 100% 62%)`;
      const x = Math.round(p.x);
      const y = Math.round(p.y);
      const s = p.life > 0.5 ? 3 : 2;
      ctx.fillRect(x - s, y, s * 2 + 1, 1 + (s > 2 ? 0 : 0));
      ctx.fillRect(x, y - s, 1, s * 2 + 1);
      ctx.fillStyle = '#fff';
      ctx.fillRect(x, y, 1, 1);
    }
    ctx.globalAlpha = 1;
    if (ps.length) requestAnimationFrame(loop);
    else running = false;
  };
  const spawn = (x: number, y: number): void => {
    if (Math.hypot(x - lastX, y - lastY) < 9) return;
    lastX = x;
    lastY = y;
    hue = (hue + 23) % 360;
    ps.push({ x, y, vx: (Math.random() - 0.5) * 0.8, vy: Math.random() * 0.4, life: 1, hue });
    if (ps.length > 90) ps.shift();
    if (!running) {
      running = true;
      requestAnimationFrame(loop);
    }
  };
  window.addEventListener('pointermove', (e) => spawn(e.clientX, e.clientY), { passive: true });
}

// ---- Jingle Bells, square wave, no files ----
const NOTE: Record<string, number> = { C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99, A: 880, B: 987.77, c: 1046.5 };
const TUNE: [string, number][] = [
  ['E', 1], ['E', 1], ['E', 2], ['E', 1], ['E', 1], ['E', 2], ['E', 1], ['G', 1], ['C', 1.5], ['D', 0.5], ['E', 4],
  ['F', 1], ['F', 1], ['F', 1.5], ['F', 0.5], ['F', 1], ['E', 1], ['E', 1], ['E', 0.5], ['E', 0.5], ['E', 1], ['D', 1], ['D', 1], ['E', 1], ['D', 2], ['G', 2],
  ['E', 1], ['E', 1], ['E', 2], ['E', 1], ['E', 1], ['E', 2], ['E', 1], ['G', 1], ['C', 1.5], ['D', 0.5], ['E', 4],
  ['F', 1], ['F', 1], ['F', 1.5], ['F', 0.5], ['F', 1], ['E', 1], ['E', 1], ['E', 0.5], ['E', 0.5], ['G', 1], ['G', 1], ['F', 1], ['D', 1], ['C', 4],
];

export class Jingle {
  playing = false;
  elapsed = 0;
  private ac: AudioContext | null = null;
  private timer = 0;
  private startAt = 0;

  toggle(): boolean {
    if (this.playing) this.stop();
    else this.start();
    return this.playing;
  }

  private start(): void {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ac = new AC();
    this.playing = true;
    this.schedule();
  }

  private schedule(): void {
    const ac = this.ac;
    if (!ac) return;
    const beat = 0.2;
    let t = ac.currentTime + 0.05;
    this.startAt = t;
    const master = ac.createGain();
    master.gain.value = 0.07;
    master.connect(ac.destination);
    for (const [n, b] of TUNE) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'square';
      o.frequency.value = NOTE[n] ?? 440;
      g.gain.setValueAtTime(1, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + b * beat * 0.95);
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + b * beat);
      t += b * beat;
    }
    this.timer = window.setTimeout(() => this.schedule(), (t - ac.currentTime) * 1000);
  }

  time(): number {
    return this.ac && this.playing ? this.ac.currentTime - this.startAt : 0;
  }

  stop(): void {
    this.playing = false;
    window.clearTimeout(this.timer);
    void this.ac?.close();
    this.ac = null;
  }
}

export function hitCounter(el: HTMLElement): void {
  let n = 0;
  try {
    n = Number(localStorage.getItem('ugly-sweater-visits') ?? '0') + 1;
    localStorage.setItem('ugly-sweater-visits', String(n));
  } catch {
    n = 1;
  }
  const digits = String(4217 + n * 3).padStart(7, '0');
  el.textContent = '';
  for (const d of digits) {
    const b = document.createElement('b');
    b.textContent = d;
    el.append(b);
  }
}
