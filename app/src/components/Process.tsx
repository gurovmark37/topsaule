import { useRef, useState } from 'react';
import { waLink } from '../config';
import { CARGO } from '../films';
import { useLang } from '../lang';
import { clamp01, lerp } from '../lib/scroll';
import { Film } from './Film';
import { Icon, Magnetic, Reveal, ext } from './bits';

/** where every step ends inside the shot, frames out of 95 */
const ENDS = [0, 12, 31, 52, 77, 95], STOPS = [9, 28, 50, 66, 95].map((f) => f / 95);
const film = (p: number) => { const s = Math.min(4, Math.floor(p * 5)); return lerp(ENDS[s], ENDS[s + 1], clamp01(p * 5 - s)) / 95; };

export function Process() {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);

  return (
    <section ref={root} id="process" className="relative h-[440svh] bg-ink max-lg:h-[400svh]">
      <div className="sticky top-0 h-[100svh] overflow-clip">
        <Film strip={CARGO} mode="pin" section={root} map={film} stops={STOPS} focus={0.62} onScroll={(p) => setStep(Math.min(4, Math.floor(p * 5)))} className="absolute inset-x-0 top-[4.75rem] aspect-[1.13] w-full short:inset-y-0 short:aspect-auto short:h-full lg:inset-0 lg:aspect-auto lg:h-full" />
        <div aria-hidden="true" className="absolute inset-x-0 top-[calc(4.75rem+88.5vw-6rem)] h-[calc(6rem+2px)] bg-[linear-gradient(0deg,var(--color-ink),transparent)] short:inset-0 short:h-auto lg:inset-0 lg:h-auto short:bg-[linear-gradient(90deg,var(--color-ink)_22%,transparent_70%)] lg:bg-[linear-gradient(90deg,var(--color-ink)_12%,rgb(4_10_19/.78)_30%,transparent_56%)]" />
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-ink to-transparent" />
        <div className="wrap relative flex h-full flex-col justify-end pb-[5svh] lg:justify-center lg:pb-0">
          <Reveal text={t.process.title} className="display h2 max-w-[9em] max-lg:text-[2rem] short:max-w-none" />
          <ol className="relative mt-4 grid lg:mt-10 lg:max-w-[25rem]">
            {t.process.steps.map((s, i) => (
              <li key={i} aria-current={step === i ? 'step' : undefined} className={`transition-[opacity,transform] duration-500 ease-out-soft max-lg:col-start-1 max-lg:row-start-1 ${step === i ? 'opacity-100' : 'max-lg:translate-y-3 max-lg:opacity-0 lg:opacity-45'}`}>
                <h3 className="text-[1.25rem] font-medium leading-snug lg:py-1.5 lg:text-[1.3rem]"><span className="mr-3 text-teal">{i + 1}</span>{s.t}</h3>
                <div className={`grid transition-[grid-template-rows] duration-500 ease-out-soft ${step === i ? 'lg:grid-rows-[1fr]' : 'lg:grid-rows-[0fr]'}`}>
                  <p className="min-h-[3.4rem] overflow-hidden text-mist max-lg:mt-1 short:max-w-[24rem] lg:min-h-0 lg:pl-[1.5rem]"><span className="block lg:min-h-[4.2rem] lg:pb-3">{s.p}</span></p>
                </div>
              </li>
            ))}
          </ol>
          <Magnetic href={waLink(t.msg.hello)} {...ext} className="btn-main mt-4 self-start max-sm:self-stretch short:mt-3 short:self-start lg:mt-8"><Icon name="wa" />{t.process.cta}</Magnetic>
        </div>
      </div>
    </section>
  );
}
