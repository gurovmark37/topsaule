import type { RouteKey } from '../config';
import { useLang } from '../lang';
import { Reveal } from './bits';

/** The facts a client asks for first: where, how long, how much. */
export function Terms({ onPick }: { onPick: (r: RouteKey) => void }) {
  const { t } = useLang(), c = t.terms;
  return (
    <section id="terms" className="relative bg-ink py-[clamp(5.5rem,14vh,9.5rem)]">
      <div className="wrap">
        <Reveal text={c.title} className="display h2" />
        <ul className="mt-10 border-t border-fog/18 lg:mt-14">
          {(['ala', 'mow'] as const).map((r) => (
            <li key={r} className="border-b border-fog/18">
              <a href="#calc" onClick={() => onPick(r)} className="group grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-6 transition-colors duration-300 hover:text-teal lg:grid-cols-[5fr_4fr_3fr_auto] lg:py-8">
                <span className="display text-[clamp(2.3rem,5.4vw,5.2rem)]">{t.city[r]}</span>
                <span className="display whitespace-nowrap text-[clamp(1.5rem,3.4vw,3.2rem)] max-lg:text-right">{t.days[r]} {t.days.unit}</span>
                <span className="whitespace-nowrap text-[clamp(1.15rem,1.7vw,1.6rem)] text-mist">{c.rate}</span>
                <span className="whitespace-nowrap text-[1.125rem] font-medium underline decoration-fog/35 underline-offset-[.35em] transition-colors group-hover:decoration-teal max-lg:text-right">{c.pick}</span>
              </a>
            </li>
          ))}
        </ul>
        <dl className="mt-12 grid gap-x-14 gap-y-9 lg:mt-16 lg:grid-cols-3">
          {([[c.who, c.whoText], [c.how, c.howText], [c.ask, c.askText]] as const).map(([h, p]) => <div key={h}><dt className="text-[1.3rem] font-medium">{h}</dt><dd className="mt-2 max-w-[25rem] text-mist">{p}</dd></div>)}
        </dl>
      </div>
    </section>
  );
}
