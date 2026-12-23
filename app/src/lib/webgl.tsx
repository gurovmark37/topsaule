import { Component, type ReactNode } from 'react';

let known: boolean | undefined;
export const hasWebGL = () => {
  if (known === undefined) { try { known = !!document.createElement('canvas').getContext('webgl2'); } catch { known = false; } }
  return known;
};

/** A 3D scene is decoration: if it fails, show the fallback and keep the page alive. */
export class Guard extends Component<{ children: ReactNode; fallback?: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? (this.props.fallback ?? null) : this.props.children; }
}

/** Flat drawing of the carton for devices without WebGL. */
export function FlatBox({ l, w, h }: { l: number; w: number; h: number }) {
  const k = 120 / Math.max(l + w, h * 1.4, 1), L = l * k, W = w * k, H = h * k, c = 0.87, s = 0.42;
  const p = (x: number, y: number) => `${(130 + x).toFixed(1)},${(150 + y).toFixed(1)}`;
  const a = p(0, 0), b = p(-L * c, -L * s), d = p(W * c, -W * s), a2 = p(0, -H), b2 = p(-L * c, -L * s - H), d2 = p(W * c, -W * s - H), e2 = p((W - L) * c, -(L + W) * s - H);
  return (
    <svg viewBox="0 0 260 170" className="absolute inset-0 m-auto h-[88%] w-full">
      <polygon points={`${a} ${b} ${b2} ${a2}`} fill="#7b5f41" /><polygon points={`${a} ${d} ${d2} ${a2}`} fill="#c08349" /><polygon points={`${a2} ${b2} ${e2} ${d2}`} fill="#d29c60" />
    </svg>
  );
}
