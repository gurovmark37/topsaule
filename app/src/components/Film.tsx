import { useEffect, useRef } from 'react';
import { Reel } from '../lib/reel';
import { reduced, track } from '../lib/scroll';

export interface Strip { wide: string[]; tall: string[]; wideStill: string; tallStill: string }
/** Phones held upright get their own framing of the same shot. */
const isTall = () => innerWidth / innerHeight < 0.85;

interface Props {
  strip: Strip;
  mode: 'pin' | 'enter';
  /** scroll 0…1 → place in the film 0…1 */
  map?: (p: number) => number;
  stops?: number[];
  focus?: number;
  className?: string;
  eager?: boolean;
  onScroll?: (p: number) => void;
  onFrame?: (i: number, reel: Reel, tall: boolean) => void;
  section: React.RefObject<HTMLElement | null>;
}
/** A still picture at once, then the film over it. */
export function Film({ strip, mode, map, stops, focus, className = '', eager, onScroll, onFrame, section }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null), cb = useRef({ map, onScroll, onFrame });
  cb.current = { map, onScroll, onFrame };
  useEffect(() => {
    const el = section.current!, cv = canvas.current!, calm = reduced(); let reel: Reel, tall = isTall(), p = 0, near = false;
    const make = () => { reel = new Reel(cv, tall ? strip.tall : strip.wide, { focus, keep: tall ? 6 : 7, onFrame: (i) => cb.current.onFrame?.(i, reel, tall) }); if (near) reel.load(); };
    const go = () => { const q = cb.current.map ? cb.current.map(p) : p; if (calm) reel.jump((stops ?? [0, 0.5, 1]).reduce((a, b) => (Math.abs(b - q) < Math.abs(a - q) ? b : a))); else reel.seek(q); };
    make();
    // the page itself comes first; pictures follow when it has loaded and the reader is getting close
    const start = () => {
      io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near = true; reel.load(); io?.disconnect(); } }, { rootMargin: '180% 0px' }); io.observe(el);
    };
    let io: IntersectionObserver | null = null;
    if (document.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
    const off = track(el, mode, (v) => { p = v; cb.current.onScroll?.(v); go(); });
    let w = innerWidth;
    const size = () => { if (isTall() !== tall) { tall = isTall(); reel.destroy(); make(); go(); } else if (innerWidth !== w || !tall) reel.resize(); w = innerWidth; };
    addEventListener('resize', size);
    return () => { off(); io?.disconnect(); removeEventListener('load', start); removeEventListener('resize', size); reel.destroy(); };
  }, [strip, mode, focus, eager, section, stops]);
  return (
    <div aria-hidden="true" className={className}>
      <picture><source media="(max-aspect-ratio: 17/20)" srcSet={strip.tallStill} /><img src={strip.wideStill} alt="" fetchPriority={eager ? 'high' : 'auto'} loading={eager ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 size-full object-cover" style={{ objectPosition: `${(focus ?? 0.5) * 100}% 50%` }} /></picture>
      <canvas ref={canvas} className="absolute inset-0 size-full opacity-0" />
    </div>
  );
}
