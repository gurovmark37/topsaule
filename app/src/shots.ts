import type { Shot } from './components/Clip';
const f = import.meta.glob<string>('./assets/clips/*.{mp4,webp}', { eager: true, query: '?url', import: 'default' });
const u = (n: string) => f[`./assets/clips/${n}`];
const shot = (n: string): Shot => ({ wide: u(`${n}-w.mp4`), tall: u(`${n}-t.mp4`), wideStill: u(`${n}-w.webp`), tallStill: u(`${n}-t.webp`) });

/** made by flight/ and scripts/ */
export const HERO = shot('hero'), ALA = shot('ala'), MOW = shot('mow'), DAWN = shot('dawn'), CHROME = shot('chrome');
/** loading on the apron, rendered in Blender */
export const CARGO = shot('cargo');
/** the last picture of every step, for devices that show no video */
export const CARGO_STILLS = [1, 2, 3, 4, 5].map((i) => ({ wide: u(`cargo-${i}-w.webp`), tall: u(`cargo-${i}-t.webp`) }));
export const GLOBE = { wide: u('globe-w.webp'), tall: u('globe-t.webp') }, SILK = { wide: u('silk-w.webp'), tall: u('silk-t.webp') };
