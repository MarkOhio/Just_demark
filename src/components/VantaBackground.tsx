import { useEffect, useRef } from 'react';
import '../styles/vanta.css';

// Easy to tweak later. Only options from the official Vanta Birds gallery are used.
export const VANTA_OPTIONS = {
  mouseControls: false, touchControls: false, gyroControls: false,   // no mouse/touch tracking: much lighter
  minHeight: 200.0, minWidth: 200.0, scale: 1.0, scaleMobile: 1.0,
  backgroundAlpha: 0,
  color1: 0xe8802f, color2: 0xf4a259, colorMode: 'lerp',            // dim orange
  birdSize: 1.2, wingSpan: 24.0, speedLimit: 3.0, separation: 40.0, alignment: 40.0, cohesion: 40.0, quantity: 5.0,                                                     // 5 is Vanta's maximum; higher numbers have no effect
};
const lowEnd = () => ((navigator as any).deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4 || window.innerWidth < 700;

export default function VantaBackground() {
  const ref = useRef<HTMLDivElement>(null);
  const effect = useRef<{ destroy: () => void } | null>(null);

  useEffect(() => {
    // Reduced motion: no animation, the normal site background is the static fallback.
    if (!ref.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cancelled = false;
    const start = async () => {
      try {
        const [THREE, mod] = await Promise.all([import('three'), import('vanta/dist/vanta.birds.min')]);
        if (cancelled || !ref.current || effect.current) return;     // Strict Mode / double mount safe
        const BIRDS = (mod as any).default ?? mod;
        effect.current = BIRDS({ el: ref.current, THREE, ...VANTA_OPTIONS, quantity: lowEnd() ? 3.0 : VANTA_OPTIONS.quantity });
      } catch (e) { console.warn('Animated background unavailable (WebGL?)', e); }
    };
    // Wait until the page has painted and its entrance animations have started, so the birds never delay them.
    const t = window.setTimeout(() => { const idle = (window as any).requestIdleCallback; if (idle) idle(start, { timeout: 3000 }); else start(); }, 1500);
    return () => { window.clearTimeout(t); cancelled = true; effect.current?.destroy(); effect.current = null; };
  }, []);

  return <div ref={ref} className="vanta-bg" aria-hidden="true" />;
}
