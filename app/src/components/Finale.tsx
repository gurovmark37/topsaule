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
      <div className="wrap relative pb-10 pt-[50svh] max-sm:pb-6">
        <Reveal text={t.finale.title} className="display text-[clamp(3.1rem,8.6vw,8.6rem)] !leading-[.96]" />
        <div className="mt-10 grid items-end gap-x-16 gap-y-9 max-sm:mt-5 max-sm:gap-y-6 lg:grid-cols-[auto_1fr]">
          <div>
            <p className="max-w-[27rem] text-[1.2rem] leading-[1.45]">{t.finale.text}</p>
            <a href={telLink} className="display mt-5 inline-block whitespace-nowrap max-sm:mt-4 text-[clamp(2.2rem,4.4vw,4rem)] transition-colors hover:text-teal">{CONFIG.phoneShown}</a>
          </div>
          <div className="flex flex-wrap gap-3 max-sm:grid max-sm:grid-cols-2 lg:justify-end">
            <Magnetic href={waLink(t.msg.hello)} {...ext} className="btn-main max-sm:col-span-2"><Icon name="wa" />{t.finale.wa}</Magnetic>
            <Magnetic href={directLink} {...ext} className="btn-line"><Icon name="ig" /><span className="sm:hidden">Direct</span><span className="max-sm:hidden">{t.finale.direct}</span></Magnetic>
            <Magnetic href={telLink} className="btn-line sm:hidden"><Icon name="phone" />{t.finale.call}</Magnetic>
          </div>
        </div>
        <footer className="mt-16 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-fog/14 pt-6 max-sm:mt-8 max-sm:gap-y-1 max-sm:pt-4 text-[.95rem] text-mist">
          <span>© {new Date().getFullYear()} TOP SAULE Express Air Cargo</span>
          <a href={`https://www.instagram.com/${CONFIG.instagram}/`} {...ext} className="py-2 transition-colors hover:text-fog">Instagram @{CONFIG.instagram}</a>
          <span className="w-full text-[.85rem] text-haze">{t.finale.maps}: <a href="https://www.solarsystemscope.com/textures/" {...ext} className="underline underline-offset-2 transition-colors hover:text-fog">Solar System Scope</a>, CC BY 4.0</span>
        </footer>
      </div>
    </section>
  );
}
