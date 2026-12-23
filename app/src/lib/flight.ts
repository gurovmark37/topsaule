/** Scroll state shared with the WebGL scene. Plain object on purpose: it changes every frame and must not re-render React. */
export const flight = {
  /** 0…1 through the story section */
  story: 0,
  /** 0…1 through the final sunrise */
  finale: 0,
  /** which of the two sections owns the canvas right now */
  scene: 'story' as 'story' | 'finale' | 'none',
  pointer: { x: 0, y: 0 },
  listeners: new Set<() => void>(),
  setScene(next: 'story' | 'finale' | 'none') {
    if (this.scene === next) return;
    this.scene = next;
    this.listeners.forEach((l) => l());
  },
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** The shared canvas is drawn only while the section that owns it is on screen. */
export function ownCanvas(el: HTMLElement, scene: 'story' | 'finale') {
  const io = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) flight.setScene(scene);
    else if (flight.scene === scene) flight.setScene('none');
  });
  io.observe(el);
  return () => io.disconnect();
}
