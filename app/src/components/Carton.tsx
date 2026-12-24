import { useEffect, useRef } from 'react';
import cardUrl from '../assets/box/card.webp';
import alaUrl from '../assets/box/label-ala.webp';
import mowUrl from '../assets/box/label-mow.webp';
import marksUrl from '../assets/box/marks.webp';
import tapeUrl from '../assets/box/tape.webp';
import type { RouteKey } from '../config';
import { fmt } from '../lib/calc';

export interface Dims { l: number; w: number; h: number; q: number }
const MAX = 64;
const pen = (c: HTMLCanvasElement) => c.getContext('2d') as CanvasRenderingContext2D;
type P = [number, number];

/** The most compact stack for q cartons of this shape. */
function pack({ l, w, h, q }: Dims) {
  let best = [q, 1, 1], score = Infinity;
  for (let nx = 1; nx <= q; nx++) for (let ny = 1; ny <= Math.ceil(q / nx); ny++) {
    const nz = Math.ceil(q / (nx * ny)), s = Math.max(nx * l, ny * h * 1.1, nz * w) + 0.12 * (nx * l + ny * h + nz * w) + (nx * ny * nz - q) * 0.02 * l;
    if (s < score) { score = s; best = [nx, ny, nz]; }
  }
  return best as [number, number, number];
}
/** Where one centimetre along the length, into the depth and upwards goes on the screen. */
const YAW = 0.6, TILT = 0.42, X: P = [Math.cos(YAW), Math.sin(YAW) * Math.sin(TILT)], Z: P = [Math.sin(YAW), -Math.cos(YAW) * Math.sin(TILT)], Y: P = [0, -Math.cos(TILT)];

type Art = Record<'card' | 'ala' | 'mow' | 'marks' | 'tape', HTMLCanvasElement[]> & { shade: HTMLCanvasElement };
let art: Promise<Art> | undefined, stamp: HTMLCanvasElement | undefined;
/** Pictures are shrunk to the size they are seen at once, in halves so they stay crisp. Every later stamp is cheap.
 *  Smaller copies are kept too: a far label drawn from a big picture would shimmer. */
function shrink(i: HTMLImageElement, w: number) {
  const out: HTMLCanvasElement[] = [];
  let src: CanvasImageSource = i, sw = i.naturalWidth, sh = i.naturalHeight;
  for (;;) { const nw = Math.max(w, Math.round(sw / 2)), nh = Math.round((sh * nw) / sw), c = document.createElement('canvas'); c.width = nw; c.height = nh; const g = pen(c); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, nw, nh); if (nw <= w) { out.push(c); if (out.length === 4) return out; w = Math.round(w / 2); } src = c; sw = nw; sh = nh; }
}
/** the smallest copy that still has enough detail for `px` screen pixels */
const fit = (list: HTMLCanvasElement[], px: number) => { let b = list[0]; for (const c of list) if (c.width >= px * 0.8) b = c; return b; };
/** a soft square, laid on the floor as the shadow */
function softSquare() { const c = document.createElement('canvas'); c.width = c.height = 96; const g = pen(c), d = g.createImageData(96, 96), f = (t: number) => { const v = Math.min(1, Math.max(0, (47.5 - Math.abs(t - 47.5)) / 26)); return v * v * (3 - 2 * v); }; for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) { const i = (y * 96 + x) * 4; d.data[i + 1] = 4; d.data[i + 2] = 10; d.data[i + 3] = 225 * f(x) * f(y); } g.putImageData(d, 0, 0); return c; }
const loadArt = () => (art ??= Promise.all(([['card', cardUrl, 512], ['ala', alaUrl, 400], ['mow', mowUrl, 400], ['marks', marksUrl, 320], ['tape', tapeUrl, 400]] as const).map(async ([k, src, w]) => { const i = new Image(); i.src = src; await i.decode(); return [k, shrink(i, w)] as const; })).then((a) => ({ ...Object.fromEntries(a), shade: softSquare() }) as Art));

/** A drawing, not a 3D scene: one carton is painted once and stamped as many times as needed, and only when a number changes. */
export function Carton({ dims: { l, w, h, q }, route }: { dims: Dims; route: RouteKey }) {
  const ref = useRef<HTMLCanvasElement>(null), again = useRef<() => void>(() => {});
  useEffect(() => {
    let alive = true, raf = 0; const cv = ref.current!, D = { l: Math.max(l, 1), w: Math.max(w, 1), h: Math.max(h, 1), q: Math.min(Math.max(q, 1), MAX) };
    const draw = (a: Art) => {
      const vw = cv.clientWidth, vh = cv.clientHeight; if (!vw || !vh) return;
      const dpr = Math.min(devicePixelRatio || 1, 2), cw = Math.round(vw * dpr), ch = Math.round(vh * dpr); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; }
      const c = pen(cv); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cw, ch);
      const [nx, ny, nz] = pack(D), LX = nx * D.l, LY = ny * D.h, LZ = nz * D.w;
      // small parcels stay visibly smaller than big ones, everything stays in frame
      const ew = LX * X[0] + LZ * Z[0], eh = LX * X[1] - LZ * Z[1] - LY * Y[1], room = Math.min((vw - 120) / ew, (vh - 92) / eh), k = room * Math.min(1, 0.62 + 0.38 * Math.pow(Math.min(1, Math.max(LX, LY, LZ) / 150), 0.6)), u = k * dpr;
      const at = (x: number, y: number, z: number): P => [ox + (x * X[0] + z * Z[0]) * u, oy + (x * X[1] + z * Z[1] + y * Y[1]) * u];
      let ox = 0, oy = 0; ox = (cw - ew * u) / 2; oy = (ch - eh * u) / 2 + (LY * -Y[1] + LZ * -Z[1]) * u - 6 * dpr;

      // ---- floor shadow
      const m = 11 / k + Math.max(LX, LZ) * 0.05, f0 = at(-m, 0, -m); // a little wider than the stack, melting at the rim
      c.save(); c.setTransform(X[0] * u, X[1] * u, Z[0] * u, Z[1] * u, f0[0] + 5 * dpr, f0[1] + 7 * dpr); c.drawImage(a.shade, 0, 0, LX + m * 2, LZ + m * 2); c.restore();

      // ---- one carton
      const card = fit(a.card, 62 * u);
      const pad = 3 * dpr, one = D.q === 1, sw = Math.ceil((D.l * X[0] + D.w * Z[0]) * u + pad * 2), shh = Math.ceil((D.l * X[1] - D.w * Z[1] - D.h * Y[1]) * u + pad * 2), S = one ? cv : (stamp ??= document.createElement('canvas')); if (!one) { S.width = sw; S.height = shh; }
      const s = pen(S), [bx, by] = one ? at(0, 0, 0) : [pad, pad + (-D.h * Y[1] - D.w * Z[1]) * u]; // front-left-bottom corner inside the stamp
      const wall = (o: [number, number, number], ex: P, ey: P, W: number, H: number, shade: [number, number], paint: (g: CanvasRenderingContext2D) => void) => {
        const px = bx + (o[0] * X[0] + o[2] * Z[0]) * u, py = by + (o[0] * X[1] + o[2] * Z[1] + o[1] * Y[1]) * u;
        s.save(); s.setTransform(ex[0] * u, ex[1] * u, ey[0] * u, ey[1] * u, px, py); // one unit = one centimetre on this wall
        const board = s.createPattern(card, 'repeat')!; board.setTransform(new DOMMatrix().scale(62 / card.width)); s.fillStyle = board; s.fillRect(0, 0, W, H);
        paint(s);
        const g = s.createLinearGradient(0, 0, W * 0.25, H); g.addColorStop(0, `rgba(26,11,2,${shade[0]})`); g.addColorStop(1, `rgba(26,11,2,${shade[1]})`); s.fillStyle = g; s.fillRect(0, 0, W, H); s.restore(); // plain darkening, no blending and no clipping: those are slow on phones
      };
      const fold = Math.min(11, D.h * 0.32), tw = Math.min(6.4, D.w * 0.34), per = 30, tp = fit(a.tape, per * u);
      const tape = (g: CanvasRenderingContext2D, len: number, from: number) => { const t = g.createPattern(tp, 'repeat')!; t.setTransform(new DOMMatrix().translate(-from, 0).scale(per / tp.width, tw / tp.height)); g.fillStyle = t; g.fillRect(0, 0, len, tw); };
      const lw = Math.min(30, D.l * 0.46, (D.h * 0.62 * 900) / 640), lh = (lw * 640) / 900, stock = route === 'mow' ? a.mow : a.ala, label = fit(stock, lw * u);
      // top: tape runs along the length
      wall([0, D.h, D.w], X, [-Z[0], -Z[1]], D.l, D.w, [0, 0.06], (g) => { g.save(); g.translate(0, D.w / 2 - tw / 2); tape(g, D.l, 0); g.restore(); });
      // long wall: label and handling marks
      wall([0, D.h, 0], X, [0, -Y[1]], D.l, D.h, [0.15, 0.34], (g) => {
        const x = Math.min(6, D.l * 0.08), y = Math.max(fold * 0.9, (D.h - lh) / 2 - D.h * 0.06); g.fillStyle = 'rgba(40,20,5,.22)'; g.fillRect(x + 0.35, Math.min(y, D.h - lh) + 0.5, lw, lh); g.drawImage(label, x, Math.min(y, D.h - lh), lw, lh);
        const mw = Math.min(24, D.l * 0.34, D.h * 0.7), mk = fit(a.marks, mw * u), mh = (mw * mk.height) / mk.width; g.drawImage(mk, D.l - mw - Math.min(5, D.l * 0.07), D.h - mh - Math.min(4, D.h * 0.09), mw, mh);
      });
      // short wall: the tape folds over the edge
      wall([D.l, D.h, 0], Z, [0, -Y[1]], D.w, D.h, [0.42, 0.6], (g) => {
        g.save(); g.translate(D.w / 2 + tw / 2, 0); g.rotate(Math.PI / 2); tape(g, fold, D.l % per); g.restore();
        const f = Math.min(lw * 0.86, D.w * 0.62), fh = (f * 640) / 900; g.drawImage(fit(stock, f * u * 0.7), D.w * 0.09, Math.min(D.h - fh, Math.max(fold + 2, D.h * 0.56 - fh / 2)), f, fh);
      });
      // light catches the folded edges
      const E = (x: number, y: number, z: number): P => [bx + (x * X[0] + z * Z[0]) * u, by + (x * X[1] + z * Z[1] + y * Y[1]) * u], line = (p: P[], col: string, wd: number) => { s.strokeStyle = col; s.lineWidth = wd * dpr; s.lineJoin = 'round'; s.beginPath(); p.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.stroke(); };
      line([E(0, D.h, 0), E(D.l, D.h, 0), E(D.l, D.h, D.w)], 'rgba(255,238,214,.62)', 1.1); line([E(D.l, D.h, 0), E(D.l, 0, 0)], 'rgba(255,226,190,.34)', 1.1); line([E(0, 0, 0), E(D.l, 0, 0), E(D.l, 0, D.w)], 'rgba(30,14,4,.55)', 1.2);

      // ---- the stack, back to front; hidden ones are skipped
      if (!one) for (let iz = nz - 1; iz >= 0; iz--) for (let iy = 0; iy < ny; iy++) for (let ix = 0; ix < nx; ix++) {
        const n = iy * nx * nz + (nz - 1 - iz) * nx + ix; if (n >= D.q) continue;
        const has = (x: number, y: number, z: number) => x < nx && y < ny && z >= 0 && y * nx * nz + (nz - 1 - z) * nx + x < D.q; if (has(ix + 1, iy, iz) && has(ix, iy + 1, iz) && has(ix, iy, iz - 1)) continue;
        const [px, py] = at(ix * D.l, iy * D.h, iz * D.w); c.drawImage(S, Math.round(px - bx), Math.round(py - by));
      }

      // ---- measuring lines on the front carton
      const gap = 15 / k, tick = 4 / k, seg = (p: P, r: P) => { c.moveTo(...p); c.lineTo(...r); };
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.2 * dpr; c.beginPath();
      seg(at(0, 0, -gap), at(D.l, 0, -gap)); seg(at(0, 0, -gap - tick), at(0, 0, -gap + tick)); seg(at(D.l, 0, -gap - tick), at(D.l, 0, -gap + tick));
      seg(at(LX + gap, 0, 0), at(LX + gap, 0, D.w)); seg(at(LX + gap - tick, 0, 0), at(LX + gap + tick, 0, 0)); seg(at(LX + gap - tick, 0, D.w), at(LX + gap + tick, 0, D.w));
      seg(at(-gap, 0, 0), at(-gap, D.h, 0)); seg(at(-gap - tick, 0, 0), at(-gap + tick, 0, 0)); seg(at(-gap - tick, D.h, 0), at(-gap + tick, D.h, 0)); c.stroke();
      c.font = `500 ${15 * dpr}px Inter, system-ui, sans-serif`; c.fillStyle = '#fff'; c.textBaseline = 'middle';
      const text = (v: number, p: P, dx: number, dy: number, al: CanvasTextAlign) => { if (!v) return; c.textAlign = al; c.fillText(fmt(v), p[0] + dx * dpr, p[1] + dy * dpr); };
      text(l, at(D.l / 2, 0, -gap), -6, 15, 'right'); text(w, at(LX + gap, 0, D.w / 2), 8, 13, 'left'); text(h, at(-gap, D.h / 2, 0), -9, 0, 'right');
    };
    again.current = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { loadArt().then((a) => { if (alive) draw(a); }).catch(() => { /* the numbers beside it are enough */ }); }); };
    again.current(); return () => { alive = false; cancelAnimationFrame(raf); };
  }, [l, w, h, q, route]);
  useEffect(() => { // new screen size, or the font has arrived
    const cv = ref.current!; let was = `${cv.clientWidth} ${cv.clientHeight}`; const ro = new ResizeObserver(() => { const now = `${cv.clientWidth} ${cv.clientHeight}`; if (now !== was) { was = now; again.current(); } }); ro.observe(cv); document.fonts?.ready.then(() => again.current());
    return () => ro.disconnect();
  }, []);
  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 size-full" />;
}
