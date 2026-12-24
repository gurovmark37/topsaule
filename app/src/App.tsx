import { useState } from 'react';
import { Calculator } from './components/Calculator';
import { Faq } from './components/Faq';
import { Finale } from './components/Finale';
import { Header } from './components/Header';
import { Process } from './components/Process';
import { Story } from './components/Story';
import { Terms } from './components/Terms';
import type { RouteKey } from './config';
import { LangProvider } from './lang';

function Page() {
  const [route, setRoute] = useState<RouteKey>('ala');
  return (
    <>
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
