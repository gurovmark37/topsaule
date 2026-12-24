/** What the page asks the scene to draw. */
export const flight = { story: 0, finale: 0, scene: 'story' as 'story' | 'finale', labels: [] as number[][] };
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
