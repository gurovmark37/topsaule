import { useEffect, useRef } from 'react';
import { addClip } from '../lib/clips';

export interface Shot { wide: string; tall: string; wideStill: string; tallStill: string }
/** Phones held upright get their own framing of the same shot. */
export const TALL = '(max-aspect-ratio: 17/20)';

interface Props { shot: Shot; className?: string; focus?: string; first?: boolean; once?: boolean; video?: React.RefObject<HTMLVideoElement | null>; onTurn?: (on: boolean) => void; children?: React.ReactNode }
/** A still picture at once, the moving version over it when the device is ready for it. */
export function Clip({ shot, className = '', focus = '62% 50%', first, once, video, onTurn, children }: Props) {
  const box = useRef<HTMLDivElement>(null), own = useRef<HTMLVideoElement>(null), v = video ?? own, cb = useRef(onTurn);
  cb.current = onTurn;
  useEffect(() => {
    v.current!.muted = true; // React leaves this attribute out, and phones refuse to autoplay without it
    return addClip({ box: box.current!, video: v.current!, src: () => (window.matchMedia(TALL).matches ? shot.tall : shot.wide), onTurn: (on) => cb.current?.(on) });
  }, [shot, v]);
  return (
    <div ref={box} aria-hidden="true" className={`overflow-hidden ${className}`}>
      <picture><source media={TALL} srcSet={shot.tallStill} /><img src={shot.wideStill} alt="" fetchPriority={first ? 'high' : 'auto'} loading={first ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 size-full object-cover" style={{ objectPosition: focus }} /></picture>
      {children}
      <video ref={v} muted playsInline loop={!once} preload="auto" disablePictureInPicture disableRemotePlayback tabIndex={-1} className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300" style={{ objectPosition: focus }} />
    </div>
  );
}
