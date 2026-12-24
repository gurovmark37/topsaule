import { useEffect, useRef } from 'react';
import { type RouteKey, waLink } from '../config';
import { useLang } from '../lang';
import { flight, ownCanvas, smooth } from '../lib/flight';
import { ScrollTrigger, reduced } from '../lib/motion';
import { Icon, Magnetic, ext } from './bits';

/** [appears, fully in, starts to leave, gone] as parts of the story scroll. Must match the camera cuts in World.tsx. */
const CHAPTERS = [[-1, 0, 0.09, 0.14], [0.22, 0.26, 0.33, 0.37], [0.42, 0.46, 0.57, 0.61], [0.7, 0.74, 0.87, 0.91], [0.95, 0.985, 2, 3]] as const;

export function Story({ onPick }: { onPick: (r: RouteKey) => void }) {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!, parts = Array.from(el.querySelectorAll<HTMLElement>('[data-ch]')), calm = reduced();
    const paint = (s: number) => {
      flight.story = s;
      parts.forEach((p, i) => {
        const [a, b, c, d] = CHAPTERS[i], inn = i === 0 ? 1 : smooth(a, b, s), out = smooth(c, d, s), on = inn * (1 - out);
        p.style.visibility = on < 0.01 ? 'hidden' : 'visible';
        p.style.opacity = on.toFixed(3);
        p.style.transform = calm ? '' : `translateY(${((1 - inn) * 60 - out * 60).toFixed(1)}px)`;
      });
    };
    const st = ScrollTrigger.create({ trigger: el, start: 'top top', end: 'bottom bottom', onUpdate: (x) => paint(x.progress), onRefresh: (x) => paint(x.progress) });
    const seen = ownCanvas(el, 'story');
    return () => { st.kill(); seen(); };
  }, []);

  const leg = (r: RouteKey, right: boolean) => (
    <div data-ch className={`invisible absolute inset-x-0 bottom-0 pb-[7svh] ${right ? 'lg:text-right' : ''}`}>
      <div className="wrap">
        <h2 className="text-[clamp(1.25rem,1.9vw,1.65rem)] font-medium">{t.leg[r].name}</h2>
        <p className="display mt-1 whitespace-nowrap text-[clamp(5.4rem,min(17vw,30svh),16rem)] !leading-[.86]">
          {t.days[r]} <span className="text-[.42em]">{t.days.unit}</span>
        </p>
        <div className={`mt-7 flex flex-wrap items-center gap-x-7 gap-y-5 ${right ? 'lg:justify-end' : ''}`}>
          <p className="text-[1.2rem]">{t.leg[r].text}</p>
          <Magnetic href="#calc" className="btn-line" onClick={() => onPick(r)}>{t.leg[r].cta}</Magnetic>
        </div>
      </div>
    </div>
  );

  return (
    <section ref={root} id="story" className="relative h-[620svh] max-lg:h-[560svh]">
      <div className="sticky top-0 h-[100svh] overflow-clip">
        {/* keeps small type readable over city lights and the sunrise */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[62svh] bg-linear-to-t from-ink/85 to-transparent lg:h-[46svh] lg:from-ink/60" />

        <div data-ch className="absolute inset-x-0 bottom-0 pb-[7svh]">
          <div className="wrap">
            <h1 key={t.hero.title[0]} className="display rise text-[clamp(2.5rem,min(10.6vw,12.5svh),3.4rem)] lg:text-[clamp(3.4rem,min(6.1vw,13svh),7.4rem)] short:text-[12svh]">
              {t.hero.title.map((l, i) => <span key={l} className="block"><span className="mask"><span className="w">{l}</span></span>{i < 2 ? ' ' : ''}</span>)}
            </h1>
            <p className="appear mt-5 max-w-[27rem] text-[1.2rem] leading-[1.45] max-[379px]:mt-3 max-[379px]:text-[1.05rem] short:mt-3 short:text-[1.05rem]">{t.hero.sub}</p>
            <div className="appear mt-7 flex flex-wrap gap-3 max-[379px]:mt-5 short:mt-4">
              <Magnetic href="#calc" className="btn-main">{t.hero.calc}</Magnetic>
              <Magnetic href={waLink(t.msg.hello)} {...ext} aria-label={t.finale.wa} className="btn-line max-[379px]:w-14 max-[379px]:!px-0"><Icon name="wa" /><span className="max-[379px]:hidden">{t.hero.wa}</span></Magnetic>
            </div>
          </div>
        </div>

        <div data-ch className="invisible absolute inset-x-0 bottom-0 pb-[9svh] lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:pb-0">
          <div className="wrap">
            <h2 className="display h2 max-w-[9em]">{t.origin.title}</h2>
            <p className="mt-5 max-w-[26rem] text-[1.2rem] leading-[1.45]">{t.origin.text}</p>
          </div>
        </div>
        {leg('ala', false)}
        {leg('mow', true)}
        <div data-ch className="invisible absolute inset-x-0 bottom-0 pb-[9svh]">
          <div className="wrap">
            <h2 className="display h2 max-w-[9em]">{t.both.title}</h2>
            <p className="mt-5 max-w-[24rem] text-[1.2rem] leading-[1.45]">{t.both.text}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
