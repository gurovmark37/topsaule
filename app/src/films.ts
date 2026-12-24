import labelsTall from './assets/film/labels-tall.json';
import labelsWide from './assets/film/labels-wide.json';
import type { Strip } from './components/Film';

const list = (m: Record<string, string>) => Object.keys(m).sort().map((k) => m[k]);
const strip = (wide: Record<string, string>, tall: Record<string, string>, i = 0): Strip => { const w = list(wide), t = list(tall); return { wide: w, tall: t, wideStill: w[i], tallStill: t[i] }; };

/** China → Almaty → Moscow, rendered from flight/ */
export const FLIGHT = strip(import.meta.glob<string>('./assets/film/flight-w/*.webp', { eager: true, query: '?url', import: 'default' }), import.meta.glob<string>('./assets/film/flight-t/*.webp', { eager: true, query: '?url', import: 'default' }));
/** the sunrise at the end */
export const DAWN = strip(import.meta.glob<string>('./assets/film/dawn-w/*.webp', { eager: true, query: '?url', import: 'default' }), import.meta.glob<string>('./assets/film/dawn-t/*.webp', { eager: true, query: '?url', import: 'default' }));
/** loading on the apron, rendered in Blender */
export const CARGO = strip(import.meta.glob<string>('./assets/cargo/l/*.webp', { eager: true, query: '?url', import: 'default' }), import.meta.glob<string>('./assets/cargo/s/*.webp', { eager: true, query: '?url', import: 'default' }));
/** where the place names sit on each picture of the flight: [x, y, opacity] for China, Almaty, Moscow */
export const NAMES = { wide: labelsWide as unknown as (number[][] | 0)[], tall: labelsTall as unknown as (number[][] | 0)[] };
