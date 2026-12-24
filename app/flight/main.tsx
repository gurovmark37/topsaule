// Renders the flight one frame at a time. Driven by scripts/flight-frames.mjs.
import { createRoot } from 'react-dom/client';
import World from './World';
import { flight } from './state';

declare global { interface Window { shoot?: (scene: typeof flight.scene, p: number, w: number, h: number) => Promise<{ png: string; labels: number[][] }> } }
const q = new URLSearchParams(location.search);
createRoot(document.getElementById('root')!).render(
  <World dpr={Number(q.get('dpr') ?? 1)} onReady={({ advance, canvas }) => {
    const out = document.createElement('canvas'); let t = 0;
    window.shoot = async (scene, p, w, h) => {
      flight.scene = scene; if (scene === 'story') flight.story = p; else if (scene === 'finale') flight.finale = p; else flight.clip = p;
      for (let i = 0; i < 2; i++) advance((t += 0.016)); // the light follows the aircraft one pass later
      out.width = w; out.height = h; const c = out.getContext('2d')!; c.imageSmoothingQuality = 'high'; c.drawImage(canvas, 0, 0, w, h);
      return { png: out.toDataURL('image/png').slice(22), labels: flight.labels };
    };
  }} />,
);
