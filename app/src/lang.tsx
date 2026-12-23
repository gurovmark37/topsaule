import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { DICT, type Lang } from './i18n';

const Ctx = createContext<{ lang: Lang; t: (typeof DICT)['ru']; setLang: (l: Lang) => void }>({ lang: 'ru', t: DICT.ru, setLang: () => {} });
export const useLang = () => useContext(Ctx);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, set] = useState<Lang>('ru'); // the prerendered page is Russian
  useEffect(() => {
    let next: string | null = null;
    try { next = localStorage.getItem('ts-lang'); } catch { /* private mode */ }
    if (!next && navigator.language?.toLowerCase().startsWith('kk')) next = 'kz';
    if (next === 'kz') set('kz');
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === 'kz' ? 'kk' : 'ru';
    document.title = DICT[lang].meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', DICT[lang].meta.desc);
  }, [lang]);
  const setLang = (l: Lang) => { set(l); try { localStorage.setItem('ts-lang', l); } catch { /* private mode */ } };
  return <Ctx.Provider value={{ lang, t: DICT[lang], setLang }}>{children}</Ctx.Provider>;
}
