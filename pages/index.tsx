import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import IntroLoader from '@/components/IntroLoader';
import { useReveal, useScrollHeader, useTilt3D } from '@/hooks/useMotion';
import * as s from '@/styles/landing.css';

type CardMode = 'prepaid' | 'virtual' | 'disposable';

const CARD_DEFS: Array<{
  key: CardMode;
  label: string;
  tier: string;
  num: string;
  brand: 'RuPay' | 'VISA' | 'MC';
  tex: string;
}> = [
  { key: 'prepaid', label: 'Safe Prepaid', tier: 'Load-Limited', num: '•••• 7730', brand: 'RuPay', tex: s.cardMetalTex },
  { key: 'virtual', label: 'Subscriptions', tier: 'Virtual Card', num: '•••• 4821', brand: 'MC', tex: s.cardVirtualTex },
  { key: 'disposable', label: 'One-Time Use', tier: 'Disposable', num: 'Auto-rotates', brand: 'VISA', tex: s.cardDisposableTex },
];

function EmvChip() {
  return (
    <svg width="36" height="26" viewBox="0 0 36 26" fill="none" aria-hidden="true">
      <rect x="0.75" y="0.75" width="34.5" height="24.5" rx="5" fill="url(#chipGrad)" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
      <path d="M12 1v24M24 1v24M1 9h11M24 9h11M1 17h11M24 17h11" stroke="rgba(0,0,0,0.35)" strokeWidth="1" />
      <defs>
        <linearGradient id="chipGrad" x1="0" y1="0" x2="36" y2="26" gradientUnits="userSpaceOnUse">
          <stop stopColor="#f3f4f6" />
          <stop offset="0.5" stopColor="#cbd5e1" />
          <stop offset="1" stopColor="#94a3b8" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function ContactlessIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
      <path d="M8.5 14.5a4 4 0 0 0 0-5" />
      <path d="M12 17a7.5 7.5 0 0 0 0-10" />
      <path d="M15.5 19.5a11 11 0 0 0 0-15" />
    </svg>
  );
}

function BrandMark({ brand }: { brand: 'RuPay' | 'VISA' | 'MC' }) {
  if (brand === 'MC') {
    return (
      <svg width="34" height="22" viewBox="0 0 34 22" aria-hidden="true">
        <circle cx="13" cy="11" r="8.5" fill="#eb001b" fillOpacity="0.9" />
        <circle cx="21" cy="11" r="8.5" fill="#f79e1b" fillOpacity="0.88" />
      </svg>
    );
  }
  return (
    <span style={{ fontWeight: 800, fontStyle: 'italic', fontSize: brand === 'RuPay' ? '0.96rem' : '1.08rem', letterSpacing: '0.02em', opacity: 0.95 }}>
      {brand}
    </span>
  );
}

const fmtINR = (val: number) =>
  `₹${val.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export default function HomePage() {
  const headerLogoRef = useRef<HTMLImageElement | null>(null);
  const headerState = useScrollHeader(680);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loadLimit, setLoadLimit] = useState(2000);
  const [cardMode, setCardMode] = useState<CardMode>('prepaid');
  const mainBank = 150000;
  const phoneTilt = useTilt3D(7);

  const flowReveal = useReveal<HTMLDivElement>(0.15);
  const cardsReveal = useReveal<HTMLDivElement>(0.12);
  const freoReveal = useReveal<HTMLDivElement>(0.15);
  const vangheeReveal = useReveal<HTMLDivElement>(0.15);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const headerCls = [
    s.header,
    headerState.hidden ? s.headerHidden : '',
    headerState.scrolled && !headerState.light ? s.headerScrolled : '',
    headerState.light ? s.headerLight : '',
  ]
    .filter(Boolean)
    .join(' ');

  const getDeckPosClass = (key: CardMode) => {
    const order: Record<CardMode, [CardMode, CardMode, CardMode]> = {
      prepaid: ['virtual', 'prepaid', 'disposable'],
      virtual: ['prepaid', 'virtual', 'disposable'],
      disposable: ['prepaid', 'disposable', 'virtual'],
    };
    const [left, center, right] = order[cardMode];
    if (key === center) return s.deckPosCenter;
    if (key === left) return s.deckPosLeft;
    return s.deckPosRight;
  };

  return (
    <>
      <Head>
        <title>Lords · Smart Digital Banking</title>
        <meta
          name="description"
          content="Lords is a modern digital bank offering Safe Prepaid Cards, instant UPI, bill payments, FD savings, 24K digital gold, and daily risk insurance in one clean app."
        />
      </Head>

      <IntroLoader targetRef={headerLogoRef} />

      <header className={headerCls}>
        <div className={s.headerInner}>
          <div className={s.headerLeft}>
            <Link href="/" className={s.brand}>
              <img
                ref={headerLogoRef}
                src="/lords-logo.jpg"
                alt="Lords"
                width={28}
                height={28}
                style={{ borderRadius: '8px', objectFit: 'cover', display: 'block' }}
              />
              <span>Lords</span>
            </Link>
            <nav className={s.navLinks} aria-label="Primary">
              <a href="#cards" className={s.navTrigger} style={{ display: 'inline-flex', alignItems: 'center' }}>Cards</a>
              <a href="#consumer" className={s.navTrigger} style={{ display: 'inline-flex', alignItems: 'center' }}>UPI &amp; Bills</a>
              <a href="#consumer" className={s.navTrigger} style={{ display: 'inline-flex', alignItems: 'center' }}>Insurance</a>
              <a href="#consumer" className={s.navTrigger} style={{ display: 'inline-flex', alignItems: 'center' }}>Loans</a>
            </nav>
          </div>
          <div className={s.headerActions}>
            <Link
              href="/auth?mode=login"
              className={`${headerState.light ? s.btnBase : s.btnGlass} ${s.headerCtaDesktop}`}
              style={{ height: '38px' }}
            >
              Log in
            </Link>
            <Link
              href="/auth?mode=signup"
              className={`${headerState.light ? s.btnDark : s.btnLight} ${s.headerCtaDesktop}`}
              style={{ height: '38px' }}
            >
              Sign up
            </Link>
            <button
              type="button"
              className={s.mobileMenuBtn}
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 7h16" />
                <path d="M4 12h16" />
                <path d="M4 17h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div className={s.mobileOverlay} onClick={() => setMobileOpen(false)}>
          <div className={s.mobileSheet} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className={s.brand}>
                <img
                  src="/lords-logo.jpg"
                  alt="Lords"
                  width={26}
                  height={26}
                  style={{ borderRadius: '7px', objectFit: 'cover', display: 'block' }}
                />
                <span>Lords</span>
              </span>
              <button
                type="button"
                aria-label="Close menu"
                style={{
                  border: 'none',
                  background: '#f3f4f6',
                  width: '36px',
                  height: '36px',
                  borderRadius: '999px',
                  fontSize: '1.2rem',
                  cursor: 'pointer',
                  color: '#111827',
                }}
                onClick={() => setMobileOpen(false)}
              >
                &times;
              </button>
            </div>
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <a href="#how-it-works" onClick={() => setMobileOpen(false)} style={{ padding: '12px 10px', fontWeight: 600, borderRadius: '12px' }}>How it works</a>
              <a href="#cards" onClick={() => setMobileOpen(false)} style={{ padding: '12px 10px', fontWeight: 600, borderRadius: '12px' }}>Card types</a>
              <a href="#consumer" onClick={() => setMobileOpen(false)} style={{ padding: '12px 10px', fontWeight: 600, borderRadius: '12px' }}>UPI, Bills &amp; FD</a>
              <a href="#consumer" onClick={() => setMobileOpen(false)} style={{ padding: '12px 10px', fontWeight: 600, borderRadius: '12px' }}>Insurance &amp; Loans</a>
              <a href="#partner" onClick={() => setMobileOpen(false)} style={{ padding: '12px 10px', fontWeight: 600, borderRadius: '12px' }}>Security &amp; KYC</a>
            </nav>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '8px', borderTop: '1px solid #e5e7eb' }}>
              <Link href="/auth?mode=signup" className={s.btnDark} style={{ width: '100%', height: '48px' }}>
                Create Free Account
              </Link>
              <Link
                href="/auth?mode=login"
                style={{ textAlign: 'center', fontWeight: 600, fontSize: '0.92rem', color: '#374151', padding: '8px' }}
              >
                Already have an account? Log in
              </Link>
            </div>
          </div>
        </div>
      )}

      <main>
        {/* HERO: Safe Prepaid Debit Card Isolation */}
        <section className={s.hero}>
          <div className={s.heroAurora} aria-hidden="true" />
          <div className={s.container}>
            <div className={s.heroGrid}>
              <div>
                <div className={`${s.heroBadge} ${s.heroStagger1}`}>
                  <span>Smart Digital Banking</span>
                </div>
                <h1 className={`${s.displayXl} ${s.heroStagger1}`}>Banking made simple.</h1>
                <p className={`${s.lead} ${s.heroStagger2}`}>
                  Prepaid cards, instant UPI, savings, gold, and insurance — all in one secure app.
                </p>
                <div className={`${s.heroBtns} ${s.heroStagger3}`}>
                  <Link href="/auth?mode=signup" className={s.heroPrimaryBtn}>
                    Get Started &rarr;
                  </Link>
                  <Link href="/auth?mode=login" className={s.heroSecondaryLink}>
                    Log in
                  </Link>
                </div>
              </div>

              <div className={s.heroStagger4}>
                <div className={s.phoneFloat}>
                  <div
                    className={s.phoneMock}
                    onMouseMove={phoneTilt.onMouseMove}
                    onMouseLeave={phoneTilt.onMouseLeave}
                    style={{
                      transform: phoneTilt.tilt.active
                        ? `perspective(1100px) rotateX(${phoneTilt.tilt.rx}deg) rotateY(${phoneTilt.tilt.ry}deg)`
                        : 'perspective(1100px) rotateX(0deg) rotateY(0deg)',
                    }}
                  >
                    <div style={{ fontSize: '0.78rem', opacity: 0.85, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      Safe Prepaid Card Limit
                    </div>
                    <div className={s.phoneAmt}>{fmtINR(loadLimit)}</div>
                    <input
                      type="range"
                      min={500}
                      max={15000}
                      step={500}
                      value={loadLimit}
                      onChange={(e) => setLoadLimit(Number(e.target.value))}
                      aria-label="Preview prepaid card load limit"
                      style={{ width: '100%', accentColor: '#ffffff', marginBottom: '16px' }}
                    />
                    <div className={s.miniTxList}>
                      <div className={s.miniTxRow}>
                        <span>Main Bank (Hidden)</span>
                        <strong style={{ color: '#7ef7d6' }}>{fmtINR(mainBank - loadLimit)}</strong>
                      </div>
                      <div className={s.miniTxRow}>
                        <span>Exposed to Gateway</span>
                        <strong>{fmtINR(loadLimit)} max</strong>
                      </div>
                      <div className={s.miniTxRow}>
                        <span>If ₹25,000 attempted</span>
                        <strong style={{ color: '#fca5a5' }}>DECLINED ✓</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className={s.sectionLight} id="how-it-works">
          <div className={s.container}>
            <div ref={flowReveal.ref} className={`${s.centerHead} ${s.reveal} ${flowReveal.visible ? s.revealVisible : ''}`}>
              <h2 className={s.displayLg}>How Safe Prepaid Cards protect you</h2>
              <p className={s.lead} style={{ color: '#5f6672', marginBottom: 0 }}>
                Three simple steps so your salary account is never exposed on an online payment gateway.
              </p>
            </div>
            <div className={s.trioGrid}>
              <div className={s.cardLight}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#376cd5', marginBottom: '8px' }}>STEP 01</div>
                <strong style={{ fontSize: '1.2rem' }}>Load exact amount</strong>
                <p style={{ color: '#5f6672', fontSize: '0.92rem', lineHeight: 1.5, margin: '8px 0 0' }}>
                  Move ₹1,000 or ₹2,000 from your main account into a separate prepaid card wallet before shopping.
                </p>
              </div>
              <div className={s.cardFeatured}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#7ef7d6', marginBottom: '8px' }}>STEP 02</div>
                <strong style={{ fontSize: '1.2rem' }}>Set strict limits</strong>
                <p style={{ opacity: 0.82, fontSize: '0.92rem', lineHeight: 1.5, margin: '8px 0 0' }}>
                  Cap per-transaction spend, disable international charges, freeze instantly, or use a one-time card.
                </p>
              </div>
              <div className={s.cardLight}>
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#376cd5', marginBottom: '8px' }}>STEP 03</div>
                <strong style={{ fontSize: '1.2rem' }}>Main bank stays safe</strong>
                <p style={{ color: '#5f6672', fontSize: '0.92rem', lineHeight: 1.5, margin: '8px 0 0' }}>
                  Any charge above the loaded balance or cap is automatically declined — zero risk to your savings.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3D CARD DECK */}
        <section className={s.sectionElevated} id="cards">
          <div className={s.container}>
            <div ref={cardsReveal.ref} className={`${s.centerHead} ${s.reveal} ${cardsReveal.visible ? s.revealVisible : ''}`} style={{ marginBottom: '20px' }}>
              <h2 className={s.displayLg}>Three smart cards, total control</h2>
              <p className={s.lead} style={{ marginBottom: '18px' }}>
                {cardMode === 'disposable'
                  ? 'Single-use card that destroys and regenerates its number right after every checkout.'
                  : cardMode === 'virtual'
                    ? 'Dedicated card for OTT and subscriptions — pause anytime to stop renewals.'
                    : 'RuPay Safe Prepaid Card with its own isolated wallet and instant unload.'}
              </p>
            </div>

            <div className={s.pillRow} role="tablist" aria-label="Card type">
              {(['prepaid', 'virtual', 'disposable'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={cardMode === m}
                  className={cardMode === m ? s.switchPillActive : s.switchPill}
                  onClick={() => setCardMode(m)}
                >
                  {m === 'prepaid' ? 'Prepaid' : m === 'virtual' ? 'Virtual' : 'Disposable'}
                </button>
              ))}
            </div>

            <div className={s.cardDeck}>
              {CARD_DEFS.map((c) => (
                <div
                  key={c.key}
                  className={`${s.deckCard} ${c.tex} ${getDeckPosClass(c.key)}`}
                  onClick={() => setCardMode(c.key)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setCardMode(c.key);
                  }}
                >
                  <div className={s.cardTopRow}>
                    <span>Lords</span>
                    <span className={s.cardTier}>{c.tier}</span>
                  </div>
                  <div className={s.cardChipRow}>
                    <EmvChip />
                    <ContactlessIcon />
                  </div>
                  <div className={s.cardBottomRow}>
                    <div className={s.cardMeta}>
                      <span className={s.cardTier}>{c.label}</span>
                      <span className={s.cardNumberText}>{c.num}</span>
                    </div>
                    <BrandMark brand={c.brand} />
                  </div>
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: '20px' }}>
              <Link href="/auth?mode=signup" className={s.btnLight}>
                Get Your Prepaid Card &rarr;
              </Link>
            </div>
          </div>
        </section>

        {/* EVERYDAY BANKING */}
        <section className={s.sectionLight} id="consumer">
          <div className={s.container}>
            <div ref={freoReveal.ref} className={`${s.centerHead} ${s.reveal} ${freoReveal.visible ? s.revealVisible : ''}`}>
              <h2 className={s.displayLg}>Everyday banking, simplified</h2>
              <p className={s.lead} style={{ color: '#5f6672', marginBottom: 0 }}>
                Instant UPI payments, monthly bill pay, and high-yield savings goals in one clean app.
              </p>
            </div>
            <div className={s.trioGrid}>
              <div className={s.cardLight}>
                <strong style={{ fontSize: '1.12rem' }}>Instant UPI Transfers</strong>
                <p style={{ color: '#5f6672', fontSize: '0.9rem', lineHeight: 1.5, margin: '6px 0 0' }}>
                  Send and receive money in seconds using your personal Lords UPI ID with zero hidden charges.
                </p>
              </div>
              <div className={s.cardLight}>
                <strong style={{ fontSize: '1.12rem' }}>Bill Payments &amp; Recharge</strong>
                <p style={{ color: '#5f6672', fontSize: '0.9rem', lineHeight: 1.5, margin: '6px 0 0' }}>
                  Pay Electricity, Broadband, Mobile Recharge, and FASTag bills with instant receipts.
                </p>
              </div>
              <div className={s.cardLight}>
                <strong style={{ fontSize: '1.12rem' }}>FD &amp; Savings Goals</strong>
                <p style={{ color: '#5f6672', fontSize: '0.9rem', lineHeight: 1.5, margin: '6px 0 0' }}>
                  Up to <strong>7.50% p.a.</strong> indicative rate in goal buckets.
                </p>
              </div>
              <div className={s.cardLight}>
                <strong style={{ fontSize: '1.12rem' }}>Loans &amp; Credit Line</strong>
                <p style={{ color: '#5f6672', fontSize: '0.9rem', lineHeight: 1.5, margin: '6px 0 0' }}>
                  Up to <strong>₹5 Lakhs</strong> credit line &amp; Pay Later via UPI.
                </p>
              </div>
              <div className={s.cardLight}>
                <strong style={{ fontSize: '1.12rem' }}>Daily Risk Insurance</strong>
                <p style={{ color: '#5f6672', fontSize: '0.9rem', lineHeight: 1.5, margin: '6px 0 0' }}>
                  Fraud, accident &amp; health cover starting at <strong>₹129</strong>.
                </p>
              </div>
              <div className={s.cardLight}>
                <strong style={{ fontSize: '1.12rem' }}>24K Digital Gold</strong>
                <p style={{ color: '#5f6672', fontSize: '0.9rem', lineHeight: 1.5, margin: '6px 0 0' }}>
                  Save in pure 24K gold from <strong>₹10</strong>, sell anytime.
                </p>
              </div>
              <div className={s.cardLight}>
                <strong style={{ fontSize: '1.12rem' }}>Credit Score &amp; Tools</strong>
                <p style={{ color: '#5f6672', fontSize: '0.9rem', lineHeight: 1.5, margin: '6px 0 0' }}>
                  Track credit health and calculate FD returns instantly.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* PARTNER BANK TRANSPARENCY */}
        <section className={s.sectionDark} id="partner">
          <div className={s.container}>
            <div ref={vangheeReveal.ref} className={`${s.centerHead} ${s.reveal} ${vangheeReveal.visible ? s.revealVisible : ''}`}>
              <h2 className={s.displayLg}>Safe by design</h2>
              <p className={s.lead}>
                Built with strict prepaid isolation, paperless KYC verification, and real-time balance protection.
              </p>
              <Link href="/auth?mode=signup" className={s.btnLight}>
                Create Your Free Account &rarr;
              </Link>
            </div>
            <div className={s.trioGrid}>
              <div className={s.planCard}>
                <strong style={{ fontSize: '1.08rem' }}>Protected Balances</strong>
                <p style={{ color: '#9ca3af', fontSize: '0.88rem', lineHeight: 1.5, margin: '6px 0 0' }}>
                  Your main bank balance is strictly isolated from every online prepaid debit card wallet.
                </p>
              </div>
              <div className={s.planCard}>
                <strong style={{ fontSize: '1.08rem' }}>Paperless KYC</strong>
                <p style={{ color: '#9ca3af', fontSize: '0.88rem', lineHeight: 1.5, margin: '6px 0 0' }}>
                  Quick PAN, Aadhaar, and selfie verification with sensitive IDs masked immediately.
                </p>
              </div>
              <div className={s.planCard}>
                <strong style={{ fontSize: '1.08rem' }}>Instant Statement</strong>
                <p style={{ color: '#9ca3af', fontSize: '0.88rem', lineHeight: 1.5, margin: '6px 0 0' }}>
                  Track every deposit, prepaid card load, bill, and UPI payment in one clear statement.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <div className={s.container}>
          <div className={s.techStrip} style={{ borderTop: 'none', paddingTop: 0 }}>
            <span>&copy; 2026 Lords · Digital Banking &amp; Safe Prepaid Cards</span>
            <div style={{ display: 'flex', gap: '18px' }}>
              <a href="#how-it-works">Prepaid Cards</a>
              <a href="#consumer">UPI &amp; Bills</a>
              <Link href="/auth?mode=login">Log in</Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
