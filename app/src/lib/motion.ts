import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

let lenis: Lenis | null = null;
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Sections create their triggers before the page effect runs, so this has to happen on import.
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export function startScroll() {
  if (reduced()) return () => {};
  lenis = new Lenis({ lerp: 0.11, anchors: true });
  const raf = (time: number) => lenis?.raf(time * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
  return () => { gsap.ticker.remove(raf); lenis?.destroy(); lenis = null; };
}
export const pauseScroll = (on: boolean) => { if (on) lenis?.stop(); else lenis?.start(); document.documentElement.style.overflow = on ? 'hidden' : ''; };
export { gsap, ScrollTrigger };
