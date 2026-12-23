import { useEffect, useRef, useState } from 'react';
import { waLink } from '../config';
import { useLang } from '../lang';
import { clamp01, lerp } from '../lib/flight';
import { ScrollTrigger, gsap, reduced } from '../lib/motion';
import { Icon, Magnetic, Reveal, ext } from './bits';

// Rendered in Blender (app/blender/cargo.py), scrubbed by the scroll.
const big = Object.values(import.meta.glob<string>('../assets/cargo/l/*.webp', { eager: true, query: '?url', import: 'default' }));
const little = Object.values(import.meta.glob<string>('../assets/cargo/s/*.webp', { eager: true, query: '?url', import: 'default' }));
/** last frame of every step in the 96-frame shot */
const ENDS = [0, 13, 33, 57, 79, 95];

export function Process() {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = root.current!, cv = canvas.current!, ctx = cv.getContext('2d')!;
    const mobile = window.innerWidth < 1024, urls = mobile ? little : big, total = urls.length, imgs: HTMLImageElement[] = [];
    let want = 0, shown = 0, last = '', loaded = false, live = false;
    const size = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio, 2), s = Math.round(Math.min(r.width * d, 1000)); if (cv.width !== s) { cv.width = cv.height = s; last = ''; } };
    const draw = () => {
      shown += (want - shown) * (reduced() ? 1 : 0.16);
      let i = Math.round(clamp01(shown) * (total - 1));
      while (i > 0 && !(imgs[i]?.complete && imgs[i].naturalWidth)) i--; // nearest frame that has arrived
      const im = imgs[i];
      if (!im?.complete || !im.naturalWidth || last === `${i}`) return;
      last = `${i}`; ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(im, 0, 0, cv.width, cv.height);
    };
    const load = () => {
      if (loaded) return; loaded = true;
      // coarse pass first, so scrubbing works before everything is here
      const order = [8, 4, 2, 1].flatMap((n) => urls.map((_, i) => i).filter((i) => i % n === 0));
      let at = 0;
      const next = () => { while (at < order.length && imgs[order[at]]) at++; if (at >= order.length) return; const i = order[at++], im = new Image(); imgs[i] = im; im.decoding = 'async'; im.onload = im.onerror = next; im.src = urls[i]; };
      for (let k = 0; k < 6; k++) next();
    };
    const near = ScrollTrigger.create({ trigger: el, start: 'top bottom+=120%', once: true, onEnter: load });
    const st = ScrollTrigger.create({
      trigger: el, start: 'top top', end: 'bottom bottom',
      onUpdate: (x) => { const s = Math.min(4, Math.floor(x.progress * 5)), k = x.progress * 5 - s; want = lerp(ENDS[s], ENDS[s + 1], clamp01(k)) / 95; setStep(s); },
    });
    const seen = ScrollTrigger.create({ trigger: el, start: 'top bottom', end: 'bottom top', onToggle: (x) => { live = x.isActive; size(); } });
    const tick = () => { if (live) draw(); };
    size(); addEventListener('resize', size); gsap.ticker.add(tick);
    return () => { near.kill(); st.kill(); seen.kill(); removeEventListener('resize', size); gsap.ticker.remove(tick); };
  }, []);

  return (
    <section ref={root} id="process" className="relative h-[520svh] bg-ink max-lg:h-[460svh]">
      <div className="sticky top-0 h-[100svh] overflow-clip">
        <canvas ref={canvas} aria-hidden="true" className="soft absolute left-1/2 top-[8svh] short:left-auto short:right-4 short:top-[4rem] short:w-[82svh] short:translate-x-0 aspect-square w-[min(118vw,62svh)] -translate-x-1/2 lg:left-auto lg:right-[max(-4vw,-3rem)] lg:top-1/2 lg:w-[min(64vw,104svh)] lg:translate-x-0 lg:-translate-y-1/2" />
        <div className="wrap relative flex h-full flex-col justify-end pb-[6svh] lg:justify-center lg:pb-0">
          <Reveal text={t.process.title} className="display h2 max-lg:absolute max-lg:top-[5.5rem]" />
          <ol className="relative mt-4 grid lg:mt-12 lg:max-w-[27rem] lg:gap-1">
            {t.process.steps.map((s, i) => (
              <li key={i} aria-current={step === i ? 'step' : undefined} className={`transition-[opacity,transform] duration-500 ease-out-soft max-lg:col-start-1 max-lg:row-start-1 ${step === i ? 'opacity-100' : 'max-lg:translate-y-4 max-lg:opacity-0 lg:opacity-35'}`}>
                <h3 className="text-[1.5rem] font-medium leading-tight tracking-tight lg:py-2 lg:text-[1.65rem]" style={{ fontStretch: '125%' }}>{s.t}</h3>
                <div className={`grid transition-[grid-template-rows] duration-500 ease-out-soft ${step === i ? 'lg:grid-rows-[1fr]' : 'lg:grid-rows-[0fr]'}`}>
                  <p className="min-h-[4.9rem] overflow-hidden text-[1.08rem] text-mist max-lg:mt-2 short:min-h-[3.6rem] short:max-w-[50%] lg:min-h-0"><span className="block lg:min-h-[4.6rem] lg:pb-4">{s.p}</span></p>
                </div>
              </li>
            ))}
          </ol>
          <div aria-hidden="true" className="mt-5 flex gap-1.5 short:mt-2 short:w-1/2 lg:hidden">{t.process.steps.map((_, i) => <span key={i} className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${i <= step ? 'bg-dawn' : 'bg-fog/15'}`} />)}</div>
          <Magnetic href={waLink(t.msg.hello)} {...ext} className="btn-line mt-6 self-start max-lg:self-stretch short:mt-4 short:self-start lg:mt-10"><Icon name="wa" />{t.process.cta}</Magnetic>
        </div>
      </div>
    </section>
  );
}
