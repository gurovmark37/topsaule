/** Настройки сайта: меняйте значения здесь, потом `npm run publish:root`. */
export const CONFIG = {
  /** номер WhatsApp без «+» и пробелов */
  whatsapp: '77472894023',
  phoneShown: '+7 747 289 4023',
  instagram: 'topsaule',
  /** объёмный вес = Д × Ш × В (см) / 6000 */
  volumetricDivisor: 6000,
  /** тариф, $ за кг (показывается как «от»); сроки лежат в i18n.ts */
  routes: { ala: { code: 'ALA', ratePerKg: 3.5 }, mow: { code: 'MOW', ratePerKg: 3.5 } },
} as const;

export type RouteKey = keyof typeof CONFIG.routes;
export const waLink = (text: string) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;
export const telLink = `tel:+${CONFIG.whatsapp}`;
export const directLink = `https://ig.me/m/${CONFIG.instagram}`;
