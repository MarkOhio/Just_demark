import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../lib/context';
import { ALL, NONE } from '../lib/analytics';
import CookiePrefs from './CookiePrefs';

export default function CookieBanner() {
  const { consent, consentReady, setConsent } = useApp();
  const [custom, setCustom] = useState(false);
  if (!consentReady || consent) return null;
  return (
    <div className="cookie-banner" role="dialog" aria-label="Cookie preferences">
      <p>By using this site you agree to our <Link to="/terms">terms</Link> and <Link to="/privacy">privacy policy</Link>. We use <Link to="/cookies">cookies and local storage</Link>: essential ones (your favourites) are always on, and everything else is your choice. Nothing is tracked until you decide, and you can change it any time.</p>
      {!custom ? (
        <div className="cookie-actions">
          <button className="btn primary small" onClick={() => setConsent(ALL)}>Accept all</button>
          <button className="btn small" onClick={() => setConsent(NONE)}>Essential only</button>
          <button className="btn small" onClick={() => setCustom(true)}>Customise</button>
        </div>
      ) : <CookiePrefs initial={NONE} onSave={setConsent} saveLabel="Save my choices" extra={<button className="btn small" onClick={() => setCustom(false)}>Back</button>} />}
    </div>
  );
}
