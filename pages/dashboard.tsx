import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { getSession, logOut } from '@/lib/auth';
import {
  INSURANCE_PLANS,
  LOAN_PRODUCTS,
  applyLoanDemo,
  buyDigitalGold,
  buyInsurance,
  calculateMonthlyEmi,
  checkoutWithCard,
  depositFunds,
  exportDatabaseJSON,
  formatINR,
  fundGoal,
  getSnapshot,
  loadCard,
  payBill,
  resetDatabase,
  sellDigitalGold,
  sendUpi,
  toggleCardChannel,
  toggleCardFreeze,
  unloadCard,
  updateCardLimits,
} from '@/lib/bank-service';
import type { BankSnapshot, TransactionView } from '@/lib/types';
import * as s from '@/styles/dashboard.css';

type TabKey = 'overview' | 'cards' | 'upi' | 'insurance' | 'loans' | 'ledger';
type AddMoneyTab = 'upi' | 'bank' | 'sandbox';

const CARD_BG: Record<string, string> = {
  prepaid: 'repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 3px), linear-gradient(135deg, #4b5563 0%, #1f2937 46%, #0b0d10 100%)',
  virtual: 'linear-gradient(135deg, #1d4ed8 0%, #0369a1 60%, #0c4a6e 100%)',
  disposable: 'linear-gradient(135deg, #1e1b4b 0%, #9d174d 55%, #581c87 100%)',
};

function fmtTime(iso: string) {
  return new Date(iso).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function toPaise(val: string): number | null {
  const n = Number(val);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
}

export default function DashboardPage() {
  const router = useRouter();
  const [snapshot, setSnapshot] = useState<BankSnapshot | null>(null);
  const [tab, setTab] = useState<TabKey>('overview');
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [selectedTx, setSelectedTx] = useState<TransactionView | null>(null);
  const [addMoneyOpen, setAddMoneyOpen] = useState(false);
  const [addMoneyTab, setAddMoneyTab] = useState<AddMoneyTab>('upi');
  const [toast, setToast] = useState<{ msg: string; err: boolean } | null>(null);

  // Forms
  const [depositAmt, setDepositAmt] = useState('');
  const [depositNote, setDepositNote] = useState('');
  const [checkoutAmt, setCheckoutAmt] = useState<Record<string, string>>({});
  const [upiTo, setUpiTo] = useState('');
  const [upiAmt, setUpiAmt] = useState('');
  const [upiNote, setUpiNote] = useState('');
  const [biller, setBiller] = useState('BESCOM Electricity');
  const [billAmt, setBillAmt] = useState('');
  const [calcPrincipal, setCalcPrincipal] = useState(10000);
  const [calcMonths, setCalcMonths] = useState(12);
  const [emiAmt, setEmiAmt] = useState(50000);
  const [emiRate, setEmiRate] = useState(13.5);
  const [emiMonths, setEmiMonths] = useState(12);

  const notify = useCallback((msg: string, err = false) => {
    setToast({ msg, err });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const refresh = useCallback(async () => {
    setSnapshot(await getSnapshot());
  }, []);

  useEffect(() => {
    if (!getSession()) {
      router.replace('/auth?mode=login');
      return;
    }
    refresh();
  }, [router, refresh]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedTx(null);
        setAddMoneyOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const copyText = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      notify(`Copied ${label}`);
    } catch {
      notify(`Copy: ${value}`);
    }
  };

  const handleDepositAmount = async (rupees: number, note = 'Added money (Sandbox)') => {
    try {
      await depositFunds(Math.round(rupees * 100), note);
      notify(`Added ${formatINR(Math.round(rupees * 100))} to your account.`);
      setDepositAmt('');
      setDepositNote('');
      setAddMoneyOpen(false);
      await refresh();
    } catch (err) {
      notify((err as Error).message, true);
    }
  };

  const handleDepositSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const minor = toPaise(depositAmt);
    if (!minor) return notify('Enter a valid amount.', true);
    await handleDepositAmount(minor / 100, depositNote.trim() || 'Added money (Sandbox)');
  };

  const handleLoadCard = async (cardId: string, rupees: number) => {
    try {
      await loadCard(cardId, rupees * 100);
      notify(`Loaded ₹${rupees.toLocaleString('en-IN')} onto card.`);
      await refresh();
    } catch (err) {
      notify((err as Error).message, true);
    }
  };

  const handleUnloadCard = async (cardId: string, rupees: number) => {
    try {
      await unloadCard(cardId, rupees * 100);
      notify(`Moved ₹${rupees.toLocaleString('en-IN')} back to main account.`);
      await refresh();
    } catch (err) {
      notify((err as Error).message, true);
    }
  };

  const handleCheckout = async (cardId: string, label: string) => {
    const minor = toPaise(checkoutAmt[cardId] || '');
    if (!minor) return notify('Enter a payment amount.', true);
    try {
      const res = await checkoutWithCard(cardId, 'Online Checkout', minor);
      if (res.rotated) {
        setRevealed((p) => ({ ...p, [cardId]: true }));
        notify(`Paid ${formatINR(minor)}! Disposable card refreshed to ••${res.card.number.slice(-4)}.`);
      } else {
        notify(`Paid ${formatINR(minor)} with ${label}. Main account safe!`);
      }
      setCheckoutAmt((p) => ({ ...p, [cardId]: '' }));
      await refresh();
    } catch (err) {
      notify((err as Error).message, true);
    }
  };

  const handleUpi = async (e: FormEvent) => {
    e.preventDefault();
    const minor = toPaise(upiAmt);
    if (!minor) return notify('Enter a valid amount.', true);
    try {
      await sendUpi(upiTo, minor, upiNote.trim() || undefined);
      setUpiTo('');
      setUpiAmt('');
      setUpiNote('');
      notify(`Sent ${formatINR(minor)} via UPI.`);
      await refresh();
    } catch (err) {
      notify((err as Error).message, true);
    }
  };

  const handleBill = async (e: FormEvent) => {
    e.preventDefault();
    const minor = toPaise(billAmt);
    if (!minor) return notify('Enter a valid bill amount.', true);
    try {
      await payBill(biller, minor);
      setBillAmt('');
      notify(`Paid ${formatINR(minor)} for ${biller}.`);
      await refresh();
    } catch (err) {
      notify((err as Error).message, true);
    }
  };

  const handleExport = async () => {
    const json = await exportDatabaseJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lords-statement-data.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('Statement data exported.');
  };

  const handleReset = async () => {
    setRevealed({});
    setSnapshot(await resetDatabase());
    notify('Account reset to ₹0.00.');
  };

  if (!snapshot) {
    return (
      <div className={s.page}>
        <div className={s.shell} style={{ paddingTop: '64px' }}>
          <p className={s.muted}>Loading your account…</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Lords · {snapshot.user.name}</title>
      </Head>

      <div className={s.page}>
        <div className={s.shell}>
          {/* Clean Consumer Header (zero developer jargon) */}
          <header className={s.topbar}>
            <div className={s.group}>
              <Link href="/" className={s.brand}>
                <img src="/lords-logo.jpg" alt="Lords" width={28} height={28} style={{ borderRadius: '8px', objectFit: 'cover', display: 'block' }} />
                <span>Lords</span>
              </Link>
              <Link
                href="/onboarding"
                className={snapshot.kyc.status === 'verified' ? s.pillOk : s.pillInfo}
                title="View or complete KYC verification"
              >
                {snapshot.kyc.status === 'verified' ? 'KYC Verified' : 'Complete KYC'}
              </Link>
            </div>
            <div className={s.group}>
              <span className={s.pillInfo}>{snapshot.user.upiId}</span>
              <button
                type="button"
                className={`${s.btn} ${s.btnSm}`}
                onClick={() => { logOut(); router.push('/auth?mode=login'); }}
              >
                Log out
              </button>
            </div>
          </header>

          {/* Clean 6-tab Navigation */}
          <nav className={s.tabs} role="tablist">
            {([
              ['overview', 'Overview'],
              ['cards', 'Cards'],
              ['upi', 'UPI & Bills'],
              ['insurance', 'Insurance'],
              ['loans', 'Loans'],
              ['ledger', 'Savings & Gold'],
            ] as [TabKey, string][]).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={tab === key}
                className={tab === key ? s.tabActive : s.tab}
                onClick={() => setTab(key)}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <section>
              {/* Sleek Hero Balance Card */}
              <div className={s.heroBalanceCard}>
                <div>
                  <div style={{ fontSize: '0.86rem', opacity: 0.78 }}>
                    Hi {snapshot.user.name.split(' ')[0]} · Main Account Balance
                  </div>
                  <div className={s.heroAmt}>{formatINR(snapshot.mainAccount.balanceMinor)}</div>
                  <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '0.82rem', opacity: 0.85 }}>
                    <span>Prepaid Cards: <strong>{formatINR(snapshot.totalPrepaidMinor)}</strong></span>
                    <span>FD Savings: <strong>{formatINR(snapshot.totalFdMinor)}</strong></span>
                    <span>Digital Gold: <strong>{formatINR(snapshot.goldBalanceMinor)}</strong></span>
                  </div>
                </div>

                <div className={s.quickRow}>
                  <button
                    type="button"
                    className={s.quickBtnPrimary}
                    onClick={() => { setAddMoneyTab('upi'); setAddMoneyOpen(true); }}
                  >
                    + Add Money
                  </button>
                  <button type="button" className={s.quickBtn} onClick={() => setTab('upi')}>
                    Send
                  </button>
                  <button type="button" className={s.quickBtn} onClick={() => setTab('cards')}>
                    Cards
                  </button>
                  <button type="button" className={s.quickBtn} onClick={() => setTab('insurance')}>
                    Insurance
                  </button>
                  <button type="button" className={s.quickBtn} onClick={() => setTab('loans')}>
                    Loans
                  </button>
                </div>
              </div>

              {/* Clean Prepaid Cards Quick Preview */}
              <div className={s.surfaceCard}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                  <h2 className={s.h2}>Your Safe Cards</h2>
                  <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setTab('cards')}>
                    Manage all &rarr;
                  </button>
                </div>
                <div className={s.miniCardRow}>
                  {snapshot.cards.map((c) => (
                    <button key={c.id} type="button" className={s.miniCardItem} onClick={() => setTab('cards')}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{c.label}</div>
                        <div className={s.muted} style={{ fontSize: '0.78rem' }}>
                          •••• {c.number.slice(-4)} · {c.frozen ? 'Frozen' : c.brand}
                        </div>
                      </div>
                      <strong style={{ color: '#00875f', fontSize: '0.95rem' }}>{formatINR(c.balanceMinor)}</strong>
                    </button>
                  ))}
                </div>
              </div>

              {/* Clean Recent Activity */}
              <div className={s.surfaceCard}>
                <h2 className={s.h2} style={{ marginBottom: '12px' }}>Recent Activity</h2>
                {snapshot.transactions.length === 0 ? (
                  <div style={{ padding: '18px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <p className={s.muted} style={{ fontSize: '0.9rem' }}>
                      No activity yet. Add money via UPI, Bank Transfer, or a quick sandbox top-up to get started.
                    </p>
                    <button
                      type="button"
                      className={`${s.btnPrimary} ${s.btnSm}`}
                      onClick={() => { setAddMoneyTab('sandbox'); setAddMoneyOpen(true); }}
                    >
                      + Add Money
                    </button>
                  </div>
                ) : (
                  snapshot.transactions.slice(0, 10).map((tx) => (
                    <button key={tx.id} type="button" className={s.txRow} onClick={() => setSelectedTx(tx)}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{tx.description}</div>
                        <div className={s.muted} style={{ fontSize: '0.78rem' }}>{fmtTime(tx.createdAt)}</div>
                      </div>
                      <strong>{formatINR(tx.entries[0]?.amountMinor ?? 0)}</strong>
                    </button>
                  ))
                )}
              </div>
            </section>
          )}

          {/* PREPAID CARDS */}
          {tab === 'cards' && (
            <section>
              <div className={s.panelHead}>
                <div>
                  <h1 className={s.h1}>Safe Prepaid Cards</h1>
                  <p className={s.muted}>
                    Main Account: <strong>{formatINR(snapshot.mainAccount.balanceMinor)}</strong> (hidden from online gateways).
                    Load only what you want to spend.
                  </p>
                </div>
                <button
                  type="button"
                  className={s.btnPrimary}
                  onClick={() => { setAddMoneyTab('sandbox'); setAddMoneyOpen(true); }}
                >
                  + Add Money
                </button>
              </div>
              <div className={s.grid3}>
                {snapshot.cards.map((card) => {
                  const isOpen = !!revealed[card.id];
                  return (
                    <div key={card.id} className={s.surfaceCard} style={{ marginBottom: 0 }}>
                      <div className={s.cardVisual} style={{ background: CARD_BG[card.cardType], filter: card.frozen ? 'grayscale(1) opacity(0.65)' : undefined }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', fontWeight: 600 }}>
                          <span>{card.label}</span>
                          <span style={{ textTransform: 'uppercase', fontSize: '0.7rem', opacity: 0.9 }}>{card.frozen ? 'FROZEN' : card.brand}</span>
                        </div>
                        <div className={s.cardNum}>{isOpen ? card.number : `•••• •••• •••• ${card.number.slice(-4)}`}</div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                          <span>{isOpen ? `EXP ${card.expiry} · CVV ${card.cvv}` : `Balance: ${formatINR(card.balanceMinor)}`}</span>
                          <span>{card.cardType === 'disposable' ? `Gen #${card.rotationCount}` : card.cardType}</span>
                        </div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '8px' }}>
                        <span className={s.muted}>Loaded Balance</span>
                        <strong style={{ color: '#00875f' }}>{formatINR(card.balanceMinor)}</strong>
                      </div>
                      <div className={s.group} style={{ marginBottom: '10px' }}>
                        <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => handleLoadCard(card.id, 1000)}>+ Load ₹1,000</button>
                        <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => handleUnloadCard(card.id, 500)}>- Unload ₹500</button>
                        <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setRevealed((p) => ({ ...p, [card.id]: !p[card.id] }))}>{isOpen ? 'Hide' : 'CVV'}</button>
                      </div>
                      <div className={s.group} style={{ marginBottom: '10px' }}>
                        <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={async () => { await toggleCardChannel(card.id, 'online'); await refresh(); }}>Online: {card.channels.online ? 'ON' : 'OFF'}</button>
                        <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={async () => { await toggleCardChannel(card.id, 'international'); await refresh(); }}>Intl: {card.channels.international ? 'ON' : 'OFF'}</button>
                        <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={async () => { await toggleCardChannel(card.id, 'contactless'); await refresh(); }}>Tap: {card.channels.contactless ? 'ON' : 'OFF'}</button>
                        <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={async () => { const u = await toggleCardFreeze(card.id); notify(`${u.label} is now ${u.frozen ? 'frozen' : 'active'}.`); await refresh(); }}>{card.frozen ? 'Unfreeze' : 'Freeze'}</button>
                      </div>
                      <label className={s.label} style={{ marginBottom: '10px' }}>
                        <span style={{ fontSize: '0.78rem' }}>Per-Transaction Limit: {formatINR(card.perTxnLimitMinor)}</span>
                        <input type="range" min={500} max={5000} step={500} value={Math.round(card.perTxnLimitMinor / 100)} onChange={async (e) => { await updateCardLimits(card.id, Number(e.target.value) * 100, card.monthlyLimitMinor); await refresh(); }} />
                      </label>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <input className={s.input} style={{ height: '36px', width: '110px', fontSize: '0.84rem' }} type="number" min={1} placeholder="Amount ₹" value={checkoutAmt[card.id] || ''} onChange={(e) => setCheckoutAmt((p) => ({ ...p, [card.id]: e.target.value }))} />
                        <button type="button" className={`${s.btnPrimary} ${s.btnSm}`} style={{ flex: 1 }} onClick={() => handleCheckout(card.id, card.label)}>Test Pay</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* UPI & BILLS */}
          {tab === 'upi' && (
            <section>
              <div className={s.panelHead}>
                <div>
                  <h1 className={s.h1}>UPI &amp; Bill Payments</h1>
                  <p className={s.muted}>Available balance: <strong>{formatINR(snapshot.mainAccount.balanceMinor)}</strong></p>
                </div>
              </div>
              <div className={s.grid2}>
                <div className={s.surfaceCard}>
                  <h2 className={s.h2}>Send via UPI</h2>
                  <form className={s.form} onSubmit={handleUpi}>
                    <label className={s.label}>
                      Recipient UPI ID
                      <input className={s.input} value={upiTo} onChange={(e) => setUpiTo(e.target.value)} placeholder="name@bank" required />
                    </label>
                    <label className={s.label}>
                      Amount (₹)
                      <input className={s.input} type="number" min="1" step="0.01" value={upiAmt} onChange={(e) => setUpiAmt(e.target.value)} placeholder="Enter amount" required />
                    </label>
                    <label className={s.label}>
                      Note (optional)
                      <input className={s.input} value={upiNote} onChange={(e) => setUpiNote(e.target.value)} placeholder="Payment note" />
                    </label>
                    <button type="submit" className={s.btnPrimary}>Send Money</button>
                  </form>
                </div>
                <div className={s.surfaceCard}>
                  <h2 className={s.h2}>Pay Bills (BBPS)</h2>
                  <form className={s.form} onSubmit={handleBill}>
                    <label className={s.label}>
                      Biller
                      <select className={s.input} value={biller} onChange={(e) => setBiller(e.target.value)}>
                        <option>BESCOM Electricity</option>
                        <option>Airtel Broadband</option>
                        <option>Jio Mobile Prepaid</option>
                        <option>FASTag Recharge</option>
                      </select>
                    </label>
                    <label className={s.label}>
                      Bill Amount (₹)
                      <input className={s.input} type="number" min="1" step="0.01" value={billAmt} onChange={(e) => setBillAmt(e.target.value)} placeholder="Enter bill amount" required />
                    </label>
                    <button type="submit" className={s.btnPrimary}>Pay Bill</button>
                  </form>
                </div>
              </div>
            </section>
          )}

          {/* INSURANCE (DAILY RISK MICRO-COVER) */}
          {tab === 'insurance' && (
            <section>
              <div className={s.panelHead}>
                <div>
                  <h1 className={s.h1}>Daily Risk Insurance</h1>
                  <p className={s.muted}>Simple, low-cost cover for everyday protection. Indicative demo plans.</p>
                </div>
                <span className={s.pillInfo}>{snapshot.policies.length} active</span>
              </div>

              <div className={s.grid2} style={{ marginBottom: '20px' }}>
                {INSURANCE_PLANS.map((plan) => {
                  const isActive = snapshot.policies.some((p) => p.planKey === plan.key);
                  return (
                    <div key={plan.key} className={s.surfaceCard} style={{ marginBottom: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span className={s.pillInfo}>{plan.category}</span>
                        {isActive && <span className={s.pillOk}>Active</span>}
                      </div>
                      <h2 className={s.h2} style={{ marginBottom: '2px' }}>{plan.name}</h2>
                      <p className={s.muted} style={{ fontSize: '0.86rem', marginBottom: '12px' }}>{plan.tagline}</p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '12px' }}>
                        <div>
                          <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>{formatINR(plan.premiumMinor)}</div>
                          <div className={s.muted} style={{ fontSize: '0.76rem' }}>Cover up to {formatINR(plan.coverMinor)}</div>
                        </div>
                        <button
                          type="button"
                          className={isActive ? `${s.btn} ${s.btnSm}` : `${s.btnPrimary} ${s.btnSm}`}
                          disabled={isActive}
                          onClick={async () => {
                            try {
                              await buyInsurance(plan.key);
                              notify(`Activated ${plan.name} (${formatINR(plan.premiumMinor)}).`);
                              await refresh();
                            } catch (err) {
                              notify((err as Error).message, true);
                            }
                          }}
                        >
                          {isActive ? 'Protected ✓' : 'Activate'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* LOANS & CREDIT */}
          {tab === 'loans' && (() => {
            const emiMinor = calculateMonthlyEmi(emiAmt * 100, emiRate, emiMonths);
            const totalPayableMinor = emiMinor * emiMonths;
            const totalInterestMinor = Math.max(0, totalPayableMinor - emiAmt * 100);
            return (
              <section>
                <div className={s.panelHead}>
                  <div>
                    <h1 className={s.h1}>Loans &amp; Credit</h1>
                    <p className={s.muted}>Personal credit lines, Pay Later via UPI, and instant EMI planning. Indicative demo offers.</p>
                  </div>
                  <span className={s.pillOk}>Score: 748 / 900</span>
                </div>

                {/* Top Summary Highlights */}
                <div className={s.grid2} style={{ marginBottom: '20px' }}>
                  <div className={s.surfaceCard} style={{ background: 'linear-gradient(135deg, #0b1220 0%, #142847 100%)', color: '#fff', borderColor: '#0b1220', marginBottom: 0 }}>
                    <div style={{ fontSize: '0.8rem', opacity: 0.78 }}>Pre-approved Credit Line</div>
                    <div className={s.walletBalance} style={{ color: '#fff', margin: '6px 0' }}>Up to ₹5,00,000</div>
                    <div style={{ fontSize: '0.82rem', opacity: 0.82 }}>Pay interest only on the amount you withdraw.</div>
                  </div>
                  <div className={s.surfaceCard} style={{ background: 'linear-gradient(135deg, #eef6ff 0%, #ffffff 70%)', borderColor: '#bfdbfe', marginBottom: 0 }}>
                    <div style={{ fontSize: '0.8rem', color: '#1d4ed8', fontWeight: 600 }}>Pay Later via UPI</div>
                    <div className={s.walletBalance} style={{ margin: '6px 0' }}>₹15,000 limit</div>
                    <div className={s.muted} style={{ fontSize: '0.82rem' }}>Spend today via UPI, settle smoothly next month.</div>
                  </div>
                </div>

                {/* Interactive EMI Calculator */}
                <div className={s.surfaceCard} style={{ marginBottom: '20px' }}>
                  <h2 className={s.h2} style={{ marginBottom: '12px' }}>Instant EMI Calculator</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', marginBottom: '14px' }}>
                    <label className={s.label}>
                      Loan Amount (₹)
                      <input className={s.input} type="number" min="5000" max="500000" step="5000" value={emiAmt} onChange={(e) => setEmiAmt(Math.max(1000, Number(e.target.value)))} />
                    </label>
                    <label className={s.label}>
                      Interest (% p.a.)
                      <input className={s.input} type="number" min="0" max="36" step="0.5" value={emiRate} onChange={(e) => setEmiRate(Math.max(0, Number(e.target.value)))} />
                    </label>
                    <label className={s.label}>
                      Tenure (Months)
                      <input className={s.input} type="number" min="1" max="60" value={emiMonths} onChange={(e) => setEmiMonths(Math.max(1, Number(e.target.value)))} />
                    </label>
                  </div>
                  <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', padding: '12px 14px', borderRadius: '14px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                    <div>
                      <div className={s.muted} style={{ fontSize: '0.75rem' }}>Monthly EMI</div>
                      <strong style={{ fontSize: '1.2rem', color: '#0b1220' }}>{formatINR(emiMinor)}</strong>
                    </div>
                    <div>
                      <div className={s.muted} style={{ fontSize: '0.75rem' }}>Total Interest</div>
                      <strong style={{ fontSize: '1.05rem', color: '#376cd5' }}>{formatINR(totalInterestMinor)}</strong>
                    </div>
                    <div>
                      <div className={s.muted} style={{ fontSize: '0.75rem' }}>Total Payable</div>
                      <strong style={{ fontSize: '1.05rem' }}>{formatINR(totalPayableMinor)}</strong>
                    </div>
                  </div>
                </div>

                {/* Loan Purpose Cards */}
                <div className={s.grid2} style={{ marginBottom: '20px' }}>
                  {LOAN_PRODUCTS.map((prod) => {
                    const applied = snapshot.loans.some((l) => l.productKey === prod.key);
                    return (
                      <div key={prod.key} className={s.surfaceCard} style={{ marginBottom: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <span className={s.pillInfo}>{prod.category}</span>
                          {applied && <span className={s.pillOk}>Applied</span>}
                        </div>
                        <h2 className={s.h2} style={{ marginBottom: '2px' }}>{prod.name}</h2>
                        <p className={s.muted} style={{ fontSize: '0.86rem', marginBottom: '12px' }}>{prod.tagline}</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '12px' }}>
                          <div>
                            <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>Up to {formatINR(prod.maxAmountMinor)}</div>
                            <div className={s.muted} style={{ fontSize: '0.76rem' }}>
                              {prod.ratePct === 0 ? '0% short-term demo' : `From ${prod.ratePct}% p.a.`}
                            </div>
                          </div>
                          <button
                            type="button"
                            className={applied ? `${s.btn} ${s.btnSm}` : `${s.btnPrimary} ${s.btnSm}`}
                            disabled={applied}
                            onClick={async () => {
                              try {
                                const defaultAmt = Math.min(prod.maxAmountMinor, Math.max(500000, emiAmt * 100));
                                await applyLoanDemo({
                                  productKey: prod.key,
                                  amountMinor: defaultAmt,
                                  tenureMonths: prod.defaultTenureMonths,
                                });
                                notify(`Demo eligibility checked for ${prod.name}!`);
                                await refresh();
                              } catch (err) {
                                notify((err as Error).message, true);
                              }
                            }}
                          >
                            {applied ? 'Requested ✓' : 'Check Eligibility'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Applications List */}
                {snapshot.loans.length > 0 && (
                  <div className={s.surfaceCard}>
                    <h2 className={s.h2} style={{ marginBottom: '10px' }}>Your Loan Requests (Demo)</h2>
                    <div className={s.tableWrap}>
                      <table className={s.table}>
                        <thead>
                          <tr>
                            <th className={s.th}>Product</th>
                            <th className={s.th}>Amount</th>
                            <th className={s.th}>Monthly EMI</th>
                            <th className={s.th}>Tenure</th>
                            <th className={s.th}>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {snapshot.loans.map((l) => (
                            <tr key={l.id}>
                              <td className={s.td}><strong>{l.name}</strong></td>
                              <td className={s.td}>{formatINR(l.amountMinor)}</td>
                              <td className={s.td}>{formatINR(l.monthlyEmiMinor)}</td>
                              <td className={s.td}>{l.tenureMonths} mo</td>
                              <td className={s.td}><span className={s.pillOk}>Pre-Approved (Demo)</span></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>
            );
          })()}

          {/* SAVINGS, DIGITAL GOLD & STATEMENT */}
          {tab === 'ledger' && (
            <section>
              <div className={s.panelHead}>
                <div>
                  <h1 className={s.h1}>Savings, Gold &amp; Statement</h1>
                  <p className={s.muted}>FD goals, 24K Digital Gold vault, and your real-time statement.</p>
                </div>
                <div className={s.group}>
                  <button type="button" className={s.btn} onClick={handleExport}>Export JSON</button>
                  <button type="button" className={s.btnDanger} onClick={handleReset}>Reset Data</button>
                </div>
              </div>

              {/* 24K Digital Gold Vault */}
              <div className={s.surfaceCard} style={{ background: 'linear-gradient(135deg, #fffbeb 0%, #ffffff 65%)', borderColor: '#fde68a' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
                  <div>
                    <h2 className={s.h2}>24K Digital Gold</h2>
                    <p className={s.muted} style={{ fontSize: '0.84rem', margin: '2px 0 0' }}>
                      Savings asset · Sell back to Main Account anytime to spend.
                    </p>
                  </div>
                  <span className={s.pillInfo}>{formatINR(snapshot.goldRatePerGramMinor)} / g</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '14px', flexWrap: 'wrap', marginBottom: '14px' }}>
                  <div className={s.walletBalance} style={{ margin: 0 }}>{formatINR(snapshot.goldBalanceMinor)}</div>
                  <span className={s.muted} style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                    {snapshot.goldGrams.toFixed(4)} g held
                  </span>
                </div>
                <div className={s.group}>
                  {[100, 500, 1000].map((rupees) => (
                    <button
                      key={rupees}
                      type="button"
                      className={`${s.btnPrimary} ${s.btnSm}`}
                      onClick={async () => {
                        try {
                          await buyDigitalGold(rupees * 100);
                          notify(`Bought ₹${rupees} of 24K Digital Gold.`);
                          await refresh();
                        } catch (err) {
                          notify((err as Error).message, true);
                        }
                      }}
                    >
                      Buy ₹{rupees}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`${s.btn} ${s.btnSm}`}
                    onClick={async () => {
                      try {
                        await sellDigitalGold(10000);
                        notify('Sold ₹100 of Gold back to Main Account.');
                        await refresh();
                      } catch (err) {
                        notify((err as Error).message, true);
                      }
                    }}
                  >
                    Sell ₹100
                  </button>
                </div>
              </div>

              <div className={s.grid2} style={{ marginBottom: '20px' }}>
                {snapshot.goals.map((g) => (
                  <div key={g.id} className={s.surfaceCard} style={{ marginBottom: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h2 className={s.h2}>{g.name}</h2>
                      <span className={s.pillInfo}>{(g.aerBps / 100).toFixed(2)}% p.a.</span>
                    </div>
                    <div className={s.walletBalance}>{formatINR(g.balanceMinor)}</div>
                    <div className={s.group}>
                      <button type="button" className={`${s.btnPrimary} ${s.btnSm}`} onClick={async () => { try { await fundGoal(g.id, 500000, 'deposit'); notify(`Added ₹5,000 to ${g.name}.`); await refresh(); } catch (err) { notify((err as Error).message, true); } }}>+ ₹5,000</button>
                      <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={async () => { try { await fundGoal(g.id, 200000, 'withdraw'); notify(`Withdrew ₹2,000 from ${g.name}.`); await refresh(); } catch (err) { notify((err as Error).message, true); } }}>- ₹2,000</button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Credit Score Preview & Quick FD Calculator */}
              <div className={s.grid2} style={{ marginBottom: '20px' }}>
                <div className={s.surfaceCard} style={{ marginBottom: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <h2 className={s.h2}>Credit Score</h2>
                    <span className={s.pillOk}>Good · Demo</span>
                  </div>
                  <div style={{ fontSize: '2rem', fontWeight: 700, letterSpacing: '-0.03em' }}>
                    748 <span className={s.muted} style={{ fontSize: '1rem', fontWeight: 500 }}>/ 900</span>
                  </div>
                  <p className={s.muted} style={{ fontSize: '0.84rem', marginTop: '6px' }}>
                    Indicative score preview. Live bureau tracking connects with credit partner APIs.
                  </p>
                </div>

                <div className={s.surfaceCard} style={{ marginBottom: 0 }}>
                  <h2 className={s.h2} style={{ marginBottom: '8px' }}>FD Return Calculator</h2>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
                    <label className={s.label}>
                      Amount (₹)
                      <input className={s.input} type="number" min="1000" step="1000" value={calcPrincipal} onChange={(e) => setCalcPrincipal(Math.max(0, Number(e.target.value)))} />
                    </label>
                    <label className={s.label}>
                      Tenure (Months)
                      <input className={s.input} type="number" min="1" max="120" value={calcMonths} onChange={(e) => setCalcMonths(Math.max(1, Number(e.target.value)))} />
                    </label>
                  </div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>
                    Est. maturity at 7.50% p.a.:{' '}
                    <span style={{ color: '#00875f' }}>
                      {formatINR(Math.round(calcPrincipal * (1 + 0.075 * (calcMonths / 12)) * 100))}
                    </span>
                  </div>
                </div>
              </div>

              <div className={s.surfaceCard}>
                <div className={s.panelHead} style={{ marginBottom: '10px' }}>
                  <h2 className={s.h2}>Account Statement</h2>
                  <span className={snapshot.reconciliation.balanced ? s.pillOk : s.pillErr}>
                    {snapshot.reconciliation.balanced ? 'Reconciled' : 'Mismatch'} ({snapshot.reconciliation.totalEntries} entries)
                  </span>
                </div>
                {snapshot.transactions.length === 0 ? (
                  <p className={s.muted} style={{ fontSize: '0.88rem' }}>No transactions yet.</p>
                ) : (
                  <div className={s.tableWrap}>
                    <table className={s.table}>
                      <thead><tr><th className={s.th}>Time</th><th className={s.th}>Description</th><th className={s.th}>Account</th><th className={s.th}>Type</th><th className={s.th}>Amount</th></tr></thead>
                      <tbody>
                        {snapshot.transactions.flatMap((tx) =>
                          tx.entries
                            .filter((e) => !e.accountId.startsWith('sys_'))
                            .map((e) => (
                              <tr key={e.id}>
                                <td className={s.td}>{fmtTime(e.createdAt)}</td>
                                <td className={s.td}>{tx.description}</td>
                                <td className={s.td}>{snapshot.accountMap[e.accountId]?.label ?? e.accountId}</td>
                                <td className={s.td}><span className={e.direction === 'credit' ? s.dirCredit : s.dirDebit}>{e.direction}</span></td>
                                <td className={s.td} style={{ fontWeight: 600, color: e.direction === 'credit' ? '#00875f' : '#14171c' }}>
                                  {e.direction === 'credit' ? '+' : '-'}{formatINR(e.amountMinor)}
                                </td>
                              </tr>
                            ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Realistic + Add Money Modal */}
      {addMoneyOpen && (
        <div className={s.modalOverlay} onClick={() => setAddMoneyOpen(false)}>
          <div className={s.modalDialog} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Add Money</h3>
              <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setAddMoneyOpen(false)}>Close</button>
            </div>

            <div className={s.tabs} style={{ marginBottom: '16px', paddingBottom: '10px' }} role="tablist">
              <button type="button" role="tab" className={addMoneyTab === 'upi' ? s.tabActive : s.tab} onClick={() => setAddMoneyTab('upi')}>UPI</button>
              <button type="button" role="tab" className={addMoneyTab === 'bank' ? s.tabActive : s.tab} onClick={() => setAddMoneyTab('bank')}>Bank Transfer</button>
              <button type="button" role="tab" className={addMoneyTab === 'sandbox' ? s.tabActive : s.tab} onClick={() => setAddMoneyTab('sandbox')}>Quick Top-Up</button>
            </div>

            {addMoneyTab === 'upi' && (
              <div>
                <p className={s.muted} style={{ fontSize: '0.88rem', marginBottom: '14px' }}>
                  Send money from Google Pay, PhonePe, or Paytm directly to your Lords UPI ID:
                </p>
                <div className={s.copyRow}>
                  <div>
                    <div className={s.muted} style={{ fontSize: '0.75rem' }}>Your UPI ID</div>
                    <strong>{snapshot.user.upiId}</strong>
                  </div>
                  <button type="button" className={`${s.btnPrimary} ${s.btnSm}`} onClick={() => copyText(snapshot.user.upiId, 'UPI ID')}>Copy</button>
                </div>
                <p className={s.muted} style={{ fontSize: '0.78rem', marginTop: '12px' }}>
                  In sandbox mode, use the <strong>Quick Top-Up</strong> tab to simulate receiving money instantly.
                </p>
              </div>
            )}

            {addMoneyTab === 'bank' && (
              <div>
                <p className={s.muted} style={{ fontSize: '0.88rem', marginBottom: '14px' }}>
                  Transfer via <strong>IMPS / NEFT</strong> or share with your employer for salary direct deposit:
                </p>
                <div className={s.copyRow}>
                  <div>
                    <div className={s.muted} style={{ fontSize: '0.75rem' }}>Account Number</div>
                    <strong>{snapshot.mainAccount.accountNo}</strong>
                  </div>
                  <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => copyText(snapshot.mainAccount.accountNo || '', 'Account Number')}>Copy</button>
                </div>
                <div className={s.copyRow}>
                  <div>
                    <div className={s.muted} style={{ fontSize: '0.75rem' }}>Partner Bank IFSC</div>
                    <strong>{snapshot.mainAccount.ifsc}</strong>
                  </div>
                  <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => copyText(snapshot.mainAccount.ifsc || '', 'IFSC')}>Copy</button>
                </div>
              </div>
            )}

            {addMoneyTab === 'sandbox' && (
              <div>
                <p className={s.muted} style={{ fontSize: '0.86rem', marginBottom: '12px' }}>
                  Simulate an instant deposit in this browser to try cards, UPI, bills, and FDs:
                </p>
                <div className={s.group} style={{ marginBottom: '12px' }}>
                  {[1000, 5000, 10000].map((amt) => (
                    <button key={amt} type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => handleDepositAmount(amt)}>
                      + ₹{amt.toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>
                <form className={s.form} onSubmit={handleDepositSubmit}>
                  <label className={s.label}>
                    Custom Amount (₹)
                    <input className={s.input} type="number" min="1" step="0.01" placeholder="Enter amount" value={depositAmt} onChange={(e) => setDepositAmt(e.target.value)} required />
                  </label>
                  <label className={s.label}>
                    Note (optional)
                    <input className={s.input} placeholder="e.g. Salary" value={depositNote} onChange={(e) => setDepositNote(e.target.value)} />
                  </label>
                  <button type="submit" className={s.btnPrimary}>Add Money Now</button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Transaction Detail Modal */}
      {selectedTx && (
        <div className={s.modalOverlay} onClick={() => setSelectedTx(null)}>
          <div className={s.modalDialog} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0 }}>{selectedTx.description}</h3>
              <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setSelectedTx(null)}>Close</button>
            </div>
            <p className={s.muted} style={{ fontSize: '0.82rem', marginBottom: '12px' }}>{fmtTime(selectedTx.createdAt)}</p>
            <div className={s.tableWrap}>
              <table className={s.table}>
                <thead><tr><th className={s.th}>Account</th><th className={s.th}>Type</th><th className={s.th}>Amount</th></tr></thead>
                <tbody>
                  {selectedTx.entries
                    .filter((e) => !e.accountId.startsWith('sys_'))
                    .map((e) => (
                      <tr key={e.id}>
                        <td className={s.td}>{snapshot.accountMap[e.accountId]?.label ?? e.accountId}</td>
                        <td className={s.td}><span className={e.direction === 'credit' ? s.dirCredit : s.dirDebit}>{e.direction}</span></td>
                        <td className={s.td} style={{ fontWeight: 600, color: e.direction === 'credit' ? '#00875f' : '#14171c' }}>
                          {e.direction === 'credit' ? '+' : '-'}{formatINR(e.amountMinor)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {toast && <div className={toast.err ? s.toastErr : s.toast} role="status">{toast.msg}</div>}
    </>
  );
}
