import { useEffect, useRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { reduced } from '../lib/clips';
import { LOGO } from '../logo';

const paths: Record<string, ReactNode> = {
  wa: (<><path fill="currentColor" d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.4 5 5.1-1.3A9.8 9.8 0 1 0 12 2.2zm0 1.8a8 8 0 1 1-4.1 14.9l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 0 1 12 4z" /><path fill="currentColor" d="M8.7 7.2c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.4l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .6.6 1 1.4 1.9 2.6 2.5.2.1.4.1.6-.1l.7-.8c.2-.2.3-.2.6-.1l1.8.9c.3.1.4.2.4.4 0 .6-.2 1.3-.8 1.7-.6.4-1.5.6-2.6.2-1.4-.5-3-1.4-4.3-2.8-1.2-1.3-2-2.7-2.3-3.9-.2-1 .1-1.6.4-2z" /></>),
  ig: (<g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><rect x="2.8" y="2.8" width="18.4" height="18.4" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.5 6.5h.01" /></g>),
  phone: (<path d="M13.83 16.57a1 1 0 0 0 1.21-.3l.36-.47A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.47.35a1 1 0 0 0-.29 1.23 14 14 0 0 0 6.39 6.39" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />),
  down: (<path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />),
  plus: (<path d="M5 12h14M12 5v14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />),
  minus: (<path d="M5 12h14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />),
};
export function Icon({ name, className = 'size-5' }: { name: string; className?: string }) {
  return <svg viewBox={'0 0 24 24'} className={className} aria-hidden="true">{paths[name]}</svg>;
}

/** The company's own logo, redrawn as vector. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="10 18 1396 506" className={className} role="img" aria-label="TOP SAULE Express Air Cargo">
      <path d={LOGO.globe} fill="#8ea2b6" /><path d={LOGO.swoosh + LOGO.saule} fill="#1fb5ae" /><path d={LOGO.top + LOGO.plane + LOGO.sub} fill="#fff" />
    </svg>
  );
}

export const Btn = ({ children, className = '', ...a }: AnchorHTMLAttributes<HTMLAnchorElement>) => <a className={`btn ${className}`} {...a}>{children}</a>;
export const ext = { target: '_blank', rel: 'noopener' } as const;

/** A block that comes up once when it is scrolled to. Without JavaScript it is simply there. */
export function Rise({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!; if (reduced() || el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('wait');
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.replace('wait', 'come'); io.disconnect(); } }, { rootMargin: '0px 0px -8% 0px' }); io.observe(el);
    return () => { io.disconnect(); el.classList.remove('wait'); };
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
