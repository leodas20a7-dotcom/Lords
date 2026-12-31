import { getSession, type AuthSession } from './auth';
import {
  appendAuditLog,
  computeAccountBalance,
  formatINR,
  makeId,
  postTransaction,
  reconcile,
} from './ledger';
import { localStorageAdapter } from './storage-adapter';
import type {
  ActiveRole,
  BankCard,
  BankSnapshot,
  BankState,
  CardChannels,
  InsurancePolicy,
  KycState,
  LoanApplication,
  PayoutRail,
} from './types';

export const LOAN_PRODUCTS: Array<{
  key: string;
  name: string;
  category: string;
  tagline: string;
  maxAmountMinor: number;
  ratePct: number;
  defaultTenureMonths: number;
}> = [
  { key: 'credit_line', name: 'Personal Credit Line', category: 'Flexible', tagline: 'Interest only on amount used', maxAmountMinor: 50000000, ratePct: 14.5, defaultTenureMonths: 12 },
  { key: 'pay_later', name: 'Pay Later via UPI', category: 'Instant', tagline: 'Zero-fee short-term limit', maxAmountMinor: 1500000, ratePct: 0, defaultTenureMonths: 1 },
  { key: 'personal', name: 'Personal Loan', category: 'Unsecured', tagline: 'Fast approval, 3–48 mo EMI', maxAmountMinor: 50000000, ratePct: 13.5, defaultTenureMonths: 24 },
  { key: 'medical', name: 'Medical Loan', category: 'Emergency', tagline: 'Quick cash for hospital bills', maxAmountMinor: 30000000, ratePct: 12.0, defaultTenureMonths: 18 },
  { key: 'education', name: 'Education Loan', category: 'Student', tagline: 'Courses, exams & upskilling', maxAmountMinor: 25000000, ratePct: 11.5, defaultTenureMonths: 24 },
  { key: 'vehicle', name: 'Vehicle Loan', category: 'Auto', tagline: 'Two-wheeler & used car EMIs', maxAmountMinor: 40000000, ratePct: 10.9, defaultTenureMonths: 36 },
];

export function calculateMonthlyEmi(principalMinor: number, annualRatePct: number, tenureMonths: number): number {
  if (tenureMonths <= 0 || principalMinor <= 0) return 0;
  if (annualRatePct <= 0) return Math.round(principalMinor / tenureMonths);
  const r = annualRatePct / 12 / 100;
  const pow = Math.pow(1 + r, tenureMonths);
  return Math.round((principalMinor * r * pow) / (pow - 1));
}

export const GOLD_RATE_PER_GRAM_MINOR = 785000; // ₹7,850.00 / gram (indicative 24K rate)

export const INSURANCE_PLANS: Array<{
  key: string;
  name: string;
  category: string;
  tagline: string;
  premiumMinor: number;
  coverMinor: number;
}> = [
  { key: 'fraud', name: 'Digital Fraud Cover', category: 'Cyber Safety', tagline: 'Scam & phishing protection', premiumMinor: 14900, coverMinor: 10000000 },
  { key: 'accident', name: 'Personal Accident', category: 'Daily Cover', tagline: '24/7 accidental protection', premiumMinor: 12900, coverMinor: 50000000 },
  { key: 'hospicash', name: 'Hospital Daily Cash', category: 'Health', tagline: 'Daily payout during stays', premiumMinor: 14900, coverMinor: 3000000 },
  { key: 'vector', name: 'Vector-Borne Cover', category: 'Seasonal', tagline: 'Dengue & malaria cover', premiumMinor: 12900, coverMinor: 2000000 },
  { key: 'super_topup', name: 'Super Top-Up Health', category: 'Health', tagline: 'Extra cover beyond base plan', premiumMinor: 71400, coverMinor: 100000000 },
  { key: 'vehicle', name: 'Vehicle Care', category: 'Motor', tagline: 'Bike & car damage cover', premiumMinor: 79900, coverMinor: 25000000 },
];

function randomDigits(len: number): string {
  let out = '';
  for (let i = 0; i < len; i += 1) out += Math.floor(Math.random() * 10);
  return out;
}

function generateCardNumber(prefix = '6521'): string {
  return (prefix + randomDigits(12)).match(/.{1,4}/g)!.join(' ');
}

function generateExpiry(): string {
  const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
  const year = String((new Date().getFullYear() + 3) % 100);
  return `${month}/${year}`;
}

function requireSession(): AuthSession {
  const session = getSession();
  if (!session) throw new Error('Please log in to continue.');
  return session;
}

/**
 * Creates a completely EMPTY bank state for a newly signed-up user.
 * ZERO dummy balances, ZERO dummy transactions, ZERO dummy payouts, ZERO dummy KYC.
 */
export function createEmptyState(session: AuthSession): BankState {
  const emptyKyc: KycState = {
    status: 'not_started',
    fullName: session.name,
    selfieCaptured: false,
    kybStatus: 'not_started',
  };

  const state: BankState = {
    schemaVersion: 4,
    activeRole: 'owner',
    kyc: emptyKyc,
    users: [
      {
        id: session.userId,
        name: session.name,
        upiId: session.upiId,
        role: 'owner',
        kycStatus: 'pending',
        isCurrent: true,
      },
    ],
    accounts: [
      {
        id: 'acc_main_inr',
        userId: session.userId,
        currency: 'INR',
        type: 'main',
        label: 'Main Bank Account',
        ifsc: 'MERI0000104',
        accountNo: `5010${randomDigits(8)}`,
        upiId: session.upiId,
      },
      // Dedicated isolated Prepaid Card wallets (all start at ₹0.00)
      { id: 'acc_card_prepaid', userId: session.userId, currency: 'INR', type: 'prepaid', label: 'Safe Prepaid Wallet' },
      { id: 'acc_card_virtual', userId: session.userId, currency: 'INR', type: 'prepaid', label: 'Subscription Virtual Wallet' },
      { id: 'acc_card_disposable', userId: session.userId, currency: 'INR', type: 'prepaid', label: 'One-Time Disposable Wallet' },

      // Empty FD / Savings Goal accounts
      { id: 'acc_fd_emergency', userId: session.userId, currency: 'INR', type: 'fd', label: 'Emergency FD (7.50% p.a.)' },
      { id: 'acc_fd_savings', userId: session.userId, currency: 'INR', type: 'fd', label: 'General Savings FD (6.80% p.a.)' },
      { id: 'acc_gold_vault', userId: session.userId, currency: 'INR', type: 'fd', label: '24K Digital Gold Vault' },

      // System clearing/pool accounts so double-entry ALWAYS balances to 0
      { id: 'sys_treasury_inr', userId: 'system', currency: 'INR', type: 'system', label: 'External Deposit Clearing' },
      { id: 'sys_upi_inr', userId: 'system', currency: 'INR', type: 'system', label: 'UPI External Settlement' },
      { id: 'sys_merchant_inr', userId: 'system', currency: 'INR', type: 'system', label: 'Payment Gateway Settlement' },
      { id: 'sys_biller_inr', userId: 'system', currency: 'INR', type: 'system', label: 'BBPS Biller Pool' },
      { id: 'sys_vendor_inr', userId: 'system', currency: 'INR', type: 'system', label: 'Vendor Payout Clearing' },
      { id: 'sys_insurance_inr', userId: 'system', currency: 'INR', type: 'system', label: 'Insurance Partner Pool' },
    ],
    cards: [
      {
        id: 'crd_prepaid',
        accountId: 'acc_card_prepaid',
        currency: 'INR',
        cardType: 'prepaid',
        label: 'Safe Prepaid Card',
        brand: 'RuPay',
        number: generateCardNumber('6521'),
        expiry: generateExpiry(),
        cvv: randomDigits(3),
        frozen: false,
        perTxnLimitMinor: 150000,
        monthlyLimitMinor: 500000,
        spentThisMonthMinor: 0,
        channels: { online: true, international: false, contactless: true },
        rotationCount: 0,
      },
      {
        id: 'crd_virtual',
        accountId: 'acc_card_virtual',
        currency: 'INR',
        cardType: 'virtual',
        label: 'Subscription Card',
        brand: 'MC',
        number: generateCardNumber('5412'),
        expiry: generateExpiry(),
        cvv: randomDigits(3),
        frozen: false,
        perTxnLimitMinor: 100000,
        monthlyLimitMinor: 300000,
        spentThisMonthMinor: 0,
        channels: { online: true, international: false, contactless: false },
        rotationCount: 0,
      },
      {
        id: 'crd_disposable',
        accountId: 'acc_card_disposable',
        currency: 'INR',
        cardType: 'disposable',
        label: 'One-Time Disposable',
        brand: 'VISA',
        number: generateCardNumber('4916'),
        expiry: generateExpiry(),
        cvv: randomDigits(3),
        frozen: false,
        perTxnLimitMinor: 200000,
        monthlyLimitMinor: 500000,
        spentThisMonthMinor: 0,
        channels: { online: true, international: false, contactless: false },
        rotationCount: 1,
      },
    ],
    savings_goals: [
      { id: 'fd_emergency', accountId: 'acc_fd_emergency', name: 'Emergency FD', targetMinor: 10000000, aerBps: 750 },
      { id: 'fd_savings', accountId: 'acc_fd_savings', name: 'General Savings FD', targetMinor: 5000000, aerBps: 680 },
    ],
    payout_requests: [],
    ledger_transactions: [],
    ledger_entries: [],
    audit_logs: [],
  };

  appendAuditLog(state, session.userId, 'ACCOUNT_CREATED', {
    email: session.email,
    upiId: session.upiId,
  });

  return state;
}

async function loadOrInit(): Promise<{ session: AuthSession; state: BankState }> {
  const session = requireSession();
  let state = await localStorageAdapter.load(session.userId);
  if (!state || state.schemaVersion !== 4) {
    state = createEmptyState(session);
    await localStorageAdapter.save(session.userId, state);
  } else {
    // Safe non-breaking migration for existing saved accounts
    let dirty = false;
    if (!state.accounts.some((a) => a.id === 'acc_gold_vault')) {
      state.accounts.push({ id: 'acc_gold_vault', userId: session.userId, currency: 'INR', type: 'fd', label: '24K Digital Gold Vault' });
      dirty = true;
    }
    if (!state.accounts.some((a) => a.id === 'sys_insurance_inr')) {
      state.accounts.push({ id: 'sys_insurance_inr', userId: 'system', currency: 'INR', type: 'system', label: 'Insurance Partner Pool' });
      dirty = true;
    }
    if (!state.policies) {
      state.policies = [];
      dirty = true;
    }
    if (typeof state.goldGrams !== 'number') {
      state.goldGrams = 0;
      dirty = true;
    }
    if (!state.loans) {
      state.loans = [];
      dirty = true;
    }
    if (dirty) {
      await localStorageAdapter.save(session.userId, state);
    }
  }
  return { session, state };
}

export async function getSnapshot(): Promise<BankSnapshot> {
  const { state } = await loadOrInit();
  const user = state.users.find((u) => u.isCurrent)!;
  const contacts = state.users.filter((u) => !u.isCurrent);
  const mainAcc = state.accounts.find((a) => a.id === 'acc_main_inr')!;
  const mainAccount = { ...mainAcc, balanceMinor: computeAccountBalance(state, mainAcc.id) };

  const cards = state.cards.map((c) => ({
    ...c,
    balanceMinor: computeAccountBalance(state, c.accountId),
  }));

  const goals = state.savings_goals.map((g) => ({
    ...g,
    balanceMinor: computeAccountBalance(state, g.accountId),
  }));

  const totalPrepaidMinor = cards.reduce((acc, c) => acc + c.balanceMinor, 0);
  const totalFdMinor = goals.reduce((acc, g) => acc + g.balanceMinor, 0);
  const goldBalanceMinor = computeAccountBalance(state, 'acc_gold_vault');
  const goldGrams = state.goldGrams ?? 0;
  const policies = state.policies ?? [];
  const loans = state.loans ?? [];

  const transactions = state.ledger_transactions.map((tx) => ({
    ...tx,
    entries: state.ledger_entries.filter((e) => e.transactionId === tx.id),
  }));

  const accountMap = Object.fromEntries(state.accounts.map((a) => [a.id, a]));

  return {
    activeRole: state.activeRole,
    kyc: state.kyc,
    user,
    contacts,
    mainAccount,
    totalPrepaidMinor,
    totalFdMinor,
    goldBalanceMinor,
    goldGrams,
    goldRatePerGramMinor: GOLD_RATE_PER_GRAM_MINOR,
    policies,
    loans,
    cards,
    goals,
    payoutRequests: state.payout_requests,
    transactions,
    auditLogs: state.audit_logs,
    accountMap,
    reconciliation: reconcile(state),
  };
}

/** Add funds to your own Main Bank Account (starts at ₹0.00) */
export async function depositFunds(amountMinor: number, note = 'Bank Deposit'): Promise<void> {
  const { session, state } = await loadOrInit();
  if (!Number.isInteger(amountMinor) || amountMinor <= 0) {
    throw new Error('Enter a valid deposit amount.');
  }
  const res = postTransaction(state, {
    idempotencyKey: makeId('idem'),
    type: 'deposit',
    description: note,
    entries: [
      { accountId: 'sys_treasury_inr', currency: 'INR', direction: 'debit', amountMinor },
      { accountId: 'acc_main_inr', currency: 'INR', direction: 'credit', amountMinor },
    ],
  });
  if (!res.duplicate) {
    appendAuditLog(state, session.userId, 'FUNDS_DEPOSITED', { amountMinor, note });
    await localStorageAdapter.save(session.userId, state);
  }
}

export async function setActiveRole(role: ActiveRole): Promise<void> {
  const { session, state } = await loadOrInit();
  const prev = state.activeRole;
  state.activeRole = role;
  appendAuditLog(state, session.userId, 'ROLE_SWITCHED', { from: prev, to: role });
  await localStorageAdapter.save(session.userId, state);
}

export async function submitKyc(input: {
  fullName: string;
  mobile?: string;
  dob?: string;
  gender?: string;
  occupation?: string;
  incomeRange?: string;
  pan: string;
  aadhaar: string;
  selfieCaptured: boolean;
}): Promise<KycState> {
  const name = input.fullName.trim();
  const pan = input.pan.trim().toUpperCase();
  const aadhaarDigits = input.aadhaar.replace(/\D/g, '');
  const mobileDigits = (input.mobile || '').replace(/\D/g, '');

  if (name.length < 2) throw new Error('Enter your full legal name.');
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) throw new Error('PAN must match format ABCDE1234F.');
  if (aadhaarDigits.length !== 12) throw new Error('Aadhaar must be 12 digits.');
  if (!input.selfieCaptured) throw new Error('Complete the selfie check before submitting.');

  const { session, state } = await loadOrInit();
  const panMasked = `${pan.slice(0, 5)}****${pan.slice(-1)}`;
  const aadhaarLast4 = aadhaarDigits.slice(-4);
  const mobileLast4 = mobileDigits.length >= 4 ? mobileDigits.slice(-4) : undefined;

  state.kyc = {
    ...state.kyc,
    status: 'verified', // Sandbox instant verification upon completing all 6 steps
    fullName: name,
    mobileLast4,
    dob: input.dob || undefined,
    gender: input.gender || undefined,
    occupation: input.occupation || undefined,
    incomeRange: input.incomeRange || undefined,
    panMasked,
    aadhaarLast4,
    selfieCaptured: true,
    submittedAt: new Date().toISOString(),
    decidedAt: new Date().toISOString(),
  };
  state.users[0].name = name;
  state.users[0].kycStatus = 'verified';

  appendAuditLog(state, session.userId, 'KYC_COMPLETED', {
    panMasked,
    aadhaarLast4,
    mobileLast4,
    occupation: input.occupation,
  });
  await localStorageAdapter.save(session.userId, state);
  return { ...state.kyc };
}

export async function decideKyc(decision: 'verified' | 'rejected'): Promise<KycState> {
  const { session, state } = await loadOrInit();
  if (state.activeRole === 'maker') {
    throw new Error('Permission denied: Switch role to Checker or Owner to verify KYC.');
  }
  state.kyc = {
    ...state.kyc,
    status: decision,
    decidedAt: new Date().toISOString(),
  };
  state.users[0].kycStatus = decision === 'verified' ? 'verified' : 'pending';
  appendAuditLog(state, session.userId, decision === 'verified' ? 'KYC_VERIFIED' : 'KYC_REJECTED', {
    panMasked: state.kyc.panMasked,
  });
  await localStorageAdapter.save(session.userId, state);
  return { ...state.kyc };
}

export async function submitKyb(input: { businessName: string; gstin: string }): Promise<KycState> {
  const businessName = input.businessName.trim();
  const gstin = input.gstin.trim().toUpperCase();
  if (businessName.length < 2) throw new Error('Enter your registered business name.');
  if (!/^[0-9A-Z]{15}$/.test(gstin)) throw new Error('GSTIN must be 15 alphanumeric characters.');

  const { session, state } = await loadOrInit();
  state.kyc = { ...state.kyc, businessName, gstin, kybStatus: 'verified' };
  appendAuditLog(state, session.userId, 'KYB_VERIFIED', { businessName, gstin });
  await localStorageAdapter.save(session.userId, state);
  return { ...state.kyc };
}

export async function loadCard(cardId: string, amountMinor: number): Promise<void> {
  const { session, state } = await loadOrInit();
  const card = state.cards.find((c) => c.id === cardId);
  if (!card) throw new Error('Card not found.');

  if (state.kyc.status !== 'verified') {
    const totalPrepaid = state.cards.reduce((sum, c) => sum + computeAccountBalance(state, c.accountId), 0);
    if (totalPrepaid + amountMinor > 1000000) {
      throw new Error('Mini-KYC Limit: Verify full KYC in /onboarding to hold more than ₹10,000 across prepaid cards.');
    }
  }

  const available = computeAccountBalance(state, 'acc_main_inr');
  if (available < amountMinor) {
    throw new Error(`Insufficient Main Bank balance (${formatINR(available)}). Add funds first.`);
  }

  const res = postTransaction(state, {
    idempotencyKey: makeId('idem'),
    type: 'card_load',
    description: `Loaded ${card.label}`,
    entries: [
      { accountId: 'acc_main_inr', currency: 'INR', direction: 'debit', amountMinor },
      { accountId: card.accountId, currency: 'INR', direction: 'credit', amountMinor },
    ],
    metadata: { cardId },
  });
  if (!res.duplicate) {
    appendAuditLog(state, session.userId, 'PREPAID_CARD_LOADED', { cardId, amountMinor });
    await localStorageAdapter.save(session.userId, state);
  }
}

export async function unloadCard(cardId: string, amountMinor: number): Promise<void> {
  const { session, state } = await loadOrInit();
  const card = state.cards.find((c) => c.id === cardId);
  if (!card) throw new Error('Card not found.');
  const available = computeAccountBalance(state, card.accountId);
  if (available < amountMinor) throw new Error(`Only ${formatINR(available)} available on ${card.label}.`);

  const res = postTransaction(state, {
    idempotencyKey: makeId('idem'),
    type: 'card_unload',
    description: `Unloaded from ${card.label} to Main Bank`,
    entries: [
      { accountId: card.accountId, currency: 'INR', direction: 'debit', amountMinor },
      { accountId: 'acc_main_inr', currency: 'INR', direction: 'credit', amountMinor },
    ],
    metadata: { cardId },
  });
  if (!res.duplicate) {
    appendAuditLog(state, session.userId, 'PREPAID_CARD_UNLOADED', { cardId, amountMinor });
    await localStorageAdapter.save(session.userId, state);
  }
}

export async function checkoutWithCard(
  cardId: string,
  merchant: string,
  amountMinor: number
): Promise<{ rotated: boolean; card: BankCard }> {
  const { session, state } = await loadOrInit();
  const card = state.cards.find((c) => c.id === cardId);
  if (!card) throw new Error('Card not found.');
  if (card.frozen) throw new Error(`DECLINED: "${card.label}" is frozen.`);
  if (!card.channels.online) throw new Error(`DECLINED: Online payments are OFF on "${card.label}".`);
  if (amountMinor > card.perTxnLimitMinor) {
    throw new Error(`DECLINED: Exceeds per-transaction limit (${formatINR(card.perTxnLimitMinor)}). Main Bank untouched!`);
  }
  if (card.spentThisMonthMinor + amountMinor > card.monthlyLimitMinor) {
    throw new Error(`DECLINED: Exceeds monthly card limit (${formatINR(card.monthlyLimitMinor)}). Main Bank untouched!`);
  }
  const walletBalance = computeAccountBalance(state, card.accountId);
  if (walletBalance < amountMinor) {
    throw new Error(`DECLINED: Insufficient prepaid balance (${formatINR(walletBalance)} loaded). Main Bank untouched!`);
  }

  const oldLast4 = card.number.slice(-4);
  const res = postTransaction(state, {
    idempotencyKey: makeId('idem'),
    type: 'card_checkout',
    description: `${merchant} (${card.label} ••${oldLast4})`,
    entries: [
      { accountId: card.accountId, currency: 'INR', direction: 'debit', amountMinor },
      { accountId: 'sys_merchant_inr', currency: 'INR', direction: 'credit', amountMinor },
    ],
    metadata: { cardId, merchant, chargedLast4: oldLast4 },
  });

  let rotated = false;
  if (!res.duplicate) {
    card.spentThisMonthMinor += amountMinor;
    appendAuditLog(state, session.userId, 'GATEWAY_CHECKOUT_APPROVED', { cardId, merchant, amountMinor, chargedLast4: oldLast4 });
    if (card.cardType === 'disposable') {
      card.number = generateCardNumber('4916');
      card.expiry = generateExpiry();
      card.cvv = randomDigits(3);
      card.rotationCount += 1;
      rotated = true;
      appendAuditLog(state, 'system', 'DISPOSABLE_CARD_ROTATED', { cardId, oldLast4, newLast4: card.number.slice(-4) });
    }
    await localStorageAdapter.save(session.userId, state);
  }
  return { rotated, card: { ...card } };
}

export async function toggleCardFreeze(cardId: string): Promise<BankCard> {
  const { session, state } = await loadOrInit();
  const card = state.cards.find((c) => c.id === cardId)!;
  card.frozen = !card.frozen;
  appendAuditLog(state, session.userId, card.frozen ? 'CARD_FROZEN' : 'CARD_UNFROZEN', { cardId });
  await localStorageAdapter.save(session.userId, state);
  return { ...card };
}

export async function toggleCardChannel(cardId: string, channel: keyof CardChannels): Promise<void> {
  const { session, state } = await loadOrInit();
  const card = state.cards.find((c) => c.id === cardId)!;
  card.channels[channel] = !card.channels[channel];
  appendAuditLog(state, session.userId, 'CARD_CHANNEL_UPDATED', { cardId, channel, enabled: card.channels[channel] });
  await localStorageAdapter.save(session.userId, state);
}

export async function updateCardLimits(cardId: string, perTxnLimitMinor: number, monthlyLimitMinor: number): Promise<void> {
  const { session, state } = await loadOrInit();
  const card = state.cards.find((c) => c.id === cardId)!;
  card.perTxnLimitMinor = Math.max(10000, Math.round(perTxnLimitMinor));
  card.monthlyLimitMinor = Math.max(card.perTxnLimitMinor, Math.round(monthlyLimitMinor));
  appendAuditLog(state, session.userId, 'CARD_LIMITS_UPDATED', { cardId, perTxnLimitMinor: card.perTxnLimitMinor });
  await localStorageAdapter.save(session.userId, state);
}

export async function sendUpi(upiId: string, amountMinor: number, note?: string): Promise<void> {
  const cleanUpi = upiId.trim();
  if (!cleanUpi.includes('@')) throw new Error('Enter a valid UPI ID (e.g. name@bank).');
  const { session, state } = await loadOrInit();
  const available = computeAccountBalance(state, 'acc_main_inr');
  if (available < amountMinor) throw new Error(`Insufficient balance (${formatINR(available)}). Add funds first.`);

  postTransaction(state, {
    idempotencyKey: makeId('idem'),
    type: 'upi_transfer',
    description: note ? `UPI to ${cleanUpi} · ${note}` : `UPI to ${cleanUpi}`,
    entries: [
      { accountId: 'acc_main_inr', currency: 'INR', direction: 'debit', amountMinor },
      { accountId: 'sys_upi_inr', currency: 'INR', direction: 'credit', amountMinor },
    ],
    metadata: { upiId: cleanUpi, note },
  });
  appendAuditLog(state, session.userId, 'UPI_SENT', { upiId: cleanUpi, amountMinor });
  await localStorageAdapter.save(session.userId, state);
}

export async function payBill(biller: string, amountMinor: number): Promise<void> {
  const { session, state } = await loadOrInit();
  const available = computeAccountBalance(state, 'acc_main_inr');
  if (available < amountMinor) throw new Error(`Insufficient balance (${formatINR(available)}). Add funds first.`);

  postTransaction(state, {
    idempotencyKey: makeId('idem'),
    type: 'bbps_bill',
    description: `BBPS Bill · ${biller}`,
    entries: [
      { accountId: 'acc_main_inr', currency: 'INR', direction: 'debit', amountMinor },
      { accountId: 'sys_biller_inr', currency: 'INR', direction: 'credit', amountMinor },
    ],
    metadata: { biller },
  });
  appendAuditLog(state, session.userId, 'BBPS_BILL_PAID', { biller, amountMinor });
  await localStorageAdapter.save(session.userId, state);
}

export async function createPayoutRequest(input: {
  vendorName: string;
  vendorAccount: string;
  ifsc: string;
  rail: PayoutRail;
  amountMinor: number;
  note: string;
}): Promise<void> {
  const { session, state } = await loadOrInit();
  if (state.activeRole === 'checker') {
    throw new Error('Segregation of duties: Checker cannot create payouts. Switch role to Maker or Owner.');
  }
  state.payout_requests.unshift({
    id: makeId('pay'),
    ...input,
    status: 'pending_approval',
    makerId: `${state.activeRole}:${session.email}`,
    createdAt: new Date().toISOString(),
  });
  appendAuditLog(state, session.userId, 'PAYOUT_REQUEST_CREATED', { vendorName: input.vendorName, rail: input.rail, amountMinor: input.amountMinor });
  await localStorageAdapter.save(session.userId, state);
}

export async function approvePayout(payoutId: string): Promise<void> {
  const { session, state } = await loadOrInit();
  if (state.activeRole === 'maker') {
    throw new Error('Segregation of duties: Maker cannot approve payouts. Switch role to Checker or Owner.');
  }
  const req = state.payout_requests.find((p) => p.id === payoutId);
  if (!req || req.status !== 'pending_approval') throw new Error('Payout request is not pending.');
  const available = computeAccountBalance(state, 'acc_main_inr');
  if (available < req.amountMinor) throw new Error(`Insufficient balance (${formatINR(available)}) to approve payout.`);

  const res = postTransaction(state, {
    idempotencyKey: `payout_${req.id}`,
    type: 'vendor_payout',
    description: `${req.rail} Payout · ${req.vendorName}`,
    entries: [
      { accountId: 'acc_main_inr', currency: 'INR', direction: 'debit', amountMinor: req.amountMinor },
      { accountId: 'sys_vendor_inr', currency: 'INR', direction: 'credit', amountMinor: req.amountMinor },
    ],
    metadata: { payoutId: req.id, rail: req.rail, vendorAccount: req.vendorAccount, ifsc: req.ifsc },
  });

  req.status = 'approved';
  req.checkerId = `${state.activeRole}:${session.email}`;
  req.transactionId = res.transaction.id;
  req.decidedAt = new Date().toISOString();

  appendAuditLog(state, session.userId, 'PAYOUT_APPROVED', { payoutId: req.id, amountMinor: req.amountMinor, rail: req.rail });
  await localStorageAdapter.save(session.userId, state);
}

export async function rejectPayout(payoutId: string): Promise<void> {
  const { session, state } = await loadOrInit();
  if (state.activeRole === 'maker') {
    throw new Error('Segregation of duties: Maker cannot reject payouts. Switch role to Checker or Owner.');
  }
  const req = state.payout_requests.find((p) => p.id === payoutId);
  if (!req || req.status !== 'pending_approval') throw new Error('Payout request is not pending.');
  req.status = 'rejected';
  req.checkerId = `${state.activeRole}:${session.email}`;
  req.decidedAt = new Date().toISOString();
  appendAuditLog(state, session.userId, 'PAYOUT_REJECTED', { payoutId: req.id });
  await localStorageAdapter.save(session.userId, state);
}

export async function fundGoal(goalId: string, amountMinor: number, direction: 'deposit' | 'withdraw'): Promise<void> {
  const { session, state } = await loadOrInit();
  const goal = state.savings_goals.find((g) => g.id === goalId)!;
  const fromAcc = direction === 'deposit' ? 'acc_main_inr' : goal.accountId;
  const toAcc = direction === 'deposit' ? goal.accountId : 'acc_main_inr';
  const available = computeAccountBalance(state, fromAcc);
  if (available < amountMinor) throw new Error(`Insufficient balance (${formatINR(available)}). Add funds first.`);

  postTransaction(state, {
    idempotencyKey: makeId('idem'),
    type: direction === 'deposit' ? 'fd_deposit' : 'fd_withdraw',
    description: direction === 'deposit' ? `Added to ${goal.name}` : `Withdrew from ${goal.name}`,
    entries: [
      { accountId: fromAcc, currency: 'INR', direction: 'debit', amountMinor },
      { accountId: toAcc, currency: 'INR', direction: 'credit', amountMinor },
    ],
  });
  appendAuditLog(state, session.userId, direction === 'deposit' ? 'FD_DEPOSIT' : 'FD_WITHDRAW', { goalId, amountMinor });
  await localStorageAdapter.save(session.userId, state);
}

export async function buyInsurance(planKey: string): Promise<InsurancePolicy> {
  const { session, state } = await loadOrInit();
  const plan = INSURANCE_PLANS.find((p) => p.key === planKey);
  if (!plan) throw new Error('Insurance plan not found.');
  const available = computeAccountBalance(state, 'acc_main_inr');
  if (available < plan.premiumMinor) {
    throw new Error(`Insufficient balance (${formatINR(available)}). Add funds first.`);
  }
  postTransaction(state, {
    idempotencyKey: makeId('idem'),
    type: 'insurance_purchase',
    description: `Insurance · ${plan.name}`,
    entries: [
      { accountId: 'acc_main_inr', currency: 'INR', direction: 'debit', amountMinor: plan.premiumMinor },
      { accountId: 'sys_insurance_inr', currency: 'INR', direction: 'credit', amountMinor: plan.premiumMinor },
    ],
  });
  const policy: InsurancePolicy = {
    id: makeId('pol'),
    planKey: plan.key,
    name: plan.name,
    category: plan.category,
    premiumMinor: plan.premiumMinor,
    coverMinor: plan.coverMinor,
    purchasedAt: new Date().toISOString(),
    status: 'active',
  };
  state.policies = [policy, ...(state.policies ?? [])];
  appendAuditLog(state, session.userId, 'INSURANCE_PURCHASED', { planKey, premiumMinor: plan.premiumMinor });
  await localStorageAdapter.save(session.userId, state);
  return policy;
}

export async function buyDigitalGold(amountMinor: number): Promise<void> {
  const { session, state } = await loadOrInit();
  if (!Number.isInteger(amountMinor) || amountMinor < 1000) {
    throw new Error('Minimum Digital Gold purchase is ₹10.');
  }
  const available = computeAccountBalance(state, 'acc_main_inr');
  if (available < amountMinor) {
    throw new Error(`Insufficient balance (${formatINR(available)}). Add funds first.`);
  }
  postTransaction(state, {
    idempotencyKey: makeId('idem'),
    type: 'gold_buy',
    description: 'Bought 24K Digital Gold',
    entries: [
      { accountId: 'acc_main_inr', currency: 'INR', direction: 'debit', amountMinor },
      { accountId: 'acc_gold_vault', currency: 'INR', direction: 'credit', amountMinor },
    ],
  });
  const grams = amountMinor / GOLD_RATE_PER_GRAM_MINOR;
  state.goldGrams = Number(((state.goldGrams ?? 0) + grams).toFixed(4));
  appendAuditLog(state, session.userId, 'GOLD_BOUGHT', { amountMinor, grams });
  await localStorageAdapter.save(session.userId, state);
}

export async function sellDigitalGold(amountMinor: number): Promise<void> {
  const { session, state } = await loadOrInit();
  if (!Number.isInteger(amountMinor) || amountMinor <= 0) {
    throw new Error('Enter a valid amount to sell.');
  }
  const goldBal = computeAccountBalance(state, 'acc_gold_vault');
  if (goldBal < amountMinor) {
    throw new Error(`Insufficient Gold Vault balance (${formatINR(goldBal)}).`);
  }
  postTransaction(state, {
    idempotencyKey: makeId('idem'),
    type: 'gold_sell',
    description: 'Sold 24K Digital Gold',
    entries: [
      { accountId: 'acc_gold_vault', currency: 'INR', direction: 'debit', amountMinor },
      { accountId: 'acc_main_inr', currency: 'INR', direction: 'credit', amountMinor },
    ],
  });
  const grams = amountMinor / GOLD_RATE_PER_GRAM_MINOR;
  state.goldGrams = Math.max(0, Number(((state.goldGrams ?? 0) - grams).toFixed(4)));
  appendAuditLog(state, session.userId, 'GOLD_SOLD', { amountMinor, grams });
  await localStorageAdapter.save(session.userId, state);
}

export async function applyLoanDemo(input: {
  productKey: string;
  amountMinor: number;
  tenureMonths: number;
}): Promise<LoanApplication> {
  const { session, state } = await loadOrInit();
  const product = LOAN_PRODUCTS.find((p) => p.key === input.productKey);
  if (!product) throw new Error('Loan product not found.');
  if (input.amountMinor <= 0 || input.amountMinor > product.maxAmountMinor) {
    throw new Error(`Enter an amount up to ${formatINR(product.maxAmountMinor)}.`);
  }
  const emi = calculateMonthlyEmi(input.amountMinor, product.ratePct, input.tenureMonths);
  const app: LoanApplication = {
    id: makeId('loan'),
    productKey: product.key,
    name: product.name,
    amountMinor: input.amountMinor,
    tenureMonths: input.tenureMonths,
    ratePct: product.ratePct,
    monthlyEmiMinor: emi,
    status: 'approved_demo',
    createdAt: new Date().toISOString(),
  };
  state.loans = [app, ...(state.loans ?? [])];
  appendAuditLog(state, session.userId, 'LOAN_APPLIED_DEMO', {
    productKey: product.key,
    amountMinor: input.amountMinor,
    tenureMonths: input.tenureMonths,
  });
  await localStorageAdapter.save(session.userId, state);
  return app;
}

export async function resetDatabase(): Promise<BankSnapshot> {
  const session = requireSession();
  await localStorageAdapter.clear(session.userId);
  await localStorageAdapter.save(session.userId, createEmptyState(session));
  return getSnapshot();
}

export const exportDatabaseJSON = () => {
  const session = requireSession();
  return localStorageAdapter.exportJSON(session.userId);
};

export { formatINR };
