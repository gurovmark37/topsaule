import { useEffect, useRef, useState } from 'react';
import { waLink } from '../config';
import { useLang } from '../lang';
import { clamp01, lerp } from '../lib/flight';
import { ScrollTrigger, gsap, reduced } from '../lib/motion';
import { Icon, Magnetic, Reveal, ext } from './bits';

// Rendered in Blender (app/blender/cargo.py), scrubbed by the scroll.
const big = Object.values(import.meta.glob<string>('../assets/cargo/l/*.webp', { eager: true, query: '?url', import: 'default' }));
const little = Object.values(import.meta.glob<string>('../assets/cargo/s/*.webp', { eager: true, query: '?url', import: 'default' }));
/** where every step ends inside the shot */
const ENDS = [0, 12, 31, 52, 77, 95];

export function Process() {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = root.current!, cv = canvas.current!, ctx = cv.getContext('2d')!;
    const mobile = window.innerWidth < 1024, urls = mobile ? little : big, total = urls.length, imgs: HTMLImageElement[] = [];
    let want = 0, shown = 0, last = '', loaded = false, live = false;
    const size = () => { const r = cv.getBoundingClientRect(), k = Math.min(devicePixelRatio, 2, 1600 / r.width), w = Math.round(r.width * k), h = Math.round(r.height * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; last = ''; } };
    const draw = () => {
      shown += (want - shown) * (reduced() ? 1 : 0.16);
      let i = Math.round(clamp01(shown) * (total - 1));
      while (i > 0 && !(imgs[i]?.complete && imgs[i].naturalWidth)) i--; // nearest frame that has arrived
      const im = imgs[i];
      if (!im?.complete || !im.naturalWidth || last === `${i}`) return;
      last = `${i}`; const z = Math.max(cv.width / im.naturalWidth, cv.height / im.naturalHeight), w = im.naturalWidth * z, h = im.naturalHeight * z; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (cv.width - w) * 0.62, (cv.height - h) / 2, w, h);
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
        <canvas ref={canvas} aria-hidden="true" className="absolute inset-x-0 top-[4.75rem] aspect-[1.13] w-full short:inset-y-0 short:aspect-auto short:h-full lg:inset-0 lg:aspect-auto lg:h-full" />
        <div aria-hidden="true" className="absolute inset-x-0 top-[calc(4.75rem+88.5vw-6rem)] h-[calc(6rem+2px)] bg-[linear-gradient(0deg,var(--color-ink),transparent)] short:inset-0 short:h-auto lg:inset-0 lg:h-auto short:bg-[linear-gradient(90deg,var(--color-ink)_22%,transparent_70%)] lg:bg-[linear-gradient(90deg,var(--color-ink)_12%,rgb(4_10_19/.78)_30%,transparent_56%)]" />
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-28 bg-linear-to-b from-ink to-transparent" />
        <div className="wrap relative flex h-full flex-col justify-end pb-[5svh] lg:justify-center lg:pb-0">
          <Reveal text={t.process.title} className="display h2 max-w-[8em] max-lg:text-[2.35rem] short:max-w-none" />
          <ol className="relative mt-4 grid lg:mt-10 lg:max-w-[25rem]">
            {t.process.steps.map((s, i) => (
              <li key={i} aria-current={step === i ? 'step' : undefined} className={`transition-[opacity,transform] duration-500 ease-out-soft max-lg:col-start-1 max-lg:row-start-1 ${step === i ? 'opacity-100' : 'max-lg:translate-y-3 max-lg:opacity-0 lg:opacity-45'}`}>
                <h3 className="text-[1.4rem] font-medium leading-snug lg:py-1.5 lg:text-[1.5rem]"><span className="mr-3 text-teal">{i + 1}</span>{s.t}</h3>
                <div className={`grid transition-[grid-template-rows] duration-500 ease-out-soft ${step === i ? 'lg:grid-rows-[1fr]' : 'lg:grid-rows-[0fr]'}`}>
                  <p className="min-h-[3.4rem] overflow-hidden text-mist max-lg:mt-1 short:max-w-[24rem] lg:min-h-0 lg:pl-[1.55rem]"><span className="block lg:min-h-[4.2rem] lg:pb-3">{s.p}</span></p>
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
