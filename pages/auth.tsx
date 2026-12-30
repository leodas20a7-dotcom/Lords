import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { type FormEvent, useEffect, useState } from 'react';
import { getSession, logIn, signUp } from '@/lib/auth';
import * as s from '@/styles/auth.css';

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Sync tab cleanly with ?mode=login | ?mode=signup once router is ready
  useEffect(() => {
    if (!router.isReady) return;
    if (router.query.mode === 'signup') setMode('signup');
    else setMode('login');
  }, [router.isReady, router.query.mode]);

  useEffect(() => {
    if (getSession()) {
      router.replace('/dashboard');
    }
  }, [router]);

  const switchMode = (next: 'login' | 'signup') => {
    setMode(next);
    setError(null);
    router.replace(`/auth?mode=${next}`, undefined, { shallow: true });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === 'signup') {
        await signUp({ name, email, password });
      } else {
        await logIn({ email, password });
      }
      router.push('/dashboard');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Head>
        <title>{mode === 'signup' ? 'Sign Up' : 'Log In'} · Lords</title>
      </Head>

      <div className={s.page}>
        <div className={s.aurora} aria-hidden="true" />
        <div className={s.gridBg} aria-hidden="true" />

        <div className={s.shell}>
          {/* Left Showcase Panel */}
          <section className={s.showcase} aria-label="Lords highlights">
            <Link href="/" className={s.brandRow}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect width="24" height="24" rx="7" fill="rgba(255,255,255,0.2)" />
                <path d="M8 6.5h2.8v8.4H16.5V17.5H8V6.5Z" fill="#ffffff" />
              </svg>
              <span>Lords</span>
            </Link>

            <div>
              <h2 className={s.heroTitle}>Pay online without fear.</h2>
              <p className={s.heroSub} style={{ marginTop: '12px' }}>
                Safe prepaid debit cards, instant UPI payments, BBPS bill pay, and high-yield savings — all in one simple app.
              </p>
            </div>

            <div className={s.previewCard} aria-hidden="true">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700, fontSize: '0.92rem' }}>
                <span>Lords</span>
                <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.72 }}>Safe Prepaid</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <svg width="34" height="24" viewBox="0 0 36 26" fill="none">
                  <rect x="0.75" y="0.75" width="34.5" height="24.5" rx="5" fill="#cbd5e1" fillOpacity="0.88" stroke="rgba(255,255,255,0.5)" />
                  <path d="M12 1v24M24 1v24M1 9h11M24 9h11M1 17h11M24 17h11" stroke="rgba(0,0,0,0.35)" />
                </svg>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="2" strokeLinecap="round">
                  <path d="M8.5 14.5a4 4 0 0 0 0-5" />
                  <path d="M12 17a7.5 7.5 0 0 0 0-10" />
                  <path d="M15.5 19.5a11 11 0 0 0 0-15" />
                </svg>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  <div style={{ fontSize: '0.68rem', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Protected Limit</div>
                  <div style={{ fontFamily: 'monospace', fontSize: '0.96rem', letterSpacing: '0.08em' }}>•••• •••• •••• 7730</div>
                </div>
                <span style={{ fontWeight: 800, fontStyle: 'italic', fontSize: '0.95rem' }}>RuPay</span>
              </div>
            </div>

            <ul className={s.perks}>
              <li className={s.perkItem}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7ef7d6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 13 4 4L19 7" /></svg>
                <span>Main bank balance stays isolated from gateways</span>
              </li>
              <li className={s.perkItem}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7ef7d6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 13 4 4L19 7" /></svg>
                <span>Single-use disposable card option for safe checkouts</span>
              </li>
              <li className={s.perkItem}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#7ef7d6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 13 4 4L19 7" /></svg>
                <span>Private browser session — starts clean at ₹0.00</span>
              </li>
            </ul>
          </section>

          {/* Right Auth Form Card */}
          <section className={s.card} aria-label="Authentication form">
            <Link href="/" className={s.mobileBrand}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect width="24" height="24" rx="7" fill="#14171c" />
                <path d="M8 6.5h2.8v8.4H16.5V17.5H8V6.5Z" fill="#ffffff" />
              </svg>
              <span>Lords</span>
            </Link>

            <div className={s.segmented} role="tablist" aria-label="Auth mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={mode === 'login' ? s.segBtnActive : s.segBtn}
                onClick={() => switchMode('login')}
              >
                Log In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                className={mode === 'signup' ? s.segBtnActive : s.segBtn}
                onClick={() => switchMode('signup')}
              >
                Sign Up
              </button>
            </div>

            <h1 className={s.formTitle}>
              {mode === 'signup' ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className={s.formSub}>
              {mode === 'signup'
                ? 'Open your clean Lords workspace in seconds.'
                : 'Sign in to access your wallets, prepaid cards, and payouts.'}
            </p>

            {error && <div className={s.errorBox} role="alert">{error}</div>}

            <form className={s.form} onSubmit={handleSubmit}>
              {mode === 'signup' && (
                <label className={s.label}>
                  Full Name
                  <input
                    className={s.input}
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    autoComplete="name"
                    required
                  />
                </label>
              )}

              <label className={s.label}>
                Email Address
                <input
                  className={s.input}
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </label>

              <label className={s.label}>
                Password
                <div className={s.inputWrap}>
                  <input
                    className={s.input}
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === 'signup' ? 'Minimum 6 characters' : 'Enter your password'}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    style={{ paddingRight: '60px' }}
                    required
                  />
                  <button
                    type="button"
                    className={s.eyeBtn}
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? 'Hide password' : 'Show password'}
                  >
                    {showPw ? 'Hide' : 'Show'}
                  </button>
                </div>
              </label>

              <button type="submit" className={s.submitBtn} disabled={busy}>
                {busy ? 'Please wait…' : mode === 'signup' ? 'Create Account' : 'Log In'}
              </button>
            </form>

            <div className={s.footNote}>
              <span>Secured locally in your browser</span>
              <Link href="/" className={s.backLink}>&larr; Back to home</Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
