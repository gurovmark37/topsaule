/** Background clips. The video chip of the device does the work, the page only says "play" and "pause".
 *  - one clip plays at a time: the one that takes up most of the screen
 *  - only that clip and its neighbours are kept loaded
 *  - if the device still drops frames, clips switch themselves off and the still pictures stay */
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface Clip { box: HTMLElement; video: HTMLVideoElement; src: () => string; /** told when the clip gets the screen and when it leaves */ onTurn?: (on: boolean) => void }
interface Item extends Clip { seen: number }
const KEY = 'ts-clips';
const saved = () => { try { return sessionStorage.getItem(KEY); } catch { return null; } };
const list: Item[] = [];
const watchers = new Set<() => void>();
let now: Item | null = null, off = false, ready = false, timer = 0;

export const clipsOff = () => off;
export const onClipsOff = (f: () => void) => { watchers.add(f); return () => { watchers.delete(f); }; };

function stop() {
  off = true; try { sessionStorage.setItem(KEY, 'off'); } catch { /* private mode */ }
  turn(null); list.forEach(unload); watchers.forEach((f) => f());
}
function unload(c: Item) { c.video.style.opacity = '0'; if (c.video.hasAttribute('src')) { c.video.removeAttribute('src'); c.video.load(); } }
function load(c: Item) { const s = c.src(); if (c.video.getAttribute('src') !== s) { c.video.style.opacity = '0'; c.video.setAttribute('src', s); } }

function turn(c: Item | null) {
  if (c === now) return;
  if (now) { now.video.pause(); now.onTurn?.(false); }
  now = c; clearTimeout(timer); if (!c) return;
  load(c); c.onTurn?.(true);
  c.video.play().catch(() => { /* battery saver: the picture stays */ });
  const i = list.indexOf(c); list.forEach((o, j) => { if (Math.abs(i - j) > 1) unload(o); });
  timer = window.setTimeout(() => { if (now === c && list[i + 1]) load(list[i + 1]); }, 1500);
  watch(c);
}
function choose() {
  if (!ready) return;
  let best: Item | null = null;
  if (!off && !document.hidden) for (const c of list) if (c.seen > 0.3 && (!best || c.seen > best.seen + (c === now ? -0.1 : best === now ? 0.1 : 0))) best = c;
  turn(best);
}
/** Counts the frames the page really shows during the first seconds of a clip. Two bad seconds in a row are enough. */
function watch(c: Item) {
  if (saved() === 'on') return;
  let bad = 0, n = 0, rounds = 0, t0 = 0, d0 = 0, f0 = 0;
  const count = () => { const q = c.video.getVideoPlaybackQuality?.(); return [q?.droppedVideoFrames ?? 0, q?.totalVideoFrames ?? 0]; };
  const tick = (t: number) => {
    if (now !== c || document.hidden) return;
    if (c.video.paused || c.video.readyState < 3) { t0 = 0; requestAnimationFrame(tick); return; }
    if (!t0) { t0 = t; n = 0; [d0, f0] = count(); }
    n++;
    if (t - t0 >= 1000) {
      const [d, f] = count(), fps = (n * 1000) / (t - t0); rounds++;
      bad = rounds > 1 && (fps < 38 || (f - f0 > 10 && (d - d0) / (f - f0) > 0.25)) ? bad + 1 : 0; t0 = 0;
      if (bad > 1) { stop(); return; } if (rounds > 5) return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

let io: IntersectionObserver | null = null;
export function addClip(c: Clip) {
  const net = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (!io) {
    off = saved() !== 'on' && (saved() === 'off' || reduced() || !!net?.saveData || /2g/.test(net?.effectiveType ?? ''));
    io = new IntersectionObserver((es) => { for (const e of es) { const it = list.find((x) => x.box === e.target); if (it) it.seen = e.intersectionRect.height / Math.max(1, Math.min(innerHeight, e.boundingClientRect.height)); } choose(); }, { threshold: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1] });
    document.addEventListener('visibilitychange', choose);
    const go = () => { ready = true; choose(); }; // words, fonts and the first picture come first
    if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true });
  }
  const it: Item = { ...c, seen: 0 }, show = () => { if (!off && c.video.videoWidth && c.video.currentTime > 0) c.video.style.opacity = '1'; };
  list.push(it); list.sort((a, b) => (a.box.compareDocumentPosition(b.box) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)); io.observe(c.box); c.video.addEventListener('timeupdate', show);
  return () => { if (now === it) turn(null); list.splice(list.indexOf(it), 1); io!.unobserve(c.box); c.video.removeEventListener('timeupdate', show); };
}
/** The screen was turned: other framing, other file. */
export const reframe = () => { if (now) { const c = now; turn(null); turn(c); } };
