/** Plays a strip of pictures under the control of the scroll.
 *  Pictures are kept packed and only a handful around the current one are unpacked, off the main thread.
 *  Nothing runs while the page stands still. */
export class Reel {
  private packed: (Blob | undefined)[] = [];
  private open = new Map<number, ImageBitmap>();
  private busy = new Set<number>();
  private at = 0;
  private want = 0;
  private drawn = -1;
  private raf = 0;
  private before = 0;
  private dir = 1;
  private started = false;
  private dead = false;
  private ctx: CanvasRenderingContext2D;
  /** picture → canvas box, in CSS pixels: scale and offset */
  view = { k: 1, x: 0, y: 0, w: 1, h: 1 };

  constructor(private canvas: HTMLCanvasElement, private urls: string[], private opt: { focus?: number; keep?: number; onFrame?: (i: number) => void } = {}) {
    this.ctx = canvas.getContext('2d', { alpha: false })!;
  }
  get length() { return this.urls.length; }

  /** Every 16th picture first, then the gaps: scrubbing works long before everything is here. */
  load() {
    if (this.started) return; this.started = true;
    const slow = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection, thin = slow?.saveData || /2g|3g/.test(slow?.effectiveType ?? '');
    const order: number[] = [], seen = new Set<number>();
    for (const n of thin ? [16, 8, 4] : [16, 8, 4, 2, 1]) for (let i = 0; i < this.urls.length; i += n) if (!seen.has(i)) { seen.add(i); order.push(i); }
    let k = 0;
    const next = async (): Promise<void> => {
      while (k < order.length && !this.dead) {
        const i = order[k++];
        try { const r = await fetch(this.urls[i]); if (r.ok) this.packed[i] = await r.blob(); } catch { /* offline: the neighbours stand in */ }
        if (Math.abs(i - this.want) < 17) this.wake();
      }
    };
    for (let j = 0; j < 6; j++) void next();
  }
  seek(p: number) {
    const w = p * (this.urls.length - 1); if (w !== this.want) this.dir = Math.sign(w - this.want) || this.dir;
    this.want = w; this.wake();
  }
  jump(p: number) { this.seek(p); this.at = this.want; }
  resize() { this.drawn = -1; this.wake(); }
  private wake() { if (!this.raf && !this.dead) { this.before = performance.now(); this.raf = requestAnimationFrame(this.tick); } }

  private tick = (now: number) => {
    this.raf = 0;
    const dt = Math.min(0.05, Math.max(0.001, (now - this.before) / 1000)); this.before = now;
    this.at += (this.want - this.at) * (1 - Math.exp(-dt * 16)); if (Math.abs(this.want - this.at) < 0.25) this.at = this.want;
    const i = Math.round(this.at); this.unpack(i);
    let best = -1; for (const j of this.open.keys()) if (best < 0 || Math.abs(j - i) < Math.abs(best - i)) best = j;
    if (best >= 0 && best !== this.drawn) this.paint(best);
    if (this.at !== this.want) this.raf = requestAnimationFrame(this.tick);
  };
  /** The picture that stands in for i: itself, or the nearest one that has been downloaded. */
  private near(i: number) { for (let d = 0; d < 17; d++) { if (this.packed[i + d]) return i + d; if (this.packed[i - d]) return i - d; } return -1; }
  private unpack(i: number) {
    const keep = this.opt.keep ?? 7, list: number[] = [];
    for (let d = 0; d <= keep; d++) { const a = this.near(i + d * this.dir); if (a >= 0 && !list.includes(a)) list.push(a); if (d && d < 4) { const b = this.near(i - d * this.dir); if (b >= 0 && !list.includes(b)) list.push(b); } }
    for (const j of list) {
      if (this.busy.size >= 3) break; if (this.open.has(j) || this.busy.has(j)) continue;
      this.busy.add(j);
      createImageBitmap(this.packed[j]!).then((b) => { this.busy.delete(j); if (this.dead) { b.close(); return; } this.open.set(j, b); this.wake(); }, () => { this.busy.delete(j); this.packed[j] = undefined; });
    }
    for (const [j, b] of this.open) if (Math.abs(j - i) > keep + 5 && j !== this.drawn) { b.close(); this.open.delete(j); }
  }
  private paint(i: number) {
    const b = this.open.get(i)!, c = this.canvas, w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
    const cover = Math.max(w / b.width, h / b.height), px = Math.min(devicePixelRatio, 1 / cover, 2); // never more pixels than the picture has
    const cw = Math.round(w * px), ch = Math.round(h * px); if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
    const x = (w - b.width * cover) * (this.opt.focus ?? 0.5), y = (h - b.height * cover) / 2; this.view = { k: cover, x, y, w: b.width, h: b.height };
    this.ctx.drawImage(b, x * px, y * px, b.width * cover * px, b.height * cover * px);
    if (this.drawn < 0) c.style.opacity = '1';
    this.drawn = i; this.opt.onFrame?.(i);
  }
  destroy() { this.dead = true; cancelAnimationFrame(this.raf); this.open.forEach((b) => b.close()); this.open.clear(); }
}
