import { CONFIG, type RouteKey } from '../config';
import { DICT, type Lang } from '../i18n';

export interface Cargo { route: RouteKey; weight: string; l: string; w: string; h: string; qty: number; desc: string }
export const num = (s: string) => { const v = parseFloat(s.replace(',', '.')); return Number.isFinite(v) && v > 0 ? v : 0; };
const formats = [0, 1, 2, 3].map((max) => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: max }));
export const fmt = (n: number, max = 2) => formats[max].format(n);

export function quote(c: Cargo) {
  const kg = num(c.weight), l = num(c.l), w = num(c.w), h = num(c.h), q = Math.max(1, Math.round(c.qty) || 1);
  const cm3 = l * w * h, actual = kg * q, volumetric = (cm3 / CONFIG.volumetricDivisor) * q, charge = Math.max(actual, volumetric);
  return { kg, l, w, h, q, actual, volumetric, charge, volume: (cm3 / 1e6) * q, byVolume: volumetric > actual, cost: Math.round(charge * CONFIG.routes[c.route].ratePerKg * 100) / 100 };
}

export function message(c: Cargo, lang: Lang) {
  const t = DICT[lang], m = t.msg, r = quote(c);
  if (!r.charge) return m.hello;
  const rows = [`${m.route}: ${t.city.cn} → ${t.city[c.route]} (${t.days[c.route]} ${t.days.unit})`];
  if (c.desc.trim()) rows.push(`${m.cargo}: ${c.desc.trim()}`);
  rows.push(`${m.qty}: ${r.q}`);
  if (r.kg) rows.push(`${m.weight}: ${fmt(r.kg)} ${t.calc.kg}`);
  if (r.volume) rows.push(`${m.dims}: ${fmt(r.l)}×${fmt(r.w)}×${fmt(r.h)} ${t.calc.cm}`);
  if (r.actual) rows.push(`${m.total}: ${fmt(r.actual)} ${t.calc.kg}`);
  if (r.volume) rows.push(`${m.volume}: ${fmt(r.volume, 3)} ${t.calc.m3}`);
  rows.push(`${m.estimate} $${fmt(r.cost)}`);
  return `${m.hello}\n\n${rows.join('\n')}`.replaceAll('\u2060', '');
}
