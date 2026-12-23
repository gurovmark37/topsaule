import { useEffect, useRef } from 'react';
import { useLang } from '../lang';
import { gsap, reduced } from '../lib/motion';

/** What the company carries, for whom and how it is priced. The light moves through the words with the scroll. */
export function Manifest() {
  const { t, lang } = useLang();
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (reduced()) return;
    const c = gsap.context(() => { gsap.fromTo('.lit', { opacity: 0.16 }, { opacity: 1, stagger: 0.4, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 78%', end: 'bottom 48%', scrub: 0.4 } }); }, ref);
    return () => c.revert();
  }, [lang]);
  return (
    <section id="manifest" className="relative bg-ink py-[clamp(7rem,20vh,14rem)]">
      <div className="wrap">
        <p ref={ref} key={lang} className="display max-w-[21em] text-[clamp(1.55rem,3.75vw,3.7rem)] !leading-[1.16] !tracking-[-.035em]" style={{ fontStretch: '135%' }}>
          {t.manifest.text.split(' ').map((w, i) => <span key={i} className="lit">{w} </span>)}
        </p>
        <p className="mt-14 text-[1.1rem] text-dawn lg:text-right">{t.manifest.note}</p>
      </div>
    </section>
  );
}
