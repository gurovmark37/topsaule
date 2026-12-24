import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { type RouteKey, waLink } from '../config';
import { useLang } from '../lang';
import { type Cargo, fmt, message, num, quote } from '../lib/calc';
import { reduced } from '../lib/scroll';
import { FlatBox, Guard, hasWebGL } from '../lib/webgl';
import { Icon, Magnetic, Reveal, ext } from './bits';

const BoxLab = lazy(() => import('../three/BoxLab'));

function Price({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null), from = useRef(value);
  useEffect(() => {
    const el = ref.current!, a = from.current, t0 = performance.now(); let raf = 0; if (a === value) return;
    const step = (now: number) => {
      const p = reduced() ? 1 : Math.min(1, (now - t0) / 350), v = a + (value - a) * (1 - (1 - p) ** 3); from.current = p < 1 ? v : value;
      el.textContent = `$${p < 1 ? fmt(v, 0) : fmt(value)}`; if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span ref={ref}>${fmt(value)}</span>;
}

export function Calculator({ route, setRoute }: { route: RouteKey; setRoute: (r: RouteKey) => void }) {
  const { t, lang } = useLang(), c = t.calc;
  const [cargo, setCargo] = useState<Omit<Cargo, 'route'>>({ weight: '12', l: '60', w: '45', h: '50', qty: 1, desc: '' });
  const [touched, setTouched] = useState(false);
  const [near, setNear] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const la = useRef<HTMLSpanElement>(null), lb = useRef<HTMLSpanElement>(null), lh = useRef<HTMLSpanElement>(null), labels = useRef([la, lb, lh]).current;
  const full: Cargo = { ...cargo, route }, r = quote(full), top = Math.max(r.actual, r.volumetric, 0.001);
  const flat = <FlatBox l={r.l} w={r.w} h={r.h} />;
  const put = (p: Partial<typeof cargo>) => { setTouched(true); setCargo((s) => ({ ...s, ...p })); };

  useEffect(() => { const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '900px' }); io.observe(host.current!); return () => io.disconnect(); }, []);

  const field = (key: 'weight' | 'l' | 'w' | 'h', name: string, unit: string, max: number) => (
    <div className="row">
      <label htmlFor={`c-${key}`} className="block text-[1rem] text-mist">{name}</label>
      <div className="flex items-baseline gap-2">
        <input id={`c-${key}`} className="field" type="number" inputMode="decimal" min="0" step="any" placeholder="0" value={cargo[key]} onChange={(e) => put({ [key]: e.target.value })} />
        <span className="text-[1.05rem] text-haze">{unit}</span>
      </div>
      <input type="range" aria-label={`${name}, ${unit}`} min={key === 'weight' ? 1 : 5} max={max} step={1} value={Math.min(max, num(cargo[key]) || 1)} onChange={(e) => put({ [key]: e.target.value })} className="slider" style={{ '--v': `${(Math.min(max, num(cargo[key])) / max) * 100}%` } as React.CSSProperties} />
    </div>
  );
  const bar = (name: string, v: number, win: boolean) => (
    <div>
      <div className={`flex justify-between gap-4 text-[1.02rem] ${win ? 'text-fog' : 'text-haze'}`}><span>{name}</span><span className="tabular-nums">{v ? `${fmt(v)} ${c.kg}` : '—'}</span></div>
      <div className="mt-1.5 h-[3px] rounded-full bg-fog/12"><div className={`h-full origin-left rounded-full transition-[scale,background-color] duration-500 ease-out-soft ${win ? 'bg-teal' : 'bg-fog/35'}`} style={{ scale: `${v / top} 1` }} /></div>
    </div>
  );

  return (
    <section id="calc" className="relative bg-deep py-[clamp(6rem,16vh,11rem)]">
      <div className="wrap">
        <div className="grid items-end gap-6 lg:grid-cols-[7fr_5fr]">
          <Reveal text={c.title} className="display h2" />
          <p className="max-w-[25rem] text-mist lg:justify-self-end">{c.sub}</p>
        </div>

        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-7 lg:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr]">
          {/* on a phone the box stays in view while the sliders below are moved */}
          <div ref={host} className="sticky top-[4.5rem] z-10 -mx-5 h-[min(66vw,34svh)] min-h-[12rem] touch-pan-y select-none border-b border-fog/10 bg-deep sm:mx-0 lg:relative lg:top-auto lg:col-start-2 lg:-mt-14 lg:h-[26rem] lg:border-0 lg:bg-transparent" title={c.drag}>
              <div aria-hidden="true" className="absolute inset-0 cursor-grab active:cursor-grabbing lg:[mask-image:radial-gradient(ellipse_56%_64%_at_50%_50%,#000_72%,transparent)]">
                {near && (hasWebGL() ? <Guard fallback={flat}><Suspense fallback={null}><BoxLab dims={{ l: r.l, w: r.w, h: r.h, q: r.q }} route={route} labels={labels} /></Suspense></Guard> : flat)}
                {([[la, r.l], [lb, r.w], [lh, r.h]] as const).map(([ref, v], i) => <span key={i} ref={ref} className="pointer-events-none absolute left-0 top-0 whitespace-nowrap text-[1rem] font-medium tabular-nums [text-shadow:0_0_6px_#081321,0_0_3px_#081321]">{near && v && hasWebGL() ? fmt(v) : ''}</span>)}
              </div>
              <p aria-hidden="true" className="display pointer-events-none absolute bottom-3 right-5 text-[1.6rem] tabular-nums lg:hidden"><Price value={r.cost} /></p>
          </div>

          <form onSubmit={(e) => e.preventDefault()} className="lg:row-span-2 lg:row-start-1">
            <fieldset>
              <legend className="text-[1rem] text-mist">{c.route}</legend>
              <div className="mt-2 grid grid-cols-2 gap-1 rounded-xl bg-ink p-1 shadow-[inset_0_0_0_1px_rgb(238_242_246/.14)]">
                {(['ala', 'mow'] as const).map((k) => (
                  <label key={k} className="relative cursor-pointer">
                    <input type="radio" name="route" value={k} checked={route === k} onChange={() => { setTouched(true); setRoute(k); }} className="peer absolute inset-0 cursor-pointer opacity-0" />
                    <span className="flex flex-col rounded-[.55rem] px-4 py-2.5 text-mist transition-colors duration-300 peer-checked:bg-fog peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-teal">
                      <span className="text-[1.2rem] font-medium">{t.city[k]}</span><span className="text-[1rem] opacity-75">{t.days[k]} {t.days.unit}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mt-5 grid grid-cols-2 gap-x-8">
              {field('l', c.l, c.cm, 200)}{field('w', c.w, c.cm, 200)}{field('h', c.h, c.cm, 200)}{field('weight', c.weight, c.kg, 200)}
              <div className="row">
                <label htmlFor="c-qty" className="block text-[1rem] text-mist">{c.qty}</label>
                <div className="flex items-center gap-1">
                  <button type="button" aria-label={c.less} onClick={() => put({ qty: Math.max(1, cargo.qty - 1) })} className="-ml-3 grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-fog/10"><Icon name="minus" /></button>
                  <input id="c-qty" className="field text-center" type="number" inputMode="numeric" min="1" step="1" value={cargo.qty || ''} onChange={(e) => put({ qty: Math.min(9999, Math.round(num(e.target.value))) })} onBlur={() => { if (!cargo.qty) setCargo((s) => ({ ...s, qty: 1 })); }} />
                  <button type="button" aria-label={c.more} onClick={() => put({ qty: cargo.qty + 1 })} className="-mr-3 grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-fog/10"><Icon name="plus" /></button>
                </div>
              </div>
              <div className="row">
                <label htmlFor="c-desc" className="block text-[1rem] text-mist">{c.desc}</label>
                <input id="c-desc" className="field !text-[1.15rem] !leading-[2.75rem] !tracking-normal" type="text" maxLength={120} placeholder={c.descPh} value={cargo.desc} onChange={(e) => setCargo((s) => ({ ...s, desc: e.target.value }))} />
              </div>
            </div>
            <p className="mt-5 text-[.95rem] text-haze">{c.formula}</p>
          </form>

          <div className="lg:col-start-2">
            <div className="grid items-end gap-x-12 gap-y-7 sm:grid-cols-[auto_1fr]">
              <p aria-live="polite" aria-atomic="true">
                <span className="block text-[1rem] text-mist">{c.price}</span>
                <span className="display mt-1 block whitespace-nowrap text-[clamp(3.4rem,6.6vw,6rem)] !leading-[1] !tracking-[-.035em] tabular-nums"><Price value={r.cost} /></span>
              </p>
              <div className="grid gap-3.5 pb-2">{bar(c.actual, r.actual, r.charge > 0 && !r.byVolume)}{bar(c.volumetric, r.volumetric, r.byVolume)}</div>
            </div>
            <p className="mt-4 min-h-[3.4rem] text-[1rem] text-mist sm:min-h-[1.7rem]">{!r.charge ? c.empty : touched ? (r.byVolume ? c.byVolume : c.byActual) : c.example}</p>
            <Magnetic href={waLink(touched ? message(full, lang) : t.msg.hello)} {...ext} className="btn-main mt-5 max-sm:w-full"><Icon name="wa" />{c.send}</Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
