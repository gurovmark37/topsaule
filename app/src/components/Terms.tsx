import type { RouteKey } from '../config';
import { useLang } from '../lang';
import { GLOBE } from '../shots';
import { TALL } from './Clip';
import { Rise } from './bits';

/** Both routes on the globe, then the facts a client asks for first: where, how long, how much. */
export function Terms({ onPick }: { onPick: (r: RouteKey) => void }) {
  const { t } = useLang(), c = t.terms;
  return (
    <section id="terms" className="relative overflow-clip bg-ink pb-[clamp(5rem,13vh,9rem)] pt-[clamp(5.5rem,14vh,9.5rem)]">
      <div aria-hidden="true" className="globe absolute">
        <picture><source media={TALL} srcSet={GLOBE.tall} /><img src={GLOBE.wide} alt="" loading="lazy" decoding="async" className="size-full object-cover" /></picture>
        {(['cn', 'ala', 'mow'] as const).map((k) => <span key={k} className={`place place-${k}`}>{t.city[k]}</span>)}
      </div>
      <div className="wrap relative">
        <Rise className="globe-gap lg:min-h-[43vw]">
          <h2 className="display h2 max-w-[9em]">{t.both.title}</h2>
          <p className="mt-5 max-w-[24rem] text-[1.125rem] leading-[1.5] text-fog/85">{t.both.text}</p>
        </Rise>
        <Rise className="mt-10">
          <h3 className="sr-only">{c.title}</h3>
          <ul className="glass divide-y divide-fog/12 px-5 sm:px-8">
            {(['ala', 'mow'] as const).map((r) => (
              <li key={r}>
                <a href="#calc" onClick={() => onPick(r)} className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-6 hover:text-teal lg:grid-cols-[5fr_4fr_3fr_auto] lg:py-7">
                  <span className="display text-[clamp(1.7rem,3.2vw,3.1rem)]">{t.city[r]}</span>
                  <span className="display whitespace-nowrap text-[clamp(1.3rem,2.2vw,2.1rem)] max-lg:text-right">{t.days[r]} {t.days.unit}</span>
                  <span className="whitespace-nowrap text-[clamp(1.05rem,1.4vw,1.25rem)] text-mist">{c.rate}</span>
                  <span className="whitespace-nowrap text-[1.0625rem] font-medium underline decoration-fog/35 underline-offset-[.35em] group-hover:decoration-teal max-lg:text-right">{c.pick}</span>
                </a>
              </li>
            ))}
          </ul>
        </Rise>
        <dl className="mt-12 grid gap-x-14 gap-y-9 lg:mt-16 lg:grid-cols-3">
          {([[c.who, c.whoText], [c.how, c.howText], [c.ask, c.askText]] as const).map(([h, p]) => <div key={h}><dt className="text-[1.15rem] font-medium">{h}</dt><dd className="mt-2 max-w-[25rem] text-mist">{p}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}
