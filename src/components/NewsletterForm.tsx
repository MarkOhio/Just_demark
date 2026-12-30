import { FormEvent, useState } from 'react';
import { subscribeNewsletter } from '../lib/api';
import { useApp } from '../lib/context';

export default function NewsletterForm({ source = 'about_page' }: { source?: string }) {
  const { toast } = useApp();
  const [busy, setBusy] = useState(false); const [done, setDone] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = new FormData(e.currentTarget);
    if (f.get('website')) { setDone(true); return; } // honeypot: bots fill this
    setBusy(true);
    try {
      const r = await subscribeNewsletter(String(f.get('email')), source);
      setDone(true); void r; toast('You are subscribed. Thank you!');
    } catch { toast('Could not subscribe. Please try again.'); setBusy(false); }
  };
  if (done) return <p className="muted" style={{ fontSize: 13 }}>✓ You're on the list. We'll email you when there's something new.</p>;
  return (
    <form className="news-form" onSubmit={submit}>
      <input type="email" name="email" required maxLength={254} placeholder="you@example.com" autoComplete="email" aria-label="Email address" />
      <input className="hp" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label className="consent"><input type="checkbox" required /> <span>Yes, email me about new apps and updates. I can unsubscribe any time.</span></label>
      <button className="btn primary small" disabled={busy}>{busy ? 'Subscribing…' : 'Subscribe'}</button>
    </form>
  );
}
