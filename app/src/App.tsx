import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Calculator } from './components/Calculator';
import { Faq } from './components/Faq';
import { Finale } from './components/Finale';
import { Header } from './components/Header';
import { Process } from './components/Process';
import { Story } from './components/Story';
import { Terms } from './components/Terms';
import type { RouteKey } from './config';
import { LangProvider, useLang } from './lang';
import { flight } from './lib/flight';
import { ScrollTrigger, startScroll } from './lib/motion';
import { Guard, hasWebGL } from './lib/webgl';
import posterUrl from './assets/poster.webp';
import posterTallUrl from './assets/poster-tall.webp';

const World = lazy(() => import('./three/World'));

/** The night sky behind the first and the last section. A still picture until (or instead of) the live scene. */
function Sky() {
  const { t } = useLang();
  const [go, setGo] = useState(false), [ready, setReady] = useState(false);
  const cn = useRef<HTMLSpanElement>(null), ala = useRef<HTMLSpanElement>(null), mow = useRef<HTMLSpanElement>(null), labels = useRef([cn, ala, mow]).current;
  useEffect(() => {
    if (!hasWebGL()) return;
    const id = setTimeout(() => setGo(true), 60);
    const move = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; flight.pointer.x = (e.clientX / innerWidth) * 2 - 1; flight.pointer.y = (e.clientY / innerHeight) * 2 - 1; };
    addEventListener('pointermove', move, { passive: true });
    return () => { clearTimeout(id); removeEventListener('pointermove', move); };
  }, []);
  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-0 h-[100lvh] bg-ink">
      <picture><source media="(max-aspect-ratio: 17/20)" srcSet={posterTallUrl} /><img src={posterUrl} alt="" fetchPriority="high" className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ${ready ? 'opacity-0' : ''}`} /></picture>
      {go && <div className={`absolute inset-0 transition-opacity duration-1000 ${ready ? '' : 'opacity-0'}`}><Guard><Suspense fallback={null}><World labels={labels} onReady={() => setReady(true)} /></Suspense></Guard></div>}
      {([[cn, t.city.cn], [ala, t.city.ala], [mow, t.city.mow]] as const).map(([ref, name], i) => (
        <span key={i} ref={ref} className="absolute left-0 top-0 opacity-0"><span className="absolute bottom-3 left-3 whitespace-nowrap text-[clamp(1.1rem,1.4vw,1.3rem)] font-medium text-fog [text-shadow:0_0_12px_#040a13,0_0_4px_#040a13]">{name}</span></span>
      ))}
    </div>
  );
}

function Page() {
  const { lang } = useLang();
  const [route, setRoute] = useState<RouteKey>('ala');
  useEffect(() => startScroll(), []);
  useEffect(() => { // other language or late fonts: other heights
    ScrollTrigger.refresh();
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, [lang]);
  return (
    <>
      <Sky />
      <Header />
      <main className="relative">
        <Story onPick={setRoute} />
        <Terms onPick={setRoute} />
        <Process />
        <Calculator route={route} setRoute={setRoute} />
        <Faq />
        <Finale />
      </main>
    </>
  );
}
export default function App() { return <LangProvider><Page /></LangProvider>; }
