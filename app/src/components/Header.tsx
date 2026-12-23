import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { waLink } from '../config';
import { useLang } from '../lang';
import { pauseScroll } from '../lib/motion';
import { Icon, ext } from './bits';

function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div role="group" aria-label="Язык / Тіл" className="flex items-center text-[.9rem] font-medium">
      {(['ru', 'kz'] as const).map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`h-11 min-w-10 px-2 transition-colors max-[359px]:min-w-8 max-[359px]:px-1 ${lang === l ? 'text-fog' : 'text-haze hover:text-fog'}`}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function Header() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const burger = useRef<HTMLButtonElement>(null);
  const links = [['#story', t.nav.routes], ['#process', t.nav.process], ['#calc', t.nav.calc], ['#faq', t.nav.faq], ['#contacts', t.nav.contacts]] as const;

  useEffect(() => {
    const on = () => {
      const s = document.getElementById('story'), f = document.getElementById('contacts');
      setSolid(!!s && window.scrollY > s.offsetHeight - 80 && !!f && window.scrollY < f.offsetTop - 80);
    };
    on(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); };
  }, []);
  useEffect(() => {
    if (!open) return;
    pauseScroll(true);
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); burger.current?.focus(); } };
    const wide = window.matchMedia('(min-width: 1024px)'), close = () => setOpen(false);
    addEventListener('keydown', key); wide.addEventListener('change', close);
    return () => { pauseScroll(false); removeEventListener('keydown', key); wide.removeEventListener('change', close); };
  }, [open]);

  return (
    <>
      <a href="#manifest" className="fixed left-4 top-3 z-[70] -translate-y-20 rounded-full bg-fog px-5 py-3 text-ink focus:translate-y-0">{t.nav.skip}</a>
      <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${solid && !open ? 'bg-ink/90' : ''}`}>
        <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 -z-10 h-28 bg-linear-to-b from-ink/70 to-transparent transition-opacity duration-300 ${solid ? 'opacity-0' : ''}`} />
        <div className="wrap flex h-[4.5rem] items-center gap-4 max-[359px]:gap-2">
          <a href="#story" aria-label="TOP SAULE" className="relative flex items-center gap-2.5" onClick={() => setOpen(false)}>
            <Icon name="mark" className="size-8 text-teal" />
            <span className="whitespace-nowrap text-[1.05rem] font-semibold leading-none tracking-tight max-[359px]:text-[.95rem]" style={{ fontStretch: '125%' }}>TOP SAULE</span>
          </a>
          <nav aria-label={t.nav.menu} className="ml-auto hidden gap-1 lg:flex">
            {links.map(([href, name]) => <a key={href} href={href} className="rounded-full px-3.5 py-2.5 text-[.95rem] text-mist transition-colors hover:text-fog">{name}</a>)}
          </nav>
          <div className="ml-auto flex items-center gap-1.5 lg:ml-3">
            <LangSwitch />
            <a href={waLink(t.msg.hello)} {...ext} className="hidden h-11 items-center gap-2 rounded-full px-4 text-[.95rem] font-medium shadow-[inset_0_0_0_1px_rgb(238_242_246/.28)] transition-colors hover:bg-fog/10 sm:flex"><Icon name="wa" />WhatsApp</a>
            <button ref={burger} type="button" aria-expanded={open} aria-controls="menu" aria-label={open ? t.nav.close : t.nav.menu} onClick={() => setOpen(!open)} className="relative -mr-2 size-12 lg:hidden">
              <span className={`absolute left-3 right-3 top-1/2 h-[1.5px] bg-fog transition-transform duration-300 ${open ? 'rotate-45' : '-translate-y-[4px]'}`} />
              <span className={`absolute left-3 right-3 top-1/2 h-[1.5px] bg-fog transition-transform duration-300 ${open ? '-rotate-45' : 'translate-y-[4px]'}`} />
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {open && (
          <motion.nav id="menu" aria-label={t.nav.menu} className="fixed inset-0 z-40 flex flex-col justify-end overflow-y-auto bg-ink px-5 pb-10 pt-24" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            {links.map(([href, name], i) => (
              <motion.a key={href} href={href} onClick={() => setOpen(false)} className="display border-b border-fog/12 py-4 text-[clamp(1.6rem,8.4vw,2.6rem)]" initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>{name}</motion.a>
            ))}
            <a href={waLink(t.msg.hello)} {...ext} className="btn btn-sun mt-8"><Icon name="wa" />{t.finale.wa}</a>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
