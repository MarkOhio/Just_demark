import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*';
type K = 'cap' | 'a' | 'b' | 'c' | 'foot' | 'num' | 'numd' | 'bk' | 'bkd';
type T = Record<K, string>;
function G({ full, shown }: { full: string; shown: string }) {
  return <span className="ghost"><i aria-hidden="true">{full}</i><em>{shown}</em></span>;
}
const BLANK: T = { cap: '', a: '', b: '', c: '', foot: '', num: '', numd: '', bk: '', bkd: '' };

export default function Hero({ count }: { count: number }) {
  const nav = useNavigate();
  const TARGET: T = { cap: 'DEMARK Digital Library', a: 'DEMARK', b: 'Digital', c: 'Projects', foot: 'Built to be Used · 2026',
    num: String(count).padStart(2, '0'), numd: 'projects in the library', bk: 'DEMARK', bkd: 'Built to be used.' };
  const [typed, setTyped] = useState<T | null>(null);
  const [spinning, setSpinning] = useState(false);
  const busy = useRef(false); const hold = useRef<number>(); const timers = useRef<number[]>([]);
  const clear = () => { timers.current.forEach((t) => { window.clearTimeout(t); window.clearInterval(t); }); timers.current = []; };
  useEffect(() => () => { clear(); window.clearTimeout(hold.current); }, []);

  // Typewriter with a brief scrambled-character phase on the newest letter.
  const typeLine = (k: K, text: string, after?: () => void) => {
    let i = 0;
    const id = window.setInterval(() => {
      i++;
      const done = i > text.length;
      const glitch = !done && text[i - 1] !== ' ' ? GLYPHS[Math.floor(Math.random() * GLYPHS.length)] : '';
      const shown = done ? text : text.slice(0, i - 1) + glitch;
      setTyped((p) => ({ ...(p ?? BLANK), [k]: shown }));
      if (done) { window.clearInterval(id); after?.(); }
    }, 105);
    timers.current.push(id);
  };

  const run = () => {
    if (busy.current) return; busy.current = true; clear();
    setSpinning(true); setTyped(BLANK);                       // text disappears while spinning
    timers.current.push(window.setTimeout(() => {
      setSpinning(false);                                      // cards settle, then type
      (['cap', 'a', 'b', 'c', 'foot'] as K[]).forEach((k) => typeLine(k, TARGET[k])); // main card: all lines at once
      typeLine('num', TARGET.num, () => typeLine('numd', TARGET.numd));                // small card: number, then descriptor
      typeLine('bk', TARGET.bk, () => typeLine('bkd', TARGET.bkd));                    // small card: DEMARK, then phrase
      timers.current.push(window.setTimeout(() => { busy.current = false; }, 3400));
    }, 2300));
  };
  const arm = (ms: number) => { window.clearTimeout(hold.current); hold.current = window.setTimeout(run, ms); };
  const disarm = () => window.clearTimeout(hold.current);
  const t = typed ?? TARGET;

  return (
    <div className="hero">
      <div>
        <div className="eyebrow">A home for useful digital things</div>
        <h1>Discover what<br />Mark has <span>built.</span></h1>
        <p>A growing collection of websites, tools and applications. Explore working projects, try something useful, or find a design you can make your own.</p>
        <div className="hero-actions">
          <button className="btn primary" onClick={() => nav('/explore')}>Explore projects <span>↗</span></button>
          <button className="btn ghost" onClick={() => nav('/about')}>About this hub</button>
        </div>
      </div>
      <div className={'hero-art' + (spinning ? ' spinning' : '')} onPointerEnter={() => arm(1000)} onPointerLeave={disarm} onClick={run}
        onTouchStart={() => arm(500)} onTouchEnd={disarm}>
        <div className="orbit" />
        <div className="hero-tile">
          <small><G full={TARGET.cap} shown={t.cap} /></small>
          <strong><span className="tw"><G full={TARGET.a} shown={t.a} /></span><span className="tw"><G full={TARGET.b} shown={t.b} /></span><span className="tw"><G full={TARGET.c} shown={t.c} /></span></strong>
          <span className="tile-bottom"><G full={TARGET.foot} shown={t.foot} /></span>
        </div>
        <div className="float-chip chip-a"><b><G full={TARGET.num} shown={t.num} /></b> <G full={TARGET.numd} shown={t.numd} /></div>
        <div className="float-chip chip-b"><b><G full={TARGET.bk} shown={t.bk} /></b><span><G full={TARGET.bkd} shown={t.bkd} /></span></div>
      </div>
    </div>
  );
}
