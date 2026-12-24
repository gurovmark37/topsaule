import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { useLang } from '../lang';
import { Icon, Reveal } from './bits';

export function Faq() {
  const { t } = useLang();
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="relative bg-deep py-[clamp(6rem,16vh,11rem)]">
      <div className="wrap grid gap-12 lg:grid-cols-[5fr_7fr]">
        <Reveal text={t.faq.title} className="display h2" />
        <div>
          {t.faq.items.map(([q, a], i) => (
            <div key={i} className="border-b border-fog/14 first:border-t">
              <h3>
                <button type="button" aria-expanded={open === i} aria-controls={`a${i}`} onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between gap-6 py-6 text-left text-[clamp(1.25rem,1.7vw,1.5rem)] font-medium leading-snug transition-colors hover:text-teal">
                  {q}<Icon name="plus" className={`size-6 shrink-0 text-haze transition-transform duration-400 ${open === i ? 'rotate-45' : ''}`} />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div id={`a${i}`} className="overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
                    <p className="max-w-[42rem] pb-8 text-mist">{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
