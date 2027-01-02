import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { getSession, logOut } from '@/lib/auth';
import {
  INSURANCE_PLANS,
  LOAN_PRODUCTS,
  advanceClaimStatus,
  applyLoanDemo,
  buyDigitalGold,
  buyInsurance,
  calculateMonthlyEmi,
  checkLoanEligibility,
  checkoutWithCard,
  depositFunds,
  exportDatabaseJSON,
  forecloseLoan,
  formatINR,
  fundGoal,
  getSnapshot,
  loadCard,
  payBill,
  payNextEmi,
  resetDatabase,
  sellDigitalGold,
  sendUpi,
  submitInsuranceClaim,
  toggleCardChannel,
  toggleCardFreeze,
  unloadCard,
  updateCardLimits,
  type InsurancePlanDef,
  type LoanProductDef,
} from '@/lib/bank-service';
import type { BankSnapshot, InsurancePolicy, LoanApplication, TransactionView } from '@/lib/types';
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

  // Insurance Workflow State
  const [insFilter, setInsFilter] = useState<string>('All');
  const [selectedPlan, setSelectedPlan] = useState<InsurancePlanDef | null>(null);
  const [insStep, setInsStep] = useState<1 | 2 | 3>(1);
  const [nomineeName, setNomineeName] = useState('');
  const [nomineeRelation, setNomineeRelation] = useState('Spouse');
  const [vehicleNo, setVehicleNo] = useState('');
  const [certPolicy, setCertPolicy] = useState<InsurancePolicy | null>(null);
  const [claimPolicy, setClaimPolicy] = useState<InsurancePolicy | null>(null);
  const [claimReason, setClaimReason] = useState('');
  const [claimAmt, setClaimAmt] = useState('');
  const [claimNote, setClaimNote] = useState('');

  // Loans Workflow State
  const [eligIncome, setEligIncome] = useState(45000);
  const [eligType, setEligType] = useState<'salaried' | 'self_employed'>('salaried');
  const [eligExistingEmi, setEligExistingEmi] = useState(0);
  const [eligResult, setEligResult] = useState<{ eligible: boolean; maxLimitMinor: number; reason: string } | null>(null);
  const [selectedLoanProd, setSelectedLoanProd] = useState<LoanProductDef | null>(null);
  const [loanStep, setLoanStep] = useState<1 | 2>(1);
  const [loanReqAmt, setLoanReqAmt] = useState(50000);
  const [loanReqTenure, setLoanReqTenure] = useState(12);
  const [loanRepayDay, setLoanRepayDay] = useState(5);
  const [loanDisburse, setLoanDisburse] = useState(true);
  const [loanConsent, setLoanConsent] = useState(false);
  const [scheduleLoan, setScheduleLoan] = useState<LoanApplication | null>(null);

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
        setSelectedPlan(null);
        setCertPolicy(null);
        setClaimPolicy(null);
        setSelectedLoanProd(null);
        setScheduleLoan(null);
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

          {/* INSURANCE (COMPLETE WORKFLOW) */}
          {tab === 'insurance' && (() => {
            const categories = ['All', 'Cyber Safety', 'Daily Cover', 'Health', 'Seasonal', 'Motor'];
            const visiblePlans = insFilter === 'All'
              ? INSURANCE_PLANS
              : INSURANCE_PLANS.filter((p) => p.category === insFilter);

            return (
              <section>
                <div className={s.panelHead}>
                  <div>
                    <h1 className={s.h1}>Daily Risk Insurance</h1>
                    <p className={s.muted}>Compare coverage, add a nominee, get your policy certificate, and track claims.</p>
                  </div>
                  <span className={s.pillInfo}>{snapshot.policies.length} active</span>
                </div>

                {/* Category Filter Chips */}
                <div className={s.group} style={{ marginBottom: '16px', flexWrap: 'wrap' }}>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      className={insFilter === cat ? `${s.btnPrimary} ${s.btnSm}` : `${s.btn} ${s.btnSm}`}
                      onClick={() => setInsFilter(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Plan Cards */}
                <div className={s.grid2} style={{ marginBottom: '22px' }}>
                  {visiblePlans.map((plan) => {
                    const activePolicy = snapshot.policies.find((p) => p.planKey === plan.key);
                    return (
                      <div key={plan.key} className={s.surfaceCard} style={{ marginBottom: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                          <span className={s.pillInfo}>{plan.category}</span>
                          {activePolicy ? <span className={s.pillOk}>Active</span> : <span className={s.muted} style={{ fontSize: '0.75rem' }}>{plan.tenure}</span>}
                        </div>
                        <h2 className={s.h2} style={{ marginBottom: '2px' }}>{plan.name}</h2>
                        <p className={s.muted} style={{ fontSize: '0.86rem', marginBottom: '12px' }}>{plan.tagline}</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '12px', flexWrap: 'wrap' }}>
                          <div>
                            <div style={{ fontSize: '1.3rem', fontWeight: 700 }}>
                              {formatINR(plan.premiumMinor)}{' '}
                              <span className={s.muted} style={{ fontSize: '0.74rem', fontWeight: 500 }}>+ GST</span>
                            </div>
                            <div className={s.muted} style={{ fontSize: '0.76rem' }}>Cover up to {formatINR(plan.coverMinor)}</div>
                          </div>
                          {activePolicy ? (
                            <button
                              type="button"
                              className={`${s.btn} ${s.btnSm}`}
                              onClick={() => setCertPolicy(activePolicy)}
                            >
                              View Certificate
                            </button>
                          ) : (
                            <button
                              type="button"
                              className={`${s.btnPrimary} ${s.btnSm}`}
                              onClick={() => {
                                setSelectedPlan(plan);
                                setInsStep(1);
                                setNomineeName('');
                                setNomineeRelation('Spouse');
                                setVehicleNo('');
                              }}
                            >
                              Details &amp; Buy
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* My Active Policies */}
                {snapshot.policies.length > 0 && (
                  <div className={s.surfaceCard} style={{ marginBottom: '20px' }}>
                    <h2 className={s.h2} style={{ marginBottom: '12px' }}>My Active Policies</h2>
                    <div className={s.tableWrap}>
                      <table className={s.table}>
                        <thead>
                          <tr>
                            <th className={s.th}>Policy No.</th>
                            <th className={s.th}>Plan</th>
                            <th className={s.th}>Nominee</th>
                            <th className={s.th}>Paid (incl. GST)</th>
                            <th className={s.th}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {snapshot.policies.map((pol) => (
                            <tr key={pol.id}>
                              <td className={s.td}><strong>{pol.policyNumber || `LRD-POL-${pol.id.slice(-6).toUpperCase()}`}</strong></td>
                              <td className={s.td}>{pol.name}</td>
                              <td className={s.td}>{pol.nomineeName || '—'}</td>
                              <td className={s.td}>{formatINR(pol.premiumMinor)}</td>
                              <td className={s.td}>
                                <div className={s.group}>
                                  <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setCertPolicy(pol)}>Certificate</button>
                                  <button
                                    type="button"
                                    className={`${s.btnPrimary} ${s.btnSm}`}
                                    onClick={() => {
                                      setClaimPolicy(pol);
                                      setClaimReason('');
                                      setClaimAmt('');
                                      setClaimNote('');
                                    }}
                                  >
                                    File Claim
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Claim Tracker */}
                {snapshot.claims.length > 0 && (
                  <div className={s.surfaceCard}>
                    <h2 className={s.h2} style={{ marginBottom: '12px' }}>Claim Tracker</h2>
                    <div className={s.tableWrap}>
                      <table className={s.table}>
                        <thead>
                          <tr>
                            <th className={s.th}>Policy</th>
                            <th className={s.th}>Reason</th>
                            <th className={s.th}>Amount</th>
                            <th className={s.th}>Status</th>
                            <th className={s.th}>Demo Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {snapshot.claims.map((clm) => (
                            <tr key={clm.id}>
                              <td className={s.td}><strong>{clm.policyName}</strong><div className={s.muted} style={{ fontSize: '0.72rem' }}>{clm.policyNumber}</div></td>
                              <td className={s.td}>{clm.reason}</td>
                              <td className={s.td}>{formatINR(clm.amountMinor)}</td>
                              <td className={s.td}>
                                <span className={clm.status === 'approved' ? s.pillOk : s.pillInfo}>
                                  {clm.status === 'submitted' ? 'Submitted' : clm.status === 'under_review' ? 'Under Review' : 'Approved ✓'}
                                </span>
                              </td>
                              <td className={s.td}>
                                {clm.status !== 'approved' ? (
                                  <button
                                    type="button"
                                    className={`${s.btn} ${s.btnSm}`}
                                    onClick={async () => {
                                      try {
                                        const next = await advanceClaimStatus(clm.id);
                                        notify(`Claim moved to ${next.replace('_', ' ')}.`);
                                        await refresh();
                                      } catch (err) {
                                        notify((err as Error).message, true);
                                      }
                                    }}
                                  >
                                    Advance &rarr;
                                  </button>
                                ) : (
                                  <span className={s.muted} style={{ fontSize: '0.78rem' }}>Closed</span>
                                )}
                              </td>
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

          {/* LOANS & CREDIT (COMPLETE WORKFLOW) */}
          {tab === 'loans' && (() => {
            const emiMinor = calculateMonthlyEmi(emiAmt * 100, emiRate, emiMonths);
            const totalPayableMinor = emiMinor * emiMonths;
            const totalInterestMinor = Math.max(0, totalPayableMinor - emiAmt * 100);
            return (
              <section>
                <div className={s.panelHead}>
                  <div>
                    <h1 className={s.h1}>Loans &amp; Credit</h1>
                    <p className={s.muted}>Check eligibility, review Key Fact Statement (KFS), disburse, and track EMIs.</p>
                  </div>
                  <span className={s.pillOk}>Score: 748 / 900</span>
                </div>

                {/* Step 1: Eligibility Checker */}
                <div className={s.surfaceCard} style={{ background: 'linear-gradient(135deg, #0b1220 0%, #142847 100%)', color: '#fff', borderColor: '#0b1220', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                    <div>
                      <div style={{ fontSize: '0.74rem', opacity: 0.72, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Step 1 · Quick Assessment</div>
                      <h2 className={s.h2} style={{ color: '#fff', margin: '2px 0 0' }}>Check Your Pre-Approved Limit</h2>
                    </div>
                    {eligResult && (
                      <span className={eligResult.eligible ? s.pillOk : s.pillInfo}>
                        Up to {formatINR(eligResult.maxLimitMinor)}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', marginBottom: '12px' }}>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.78rem', opacity: 0.9 }}>
                      Monthly Income (₹)
                      <input className={s.input} type="number" min="0" step="1000" value={eligIncome} onChange={(e) => setEligIncome(Math.max(0, Number(e.target.value)))} />
                    </label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.78rem', opacity: 0.9 }}>
                      Employment Type
                      <select className={s.input} value={eligType} onChange={(e) => setEligType(e.target.value as 'salaried' | 'self_employed')}>
                        <option value="salaried">Salaried</option>
                        <option value="self_employed">Self-Employed</option>
                      </select>
                    </label>
                    <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.78rem', opacity: 0.9 }}>
                      Existing EMIs (₹/mo)
                      <input className={s.input} type="number" min="0" step="500" value={eligExistingEmi} onChange={(e) => setEligExistingEmi(Math.max(0, Number(e.target.value)))} />
                    </label>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                    <button
                      type="button"
                      className={s.quickBtnPrimary}
                      onClick={() => {
                        const res = checkLoanEligibility({
                          monthlyIncomeMinor: eligIncome * 100,
                          employmentType: eligType,
                          existingEmiMinor: eligExistingEmi * 100,
                        });
                        setEligResult(res);
                        notify(`Pre-approved limit calculated: ${formatINR(res.maxLimitMinor)}.`);
                      }}
                    >
                      Check Eligibility
                    </button>
                    {eligResult && <span style={{ fontSize: '0.82rem', color: '#7ef7d6' }}>{eligResult.reason}</span>}
                  </div>
                </div>

                {/* Loan Product Cards */}
                <div className={s.grid2} style={{ marginBottom: '20px' }}>
                  {LOAN_PRODUCTS.map((prod) => (
                    <div key={prod.key} className={s.surfaceCard} style={{ marginBottom: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                        <span className={s.pillInfo}>{prod.category}</span>
                        <span className={s.muted} style={{ fontSize: '0.74rem' }}>
                          {prod.feePct === 0 ? 'Zero fee' : `${prod.feePct}% fee`}
                        </span>
                      </div>
                      <h2 className={s.h2} style={{ marginBottom: '2px' }}>{prod.name}</h2>
                      <p className={s.muted} style={{ fontSize: '0.86rem', marginBottom: '12px' }}>{prod.tagline}</p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: '12px', flexWrap: 'wrap' }}>
                        <div>
                          <div style={{ fontSize: '1.22rem', fontWeight: 700 }}>Up to {formatINR(prod.maxAmountMinor)}</div>
                          <div className={s.muted} style={{ fontSize: '0.76rem' }}>
                            {prod.ratePct === 0 ? '0% short-term demo' : `From ${prod.ratePct}% p.a.`}
                          </div>
                        </div>
                        <button
                          type="button"
                          className={`${s.btnPrimary} ${s.btnSm}`}
                          onClick={() => {
                            const maxR = Math.round(prod.maxAmountMinor / 100);
                            setSelectedLoanProd(prod);
                            setLoanStep(1);
                            setLoanReqAmt(Math.min(maxR, prod.key === 'pay_later' ? 5000 : 50000));
                            setLoanReqTenure(prod.defaultTenureMonths);
                            setLoanRepayDay(5);
                            setLoanDisburse(true);
                            setLoanConsent(false);
                          }}
                        >
                          Customize &amp; Apply
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Active Loans & EMI Management */}
                {snapshot.loans.length > 0 && (
                  <div className={s.surfaceCard} style={{ marginBottom: '20px' }}>
                    <h2 className={s.h2} style={{ marginBottom: '12px' }}>My Loans &amp; EMI Tracker</h2>
                    <div className={s.tableWrap}>
                      <table className={s.table}>
                        <thead>
                          <tr>
                            <th className={s.th}>Loan</th>
                            <th className={s.th}>Amount</th>
                            <th className={s.th}>EMIs Paid</th>
                            <th className={s.th}>Next EMI</th>
                            <th className={s.th}>Status</th>
                            <th className={s.th}>Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {snapshot.loans.map((l) => {
                            const sched = l.emiSchedule ?? [];
                            const paidCount = sched.filter((r) => r.status === 'paid').length;
                            const nextPending = sched.find((r) => r.status === 'pending');
                            return (
                              <tr key={l.id}>
                                <td className={s.td}>
                                  <strong>{l.name}</strong>
                                  <div className={s.muted} style={{ fontSize: '0.72rem' }}>{l.loanNumber || `LRD-LN-${l.id.slice(-6).toUpperCase()}`}</div>
                                </td>
                                <td className={s.td}>{formatINR(l.amountMinor)}</td>
                                <td className={s.td}>{sched.length > 0 ? `${paidCount} / ${sched.length}` : `${l.tenureMonths} mo`}</td>
                                <td className={s.td}>{nextPending ? formatINR(nextPending.amountMinor) : '—'}</td>
                                <td className={s.td}>
                                  <span className={l.status === 'closed' ? s.pillOk : s.pillInfo}>
                                    {l.status === 'closed' ? 'Closed ✓' : l.status === 'active' ? 'Active' : 'Approved'}
                                  </span>
                                </td>
                                <td className={s.td}>
                                  <div className={s.group}>
                                    {sched.length > 0 && (
                                      <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setScheduleLoan(l)}>
                                        Schedule
                                      </button>
                                    )}
                                    {nextPending && (
                                      <button
                                        type="button"
                                        className={`${s.btnPrimary} ${s.btnSm}`}
                                        onClick={async () => {
                                          try {
                                            const res = await payNextEmi(l.id);
                                            notify(res.closed ? `Paid final EMI #${res.paidNo}. Loan closed!` : `Paid EMI #${res.paidNo} (${formatINR(res.amountMinor)}).`);
                                            await refresh();
                                          } catch (err) {
                                            notify((err as Error).message, true);
                                          }
                                        }}
                                      >
                                        Pay EMI
                                      </button>
                                    )}
                                    {nextPending && (
                                      <button
                                        type="button"
                                        className={`${s.btn} ${s.btnSm}`}
                                        onClick={async () => {
                                          try {
                                            const settled = await forecloseLoan(l.id);
                                            notify(`Loan foreclosed for ${formatINR(settled)}!`);
                                            await refresh();
                                          } catch (err) {
                                            notify((err as Error).message, true);
                                          }
                                        }}
                                      >
                                        Foreclose
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Quick EMI Calculator */}
                <div className={s.surfaceCard}>
                  <h2 className={s.h2} style={{ marginBottom: '12px' }}>Quick EMI Calculator</h2>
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

      {/* Insurance 3-Step Purchase Wizard Modal */}
      {selectedPlan && (() => {
        const base = selectedPlan.premiumMinor;
        const gst = Math.round(base * 0.18);
        const total = base + gst;
        return (
          <div className={s.modalOverlay} onClick={() => setSelectedPlan(null)}>
            <div className={s.modalDialog} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <div>
                  <span className={s.pillInfo}>Step {insStep} of 3</span>
                  <h3 style={{ margin: '6px 0 0', fontSize: '1.15rem' }}>{selectedPlan.name}</h3>
                </div>
                <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setSelectedPlan(null)}>Close</button>
              </div>

              {insStep === 1 && (
                <div>
                  <p className={s.muted} style={{ fontSize: '0.84rem', marginBottom: '12px' }}>
                    {selectedPlan.category} · {selectedPlan.tenure} · {selectedPlan.waitingPeriod}
                  </p>
                  <div style={{ padding: '12px', borderRadius: '12px', background: '#ecfdf5', border: '1px solid #a7f3d0', marginBottom: '10px' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#065f46', marginBottom: '6px' }}>What&apos;s Covered</div>
                    <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.84rem', color: '#064e3b', lineHeight: 1.55 }}>
                      {selectedPlan.covered.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                  <div style={{ padding: '12px', borderRadius: '12px', background: '#fef2f2', border: '1px solid #fecaca', marginBottom: '14px' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#991b1b', marginBottom: '6px' }}>Not Covered</div>
                    <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '0.84rem', color: '#7f1d1d', lineHeight: 1.55 }}>
                      {selectedPlan.excluded.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                  <button type="button" className={s.btnPrimary} style={{ width: '100%' }} onClick={() => setInsStep(2)}>
                    Continue to Nominee Details &rarr;
                  </button>
                </div>
              )}

              {insStep === 2 && (
                <div className={s.form}>
                  <label className={s.label}>
                    Nominee Full Name
                    <input
                      className={s.input}
                      placeholder="e.g. Priya Kumar"
                      value={nomineeName}
                      onChange={(e) => setNomineeName(e.target.value)}
                      required
                    />
                  </label>
                  <label className={s.label}>
                    Relationship
                    <select className={s.input} value={nomineeRelation} onChange={(e) => setNomineeRelation(e.target.value)}>
                      <option value="Spouse">Spouse</option>
                      <option value="Parent">Parent</option>
                      <option value="Sibling">Sibling</option>
                      <option value="Child">Child</option>
                    </select>
                  </label>
                  {selectedPlan.requiresVehicleNo && (
                    <label className={s.label}>
                      Vehicle Registration No.
                      <input
                        className={s.input}
                        placeholder="e.g. TN 01 AB 1234"
                        value={vehicleNo}
                        onChange={(e) => setVehicleNo(e.target.value)}
                        required
                      />
                    </label>
                  )}
                  <div className={s.group} style={{ justifyContent: 'space-between', marginTop: '6px' }}>
                    <button type="button" className={s.btn} onClick={() => setInsStep(1)}>&larr; Back</button>
                    <button
                      type="button"
                      className={s.btnPrimary}
                      onClick={() => {
                        if (!nomineeName.trim()) return notify('Enter a nominee name.', true);
                        if (selectedPlan.requiresVehicleNo && !vehicleNo.trim()) return notify('Enter vehicle registration number.', true);
                        setInsStep(3);
                      }}
                    >
                      Review &amp; Pay &rarr;
                    </button>
                  </div>
                </div>
              )}

              {insStep === 3 && (
                <div>
                  <div className={s.copyRow}><span>Cover Limit</span><strong>{formatINR(selectedPlan.coverMinor)}</strong></div>
                  <div className={s.copyRow}><span>Nominee</span><strong>{nomineeName} ({nomineeRelation})</strong></div>
                  {selectedPlan.requiresVehicleNo && vehicleNo && (
                    <div className={s.copyRow}><span>Vehicle No.</span><strong>{vehicleNo.toUpperCase()}</strong></div>
                  )}
                  <div className={s.copyRow}><span>Base Premium</span><strong>{formatINR(base)}</strong></div>
                  <div className={s.copyRow}><span>GST (18%)</span><strong>{formatINR(gst)}</strong></div>
                  <div className={s.copyRow} style={{ background: '#f0f9ff', borderColor: '#bae6fd' }}>
                    <strong>Total Payable</strong>
                    <strong style={{ fontSize: '1.1rem', color: '#0369a1' }}>{formatINR(total)}</strong>
                  </div>
                  <p className={s.muted} style={{ fontSize: '0.76rem', margin: '10px 0 14px' }}>
                    Debited from Main Bank ({formatINR(snapshot.mainAccount.balanceMinor)} available). Indicative sandbox demo.
                  </p>
                  <div className={s.group} style={{ justifyContent: 'space-between' }}>
                    <button type="button" className={s.btn} onClick={() => setInsStep(2)}>&larr; Back</button>
                    <button
                      type="button"
                      className={s.btnPrimary}
                      onClick={async () => {
                        try {
                          const pol = await buyInsurance(selectedPlan.key, {
                            nomineeName,
                            nomineeRelation,
                            vehicleNo: selectedPlan.requiresVehicleNo ? vehicleNo : undefined,
                          });
                          setSelectedPlan(null);
                          setCertPolicy(pol);
                          notify(`Policy ${pol.policyNumber} issued!`);
                          await refresh();
                        } catch (err) {
                          notify((err as Error).message, true);
                        }
                      }}
                    >
                      Pay {formatINR(total)} &amp; Issue Policy
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Policy Certificate Modal */}
      {certPolicy && (
        <div className={s.modalOverlay} onClick={() => setCertPolicy(null)}>
          <div className={s.modalDialog} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span className={s.pillOk}>Active Policy</span>
              <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setCertPolicy(null)}>Close</button>
            </div>
            <div style={{ padding: '16px', borderRadius: '16px', background: 'linear-gradient(135deg, #0b1220 0%, #142847 100%)', color: '#fff', marginBottom: '14px' }}>
              <div style={{ fontSize: '0.72rem', opacity: 0.72, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Lords · Policy Certificate (Demo)</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, marginTop: '4px' }}>{certPolicy.name}</div>
              <div style={{ fontSize: '0.88rem', color: '#7ef7d6', marginTop: '4px' }}>{certPolicy.policyNumber || `LRD-POL-${certPolicy.id.slice(-6).toUpperCase()}`}</div>
            </div>
            <div className={s.copyRow}><span>Policy Holder</span><strong>{snapshot.user.name}</strong></div>
            <div className={s.copyRow}><span>Sum Insured</span><strong>{formatINR(certPolicy.coverMinor)}</strong></div>
            <div className={s.copyRow}><span>Nominee</span><strong>{certPolicy.nomineeName || '—'} ({certPolicy.nomineeRelation || '—'})</strong></div>
            {certPolicy.vehicleNo && <div className={s.copyRow}><span>Vehicle No.</span><strong>{certPolicy.vehicleNo}</strong></div>}
            <div className={s.copyRow}><span>Valid Period</span><strong>{certPolicy.validFrom ? new Date(certPolicy.validFrom).toLocaleDateString('en-IN') : fmtTime(certPolicy.purchasedAt)} – {certPolicy.validTill ? new Date(certPolicy.validTill).toLocaleDateString('en-IN') : '1 Year'}</strong></div>
            <div className={s.copyRow}><span>Total Paid (incl. GST)</span><strong>{formatINR(certPolicy.premiumMinor)}</strong></div>
            <div className={s.group} style={{ marginTop: '14px', justifyContent: 'space-between' }}>
              <button type="button" className={s.btn} onClick={() => window.print()}>Print / Save PDF</button>
              <button
                type="button"
                className={s.btnPrimary}
                onClick={() => {
                  const p = certPolicy;
                  setCertPolicy(null);
                  setClaimPolicy(p);
                  setClaimReason('');
                  setClaimAmt('');
                  setClaimNote('');
                }}
              >
                File a Claim
              </button>
            </div>
          </div>
        </div>
      )}

      {/* File Claim Modal */}
      {claimPolicy && (
        <div className={s.modalOverlay} onClick={() => setClaimPolicy(null)}>
          <div className={s.modalDialog} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '1.12rem' }}>File Claim · {claimPolicy.name}</h3>
              <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setClaimPolicy(null)}>Close</button>
            </div>
            <form
              className={s.form}
              onSubmit={async (e) => {
                e.preventDefault();
                const minor = toPaise(claimAmt);
                if (!minor) return notify('Enter a valid claim amount.', true);
                try {
                  await submitInsuranceClaim({
                    policyId: claimPolicy.id,
                    reason: claimReason,
                    amountMinor: minor,
                    note: claimNote,
                  });
                  setClaimPolicy(null);
                  notify('Claim submitted! Track it under Claim Tracker.');
                  await refresh();
                } catch (err) {
                  notify((err as Error).message, true);
                }
              }}
            >
              <label className={s.label}>
                Claim Reason
                <input className={s.input} placeholder="e.g. Unauthorized online charge" value={claimReason} onChange={(e) => setClaimReason(e.target.value)} required />
              </label>
              <label className={s.label}>
                Claim Amount (₹) — max {formatINR(claimPolicy.coverMinor)}
                <input className={s.input} type="number" min="1" step="1" placeholder="Enter amount" value={claimAmt} onChange={(e) => setClaimAmt(e.target.value)} required />
              </label>
              <label className={s.label}>
                Short Description (optional)
                <input className={s.input} placeholder="Incident date or reference" value={claimNote} onChange={(e) => setClaimNote(e.target.value)} />
              </label>
              <button type="submit" className={s.btnPrimary}>Submit Claim (Demo)</button>
            </form>
          </div>
        </div>
      )}

      {/* Loan 2-Step Customization + KFS Wizard Modal */}
      {selectedLoanProd && (() => {
        const amtMinor = Math.max(100000, Math.min(selectedLoanProd.maxAmountMinor, Math.round(loanReqAmt * 100)));
        const feeMinor = Math.round(amtMinor * (selectedLoanProd.feePct / 100));
        const netDisbursedMinor = Math.max(0, amtMinor - feeMinor);
        const emiMinor = calculateMonthlyEmi(amtMinor, selectedLoanProd.ratePct, loanReqTenure);
        const totalPayableMinor = emiMinor * loanReqTenure;
        const totalInterestMinor = Math.max(0, totalPayableMinor - amtMinor);
        const aprPct = Number((selectedLoanProd.ratePct + selectedLoanProd.feePct / Math.max(1, loanReqTenure / 12)).toFixed(2));
        return (
          <div className={s.modalOverlay} onClick={() => setSelectedLoanProd(null)}>
            <div className={s.modalDialog} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div>
                  <span className={s.pillInfo}>Step {loanStep} of 2</span>
                  <h3 style={{ margin: '6px 0 0', fontSize: '1.15rem' }}>{selectedLoanProd.name}</h3>
                </div>
                <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setSelectedLoanProd(null)}>Close</button>
              </div>

              {loanStep === 1 && (
                <div className={s.form}>
                  <label className={s.label}>
                    Amount (₹) — max {formatINR(selectedLoanProd.maxAmountMinor)}
                    <input className={s.input} type="number" min="1000" max={Math.round(selectedLoanProd.maxAmountMinor / 100)} step="1000" value={loanReqAmt} onChange={(e) => setLoanReqAmt(Math.max(1000, Number(e.target.value)))} />
                  </label>
                  <label className={s.label}>
                    Tenure (Months)
                    <input className={s.input} type="number" min="1" max="48" value={loanReqTenure} onChange={(e) => setLoanReqTenure(Math.max(1, Math.min(48, Number(e.target.value))))} />
                  </label>
                  <div className={s.copyRow}><span>Monthly EMI</span><strong>{formatINR(emiMinor)}</strong></div>
                  <div className={s.copyRow}><span>Processing Fee ({selectedLoanProd.feePct}%)</span><strong>{formatINR(feeMinor)}</strong></div>
                  <div className={s.copyRow}><span>Net Disbursed</span><strong style={{ color: '#00875f' }}>{formatINR(netDisbursedMinor)}</strong></div>
                  <div className={s.copyRow}><span>Total Interest</span><strong>{formatINR(totalInterestMinor)}</strong></div>
                  <button type="button" className={s.btnPrimary} style={{ width: '100%', marginTop: '6px' }} onClick={() => setLoanStep(2)}>
                    Review Key Fact Statement (KFS) &rarr;
                  </button>
                </div>
              )}

              {loanStep === 2 && (
                <div>
                  <div style={{ padding: '12px', borderRadius: '12px', background: '#f8fafc', border: '1px solid #e2e8f0', marginBottom: '12px' }}>
                    <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: '6px' }}>Key Fact Statement (Indicative)</div>
                    <div className={s.copyRow}><span>Principal</span><strong>{formatINR(amtMinor)}</strong></div>
                    <div className={s.copyRow}><span>Interest Rate / APR</span><strong>{selectedLoanProd.ratePct}% / {aprPct}%</strong></div>
                    <div className={s.copyRow}><span>Total Payable</span><strong>{formatINR(totalPayableMinor)}</strong></div>
                  </div>
                  <label className={s.label} style={{ marginBottom: '10px' }}>
                    Auto-Debit Repayment Day
                    <select className={s.input} value={loanRepayDay} onChange={(e) => setLoanRepayDay(Number(e.target.value))}>
                      <option value={5}>5th of every month</option>
                      <option value={10}>10th of every month</option>
                      <option value={15}>15th of every month</option>
                    </select>
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', marginBottom: '8px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={loanDisburse} onChange={(e) => setLoanDisburse(e.target.checked)} />
                    Disburse net amount ({formatINR(netDisbursedMinor)}) to Main Bank (Sandbox)
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', marginBottom: '14px', cursor: 'pointer' }}>
                    <input type="checkbox" checked={loanConsent} onChange={(e) => setLoanConsent(e.target.checked)} />
                    I accept the KFS, APR, and demo auto-debit mandate.
                  </label>
                  <div className={s.group} style={{ justifyContent: 'space-between' }}>
                    <button type="button" className={s.btn} onClick={() => setLoanStep(1)}>&larr; Back</button>
                    <button
                      type="button"
                      className={s.btnPrimary}
                      disabled={!loanConsent}
                      onClick={async () => {
                        try {
                          const loan = await applyLoanDemo({
                            productKey: selectedLoanProd.key,
                            amountMinor: amtMinor,
                            tenureMonths: loanReqTenure,
                            repaymentDay: loanRepayDay,
                            mandateAccepted: true,
                            disburseToMain: loanDisburse,
                          });
                          setSelectedLoanProd(null);
                          setScheduleLoan(loan);
                          notify(loanDisburse ? `${loan.loanNumber} disbursed ${formatINR(netDisbursedMinor)}!` : `${loan.loanNumber} approved (demo).`);
                          await refresh();
                        } catch (err) {
                          notify((err as Error).message, true);
                        }
                      }}
                    >
                      Confirm &amp; Activate
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* EMI Schedule Modal */}
      {scheduleLoan && (
        <div className={s.modalOverlay} onClick={() => setScheduleLoan(null)}>
          <div className={s.modalDialog} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <span className={s.pillInfo}>{scheduleLoan.loanNumber || 'EMI Schedule'}</span>
                <h3 style={{ margin: '6px 0 0', fontSize: '1.15rem' }}>{scheduleLoan.name}</h3>
              </div>
              <button type="button" className={`${s.btn} ${s.btnSm}`} onClick={() => setScheduleLoan(null)}>Close</button>
            </div>
            <div className={s.tableWrap} style={{ maxHeight: '360px', overflowY: 'auto' }}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th className={s.th}>#</th>
                    <th className={s.th}>Due Date</th>
                    <th className={s.th}>Principal</th>
                    <th className={s.th}>Interest</th>
                    <th className={s.th}>EMI</th>
                    <th className={s.th}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(snapshot.loans.find((l) => l.id === scheduleLoan.id)?.emiSchedule ?? scheduleLoan.emiSchedule ?? []).map((row) => (
                    <tr key={row.installmentNo}>
                      <td className={s.td}>{row.installmentNo}</td>
                      <td className={s.td}>{new Date(row.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                      <td className={s.td}>{formatINR(row.principalMinor)}</td>
                      <td className={s.td}>{formatINR(row.interestMinor)}</td>
                      <td className={s.td}><strong>{formatINR(row.amountMinor)}</strong></td>
                      <td className={s.td}>
                        <span className={row.status === 'paid' ? s.pillOk : s.pillInfo}>
                          {row.status === 'paid' ? 'Paid ✓' : 'Pending'}
                        </span>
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
