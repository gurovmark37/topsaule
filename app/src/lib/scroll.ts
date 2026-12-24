/** One passive scroll listener for the whole page. Work happens at most once per frame and only for what is on screen. */
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const jobs = new Set<() => void>();
let asked = 0;
const ask = () => { if (!asked) asked = requestAnimationFrame(() => { asked = 0; jobs.forEach((j) => j()); }); };
function add(job: () => void) {
  if (!jobs.size) { addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); }
  jobs.add(job); ask();
  return () => { jobs.delete(job); if (!jobs.size) { removeEventListener('scroll', ask); removeEventListener('resize', ask); } };
}
export const onScroll = add;

/** `pin`: 0…1 while a tall section slides past its sticky screen. `enter`: 0…1 from first pixel visible to its end. */
export function track(el: HTMLElement, mode: 'pin' | 'enter', cb: (p: number) => void) {
  let near = true, last = -1;
  const io = new IntersectionObserver(([e]) => { near = e.isIntersecting; ask(); }, { rootMargin: '60% 0px' }); io.observe(el);
  const off = add(() => {
    if (!near) return;
    const r = el.getBoundingClientRect(), vh = mode === 'pin' ? (el.firstElementChild as HTMLElement).offsetHeight : innerHeight;
    const p = clamp01(mode === 'pin' ? -r.top / Math.max(1, r.height - vh) : (vh - r.top) / r.height);
    if (p !== last) { last = p; cb(p); }
  });
  return () => { off(); io.disconnect(); };
}
