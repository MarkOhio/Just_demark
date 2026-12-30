import { useState } from 'react';
import { useApp } from '../lib/context';
import { call, loadPaystack } from '../components/Purchase';

const LIMITS = { NGN: { min: 100, symbol: '₦' }, USD: { min: 1, symbol: '$' } } as const;

export default function Support() {
  const { toast } = useApp();
  const [cur, setCur] = useState<'NGN' | 'USD'>('NGN');
  const [amount, setAmount] = useState(''); const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(''); const [thanks, setThanks] = useState('');
  const sym = LIMITS[cur].symbol;

  const go = async () => {
    const n = Number(amount);
    if (!Number.isInteger(n) || n < LIMITS[cur].min) { setMsg(`Enter a whole amount of at least ${sym}${LIMITS[cur].min}.`); return; }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setMsg('Please enter your email so Paystack can send a receipt.'); return; }
    setMsg(''); setBusy(true);
    try {
      const init = await call('paystack-support', { action: 'init', amount: n, currency: cur, email: email.trim() });
      await loadPaystack();
      new window.PaystackPop().resumeTransaction(init.access_code, {
        onSuccess: async () => {
          try { const d = await call('paystack-support', { action: 'verify', reference: init.reference }); setThanks(`${LIMITS[d.currency as 'NGN' | 'USD']?.symbol ?? ''}${Number(d.amount).toLocaleString()}`); setAmount(''); }
          catch (e: any) { setMsg(e.message); }
          setBusy(false);
        },
        onCancel: () => { setBusy(false); setMsg('Payment cancelled. You have not been charged.'); },
        onError: () => { setBusy(false); setMsg('The payment could not be completed.'); },
      });
    } catch (e: any) { setMsg(e.message); setBusy(false); }
  };

  return (
    <section className="page active">
      <div className="page-intro"><div className="eyebrow">Keep independent work moving</div><h1>Support the work.</h1>
        <p>Contributions help cover development, hosting and the time required to maintain existing projects and build new ones.</p></div>
      <div className="support-card"><div className="eyebrow">Buy Mark a coffee</div><h2>A little support goes a long way.</h2>
        {thanks ? <p style={{ fontSize: 14, lineHeight: 1.8 }}>✓ Thank you! Your {thanks} contribution was received. A receipt is on its way to your email.</p> : <>
          <p>Choose a currency and enter the amount you want to contribute. You pay exactly what you type.</p>
          <div className="currency-switch"><button className={cur === 'NGN' ? 'active' : ''} onClick={() => setCur('NGN')}>₦ Naira</button><button className={cur === 'USD' ? 'active' : ''} onClick={() => setCur('USD')}>$ USD</button></div>
          <div className="amount-wrap"><span>{sym}</span><input type="number" inputMode="numeric" min={LIMITS[cur].min} step="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={cur === 'NGN' ? 'Enter amount in naira' : 'Enter amount in USD'} aria-label="Amount" /></div>
          <div className="amount-wrap"><span>✉</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email (for the receipt)" autoComplete="email" aria-label="Email" /></div>
          {msg && <p style={{ color: '#e8a597', fontSize: 12, margin: '4px 0 10px' }}>{msg}</p>}
          <button className="btn primary" style={{ width: '100%' }} onClick={go} disabled={busy}>{busy ? 'Please wait…' : 'Continue to contribution ↗'}</button>
          <p className="secure-note">Secure checkout by Paystack · Your card details never touch this site</p></>}
      </div>
    </section>
  );
}
