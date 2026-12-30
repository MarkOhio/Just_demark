import { ReactNode, useState } from 'react';
import type { Prefs } from '../lib/analytics';

const ROWS: [keyof Prefs, string, string][] = [
  ['visits', 'Anonymous visit counts', 'Counts how many people visit, using a random ID that disappears when you close the tab.'],
  ['pages', 'Pages viewed', 'Which pages of the site are opened.'],
  ['projects', 'Project views & clicks', 'Which projects are viewed and which Visit or Download buttons are pressed.'],
  ['sources', 'Where visitors come from', 'Which website sent you here (Google, WhatsApp…) and your time zone, as a rough region.'],
];

/** Nothing here takes effect until "Save" is pressed. */
export default function CookiePrefs({ initial, onSave, saveLabel = 'Save preferences', extra }: { initial: Prefs; onSave: (p: Prefs) => void; saveLabel?: string; extra?: ReactNode }) {
  const [p, setP] = useState<Prefs>(initial);
  return (
    <div>
      <div className="switch-row"><div><b>Essential</b><p>Saves your favourites and these choices on your device. Always on.</p></div>
        <label className="switch"><input type="checkbox" checked disabled aria-label="Essential storage (always on)" /><span /></label></div>
      {ROWS.map(([k, t, d]) => (
        <div className="switch-row" key={k}><div><b>{t}</b><p>{d}</p></div>
          <label className="switch"><input type="checkbox" checked={p[k]} onChange={(e) => setP({ ...p, [k]: e.target.checked })} aria-label={t} /><span /></label></div>
      ))}
      <div className="cookie-actions" style={{ marginTop: 14 }}><button className="btn primary small" onClick={() => onSave(p)}>{saveLabel}</button>{extra}</div>
    </div>
  );
}
