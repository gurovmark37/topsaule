import { useEffect, useRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { gsap, reduced } from '../lib/motion';

const paths: Record<string, ReactNode> = {
  mark: (<><path d="M3 25C9 13 18 8.5 27 9.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /><path fill="currentColor" d="M29.6 9.9 22.8 8.2l-3-4.3h-1.6l1.4 4.6-3.6-.1-1.4-1.6H13.5l.9 2.8-1.2 2.6h1.1l1.6-1.4 3.6.6-2.5 4h1.6l4-3.6 6.2.7c.9.1 1.6-.2 1.7-.8.1-.6-.3-1.1-.9-1.3z" /></>),
  wa: (<><path fill="currentColor" d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.4 5 5.1-1.3A9.8 9.8 0 1 0 12 2.2zm0 1.8a8 8 0 1 1-4.1 14.9l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 0 1 12 4z" /><path fill="currentColor" d="M8.7 7.2c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.4l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .6.6 1 1.4 1.9 2.6 2.5.2.1.4.1.6-.1l.7-.8c.2-.2.3-.2.6-.1l1.8.9c.3.1.4.2.4.4 0 .6-.2 1.3-.8 1.7-.6.4-1.5.6-2.6.2-1.4-.5-3-1.4-4.3-2.8-1.2-1.3-2-2.7-2.3-3.9-.2-1 .1-1.6.4-2z" /></>),
  ig: (<g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></g>),
  phone: (<path d="M13.83 16.57a1 1 0 0 0 1.21-.3l.36-.47A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.47.35a1 1 0 0 0-.29 1.23 14 14 0 0 0 6.39 6.39" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />),
  down: (<path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />),
  plus: (<path d="M5 12h14M12 5v14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />),
  minus: (<path d="M5 12h14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />),
};
export function Icon({ name, className = 'size-5' }: { name: string; className?: string }) {
  return <svg viewBox={name === 'mark' ? '0 0 32 32' : '0 0 24 24'} className={className} aria-hidden="true">{paths[name]}</svg>;
}

/** A link that leans towards the cursor. Only for a real mouse, never for touch or reduced motion. */
export function Magnetic({ children, className = '', ...a }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const ref = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' }), y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); x((e.clientX - r.left - r.width / 2) * 0.22); y((e.clientY - r.top - r.height / 2) * 0.3); };
    const leave = () => { x(0); y(0); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); gsap.set(el, { x: 0, y: 0 }); };
  }, []);
  return <a ref={ref} className={`btn ${className}`} {...a}>{children}</a>;
}
export const ext = { target: '_blank', rel: 'noopener' } as const;

/** Words behind a mask, revealed when the block scrolls in. The text is fully visible without JavaScript. */
export function Reveal({ text, as: Tag = 'h2', className = '' }: { text: string | readonly string[]; as?: 'h2' | 'p' | 'h1'; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const lines = Array.isArray(text) ? (text as string[]) : [text as string];
  const key = lines.join('|');
  useEffect(() => {
    if (!ref.current || reduced()) return;
    const c = gsap.context(() => { gsap.from('.w', { yPercent: 115, rotate: 3, duration: 1.1, ease: 'power4.out', stagger: 0.06, scrollTrigger: { trigger: ref.current, start: 'top 84%', once: true } }); }, ref);
    return () => c.revert();
  }, [key]);
  return (
    <Tag ref={ref as never} className={className}>
      {lines.map((line, i) => (
        <span key={i} className={lines.length > 1 ? 'block' : undefined}>
          {line.split(' ').map((w, j, all) => (<span key={j}><span className="mask"><span className="w">{w}</span></span>{j < all.length - 1 || i < lines.length - 1 ? ' ' : ''}</span>))}
        </span>
      ))}
    </Tag>
  );
}
