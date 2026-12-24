import { useEffect, useRef, useState } from 'react';
import { waLink } from '../config';
import { useLang } from '../lang';
import { clipsOff } from '../lib/clips';
import { CARGO, CARGO_STILLS } from '../shots';
import { Clip, TALL } from './Clip';
import { Btn, Icon, Rise, ext } from './bits';

/** second at which every step is finished in the film */
const ENDS = [1, 2.57, 4.3, 6.35, 7.72], REST = 1700;

/** The film plays up to the end of a step, waits while the line is read, and goes on. A tap on a line jumps to it. */
export function Process() {
  const { t } = useLang();
  const [step, setStep] = useState(0), [still, setStill] = useState(false);
  const video = useRef<HTMLVideoElement>(null), at = useRef(0), on = useRef(false), wait = useRef(0), resting = useRef(false);

  const go = (i: number) => {
    clearTimeout(wait.current); resting.current = false; at.current = i; setStep(i); setStill(clipsOff());
    const v = video.current!; if (!on.current || clipsOff()) return;
    v.currentTime = i ? ENDS[i - 1] : 0; v.play().catch(() => {});
  };
  useEffect(() => {
    const v = video.current!;
    const time = () => { if (resting.current || v.seeking || !v.currentTime || v.currentTime < ENDS[at.current] - 0.12) return; resting.current = true; v.pause(); clearTimeout(wait.current); wait.current = window.setTimeout(next, at.current === 4 ? REST * 2 : REST); };
    const next = () => { resting.current = false; if (!on.current) return; if (at.current === 4) { go(0); return; } at.current++; setStep(at.current); v.play().catch(() => {}); };
    v.addEventListener('timeupdate', time); v.addEventListener('ended', time); return () => { v.removeEventListener('timeupdate', time); v.removeEventListener('ended', time); clearTimeout(wait.current); };
  }, []);

  return (
    <section id="process" className="relative bg-ink lg:flex lg:min-h-[100svh] lg:items-center">
      <Clip shot={CARGO} once video={video} focus="70% 50%" onTurn={(v) => { on.current = v; resting.current = false; if (!v) clearTimeout(wait.current); }} className="relative aspect-[1.13] w-full short:absolute short:inset-0 short:aspect-auto lg:absolute lg:inset-0 lg:aspect-auto">
        {still && <picture><source media={TALL} srcSet={CARGO_STILLS[step].tall} /><img src={CARGO_STILLS[step].wide} alt="" className="absolute inset-0 size-full object-cover" style={{ objectPosition: '70% 50%' }} /></picture>}
      </Clip>
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-ink to-transparent" />
      <div aria-hidden="true" className="absolute inset-x-0 top-[calc(88.5vw-6rem)] h-[calc(6rem+2px)] bg-linear-to-t from-ink to-transparent short:inset-0 short:h-auto short:bg-[linear-gradient(90deg,var(--color-ink)_22%,transparent_74%)] lg:inset-0 lg:h-auto lg:bg-[linear-gradient(90deg,var(--color-ink)_12%,rgb(4_10_19/.78)_32%,transparent_58%)]" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-ink to-transparent max-lg:hidden" />
      <div className="wrap relative pb-20 pt-6 short:pt-28 lg:py-28">
        <Rise>
          <h2 className="display h2 lg:max-w-[7em]">{t.process.title}</h2>
          <p className="mt-4 max-w-[25rem] text-mist">{t.origin.text}</p>
        </Rise>
        <ol className="mt-7 lg:mt-9 lg:max-w-[26rem]">
          {t.process.steps.map((s, i) => (
            <li key={i} aria-current={step === i ? 'step' : undefined} className="border-t border-fog/12">
              <button type="button" onClick={() => go(i)} className="flex w-full gap-4 py-3.5 text-left">
                <span className={`w-4 shrink-0 text-[1.15rem] font-medium leading-snug tabular-nums ${step === i ? 'text-teal' : 'text-haze'}`}>{i + 1}</span>
                <span><span className={`block text-[1.15rem] font-medium leading-snug ${step === i ? 'text-fog' : 'text-fog/75'}`}>{s.t}</span><span className={`mt-1 block text-[1rem] leading-[1.45] ${step === i ? 'text-mist' : 'text-haze'}`}>{s.p}</span></span>
              </button>
            </li>
          ))}
        </ol>
        <Btn href={waLink(t.msg.hello)} {...ext} className="btn-main mt-6 max-sm:w-full"><Icon name="wa" />{t.process.cta}</Btn>
      </div>
    </section>
  );
}
