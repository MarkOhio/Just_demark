import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useApp } from '../lib/context';
import type { Project } from '../lib/types';

declare global { interface Window { PaystackPop?: any } }
export const naira = (n: number) => '₦' + n.toLocaleString('en-NG');
const refKey = (id: string) => `demarkPaid:${id}`;
export const savedRef = (id: string) => { try { return localStorage.getItem(refKey(id)); } catch { return null; } };

export const loadPaystack = () => new Promise<void>((res, rej) => {
  if (window.PaystackPop) return res();
  const s = document.createElement('script'); s.src = 'https://js.paystack.co/v2/inline.js';
  s.onload = () => res(); s.onerror = () => rej(new Error('Could not load the payment window. Check your connection.'));
  document.head.appendChild(s);
});
export async function call(name: string, body: object) {
  if (!supabase) throw new Error('Not configured.');
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (!error) return data;
  let msg = 'Something went wrong. Please try again.';
  try { const j = await (error as any).context.json(); msg = j.error ?? (j.status ? 'Your payment is still being confirmed. Try again in a moment.' : msg); } catch { /* keep default */ }
  throw new Error(msg);
}
function trigger(url: string) { const a = document.createElement('a'); a.href = url; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); }

export async function redownload(p: Project, toast: (m: string) => void) {
  const ref = savedRef(p.id); if (!ref) return;
  try { const d = await call('paystack-verify', { reference: ref, project_id: p.id }); trigger(d.download_url); toast('Your download is starting.'); }
  catch (e: any) { toast(e.message); }
}

export function PurchaseModal({ p }: { p: Project }) {
  const { closeModal } = useApp();
  const [email, setEmail] = useState(''); const [msg, setMsg] = useState('');
  const [step, setStep] = useState<'confirm' | 'working' | 'done'>('confirm'); const [url, setUrl] = useState('');
  const price = naira(p.price_ngn ?? 0);

  const finish = async (reference: string) => {
    setStep('working'); setMsg('');
    try {
      const d = await call('paystack-verify', { reference, project_id: p.id });
      try { localStorage.setItem(refKey(p.id), reference); } catch { /* ignore */ }
      setUrl(d.download_url); trigger(d.download_url); setStep('done');
    } catch (e: any) { setMsg(e.message); setStep('confirm'); }
  };
  const pay = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setMsg('Please enter a valid email address.'); return; }
    setMsg(''); setStep('working');
    try {
      const init = await call('paystack-init', { project_id: p.id, email: email.trim() });
      await loadPaystack();
      new window.PaystackPop().resumeTransaction(init.access_code, {
        onSuccess: () => finish(init.reference),
        onCancel: () => { setStep('confirm'); setMsg('Payment cancelled. You have not been charged.'); },
        onError: () => { setStep('confirm'); setMsg('The payment could not be completed.'); },
      });
    } catch (e: any) { setMsg(e.message); setStep('confirm'); }
  };

  if (step === 'done') return (
    <div><p style={{ fontSize: 13, lineHeight: 1.8 }}>✓ Payment confirmed. Your download of <b>{p.name}</b> is starting.</p>
      <p className="muted" style={{ fontSize: 12 }}>Nothing happened? <a className="text-link" href={url}>Download manually ↗</a>. This link works for a few minutes; use “Download again” on the project page later.</p>
      <button className="btn primary small" onClick={closeModal}>Close</button></div>
  );
  return (
    <div className="review-form">
      <p style={{ fontSize: 13, lineHeight: 1.8, margin: 0 }}>You are about to pay <b>{price}</b> for <b>{p.name}</b>{p.version ? ` (v${p.version})` : ''}.</p>
      <div className="buy-summary"><span>Full price (one-time)</span><b>{price}</b></div>
      <label>Your email (for the payment receipt)</label>
      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" disabled={step === 'working'} />
      {msg && <p style={{ color: '#e8a597', fontSize: 12, margin: 0 }}>{msg}</p>}
      <p className="muted" style={{ fontSize: 11, margin: 0 }}>Secure payment by Paystack. Your download starts right after payment.</p>
      <div className="cta-row"><button className="btn primary small" onClick={pay} disabled={step === 'working'}>{step === 'working' ? 'Please wait…' : `Confirm & pay ${price}`}</button>
        <button className="btn small" onClick={closeModal} disabled={step === 'working'}>Cancel</button></div>
    </div>
  );
}
