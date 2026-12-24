import { useRef } from 'react';
import { type RouteKey, waLink } from '../config';
import { useLang } from '../lang';
import { FLIGHT, NAMES } from '../films';
import type { Reel } from '../lib/reel';
import { smooth } from '../lib/scroll';
import { Film } from './Film';
import { Icon, Magnetic, ext } from './bits';

/** [appears, fully in, starts to leave, gone] as parts of the story scroll. Must match the camera cuts in flight/World.tsx. */
const CHAPTERS = [[-1, 0, 0.09, 0.14], [0.22, 0.26, 0.33, 0.37], [0.42, 0.46, 0.57, 0.61], [0.7, 0.74, 0.87, 0.91], [0.95, 0.985, 2, 3]] as const;
const STOPS = [0, 0.3, 0.52, 0.8, 1];

export function Story({ onPick }: { onPick: (r: RouteKey) => void }) {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);

  const places = useRef<(HTMLSpanElement | null)[]>([]);
  const chapters = useRef<HTMLElement[]>([]);

  const paint = (s: number) => {
    const list = (chapters.current = chapters.current.length ? chapters.current : Array.from(root.current!.querySelectorAll<HTMLElement>('[data-ch]')));
    list.forEach((el, i) => {
      const [a, b, c, d] = CHAPTERS[i], inn = i === 0 ? 1 : smooth(a, b, s), out = smooth(c, d, s), on = inn * (1 - out), key = on < 0.01 ? '0' : on.toFixed(2);
      if (el.dataset.on === key) return; el.dataset.on = key;
      el.style.visibility = key === '0' ? 'hidden' : 'visible'; el.style.opacity = key;
      el.style.transform = `translate3d(0, ${((1 - inn) * 40 - out * 40).toFixed(1)}px, 0)`;
    });
  };
  const name = (i: number, reel: Reel, tall: boolean) => {
    const row = (tall ? NAMES.tall : NAMES.wide)[i], v = reel.view;
    places.current.forEach((el, k) => {
      if (!el) return; const p = row && row[k];
      if (!p || p[2] < 0.02) { el.style.opacity = '0'; return; }
      el.style.opacity = String(p[2]); el.style.transform = `translate3d(${(v.x + p[0] * v.w * v.k).toFixed(1)}px, ${(v.y + p[1] * v.h * v.k).toFixed(1)}px, 0)`;
    });
  };

  const leg = (r: RouteKey, right: boolean) => (
    <div data-ch className={`invisible absolute inset-x-0 bottom-0 pb-[7svh] ${right ? 'lg:text-right' : ''}`}>
      <div className="wrap">
        <h2 className="text-[clamp(1.2rem,1.6vw,1.4rem)] font-medium">{t.leg[r].name}</h2>
        <p className="display mt-3 whitespace-nowrap text-[clamp(4.6rem,min(12vw,24svh),11.5rem)] !leading-[.9] !tracking-[-.032em]">
          {t.days[r]}<span className="ml-[.32em] text-[.3em] !tracking-[-.025em]">{t.days.unit}</span>
        </p>
        <div className={`mt-7 flex flex-wrap items-center gap-x-7 gap-y-5 ${right ? 'lg:justify-end' : ''}`}>
          <p className="text-[1.125rem] text-fog/85">{t.leg[r].text}</p>
          <Magnetic href="#calc" className="btn-line" onClick={() => onPick(r)}>{t.leg[r].cta}</Magnetic>
        </div>
      </div>
    </div>
  );

  return (
    <section ref={root} id="story" className="relative h-[470svh] max-lg:h-[430svh]">
      <div className="sticky top-0 h-[100svh] overflow-clip">
        <Film strip={FLIGHT} mode="pin" section={root} stops={STOPS} focus={0.62} eager onScroll={paint} onFrame={name} className="absolute inset-0 bg-ink" />
        {[t.city.cn, t.city.ala, t.city.mow].map((n, i) => <span key={i} ref={(el) => { places.current[i] = el; }} aria-hidden="true" className="absolute left-0 top-0 opacity-0"><span className="absolute bottom-3 left-3 whitespace-nowrap text-[clamp(1rem,1.25vw,1.15rem)] font-medium [text-shadow:0_0_10px_#040a13]">{n}</span></span>)}
        {/* keeps type readable over city lights and the sunrise */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[66svh] bg-linear-to-t from-ink/90 to-transparent lg:h-[60svh] lg:from-ink/80" />

        <div data-ch className="absolute inset-x-0 bottom-0 pb-[7svh] short:pb-[5svh]">
          <div className="wrap">
            <h1 key={t.hero.title[0]} className="display rise text-[clamp(2rem,min(9.9vw,11svh),3rem)] lg:text-[clamp(2.9rem,min(4.9vw,10.5svh),5.8rem)] short:!text-[8.4svh]">
              {t.hero.title.map((l, i) => <span key={l} className="block"><span className="mask"><span className="w">{l}</span></span>{i < 2 ? ' ' : ''}</span>)}
            </h1>
            <p className="appear mt-5 max-w-[25rem] text-[1.125rem] leading-[1.5] text-fog/85 max-[379px]:mt-3 max-[379px]:text-[1.05rem] short:mt-2 short:max-w-[34rem] short:!text-[.95rem]">{t.hero.sub}</p>
            <div className="appear mt-7 flex flex-wrap gap-3 max-[379px]:mt-5 short:mt-3">
              <Magnetic href="#calc" className="btn-main">{t.hero.calc}</Magnetic>
              <Magnetic href={waLink(t.msg.hello)} {...ext} aria-label={t.finale.wa} className="btn-line max-[379px]:w-14 max-[379px]:!px-0"><Icon name="wa" /><span className="max-[379px]:hidden">{t.hero.wa}</span></Magnetic>
            </div>
          </div>
        </div>

        <div data-ch className="invisible absolute inset-x-0 bottom-0 pb-[9svh] lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:pb-0">
          <div className="wrap">
            <h2 className="display h2 max-w-[9em]">{t.origin.title}</h2>
            <p className="mt-5 max-w-[26rem] text-[1.125rem] leading-[1.5] text-fog/85">{t.origin.text}</p>
          </div>
        </div>
        {leg('ala', false)}
        {leg('mow', true)}
        <div data-ch className="invisible absolute inset-x-0 bottom-0 pb-[9svh]">
          <div className="wrap">
            <h2 className="display h2 max-w-[9em]">{t.both.title}</h2>
            <p className="mt-5 max-w-[24rem] text-[1.125rem] leading-[1.5] text-fog/85">{t.both.text}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
