import { useEffect, useRef } from 'react';
import { CONFIG, directLink, telLink, waLink } from '../config';
import { useLang } from '../lang';
import { flight, ownCanvas } from '../lib/flight';
import { ScrollTrigger } from '../lib/motion';
import { Icon, Magnetic, Reveal, ext } from './bits';

export function Finale() {
  const { t } = useLang();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const st = ScrollTrigger.create({ trigger: ref.current, start: 'top bottom', end: 'bottom bottom', onUpdate: (x) => { flight.finale = x.progress; } });
    const seen = ownCanvas(ref.current!, 'finale');
    return () => { st.kill(); seen(); };
  }, []);
  return (
    <section ref={ref} id="contacts" className="relative flex min-h-[145svh] flex-col justify-end">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[34svh] bg-linear-to-b from-deep to-transparent" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[78svh] bg-linear-to-t from-ink from-15% via-ink/65 via-60% to-transparent max-sm:h-[80svh]" />
      <div className="wrap relative pb-10 pt-[50svh]">
        <Reveal text={t.finale.title} className="display text-[clamp(2.2rem,8.3vw,8rem)]" />
        <div className="mt-10 grid items-end gap-x-16 gap-y-9 lg:grid-cols-[auto_1fr]">
          <div>
            <p className="max-w-[26rem] text-[1.1rem] text-fog/85">{t.finale.text}</p>
            <a href={telLink} className="display mt-5 inline-block whitespace-nowrap text-[clamp(1.75rem,4.2vw,3.7rem)] !tracking-[-.05em] text-dawn transition-colors hover:text-fog">{CONFIG.phoneShown}</a>
          </div>
          <div className="flex flex-wrap gap-3 max-sm:flex-col lg:justify-end">
            <Magnetic href={waLink(t.msg.hello)} {...ext} className="btn-sun"><Icon name="wa" />{t.finale.wa}</Magnetic>
            <Magnetic href={directLink} {...ext} className="btn-line"><Icon name="ig" />{t.finale.direct}</Magnetic>
            <Magnetic href={telLink} className="btn-line sm:hidden"><Icon name="phone" />{t.finale.call}</Magnetic>
          </div>
        </div>
        <footer className="mt-16 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-fog/14 pt-6 text-[.95rem] text-mist">
          <span>© {new Date().getFullYear()} TOP SAULE Express Air Cargo</span>
          <a href={`https://www.instagram.com/${CONFIG.instagram}/`} {...ext} className="py-2 transition-colors hover:text-fog">Instagram @{CONFIG.instagram}</a>
        </footer>
      </div>
    </section>
  );
}
