/** What the page asks the scene to draw. */
export const flight = { story: 0, finale: 0, /** a clip runs `clip` seconds in and repeats its motion every `loop` seconds */
  clip: 0, loop: 6, scene: 'story' as 'story' | 'finale' | 'hero' | 'ala' | 'mow' | 'dawn', labels: [] as number[][] };
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
