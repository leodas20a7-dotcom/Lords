import type {
  BankState,
  CurrencyCode,
  EntryDirection,
  LedgerEntry,
  LedgerTransaction,
  ReconciliationReport,
} from './types';

export function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

/** Formats integer paise into Indian Rupee format (e.g. 15000000 -> ₹1,50,000.00). */
export function formatINR(amountMinor: number): string {
  const isNegative = amountMinor < 0;
  const abs = Math.abs(Math.round(amountMinor)) / 100;
  const formatted = abs.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${isNegative ? '-' : ''}₹${formatted}`;
}

export function computeAccountBalance(state: BankState, accountId: string): number {
  let total = 0;
  for (const entry of state.ledger_entries) {
    if (entry.accountId !== accountId) continue;
    total += entry.direction === 'credit' ? entry.amountMinor : -entry.amountMinor;
  }
  return total;
}

export interface DraftEntry {
  accountId: string;
  currency: CurrencyCode;
  direction: EntryDirection;
  amountMinor: number;
}

export interface PostTransactionInput {
  idempotencyKey: string;
  type: string;
  description: string;
  entries: DraftEntry[];
  metadata?: Record<string, unknown>;
}

export interface PostTransactionResult {
  transaction: LedgerTransaction;
  entries: LedgerEntry[];
  duplicate: boolean;
}

export function postTransaction(state: BankState, input: PostTransactionInput): PostTransactionResult {
  const { idempotencyKey, type, description, entries, metadata = {} } = input;
  if (!idempotencyKey) throw new Error('Missing idempotencyKey.');

  const existing = state.ledger_transactions.find((t) => t.idempotencyKey === idempotencyKey);
  if (existing) {
    return {
      transaction: existing,
      duplicate: true,
      entries: state.ledger_entries.filter((e) => e.transactionId === existing.id),
    };
  }

  if (entries.length < 2) {
    throw new Error('Double-entry transaction requires at least 2 entries.');
  }

  let net = 0;
  for (const e of entries) {
    if (!Number.isInteger(e.amountMinor) || e.amountMinor <= 0) {
      throw new Error(`Invalid paise amount: ${e.amountMinor}`);
    }
    net += e.direction === 'credit' ? e.amountMinor : -e.amountMinor;
  }

  if (net !== 0) {
    throw new Error(`Unbalanced INR ledger transaction: net=${net}`);
  }

  const now = new Date().toISOString();
  const tx: LedgerTransaction = {
    id: makeId('txn'),
    idempotencyKey,
    type,
    description,
    status: 'posted',
    metadata,
    createdAt: now,
  };

  const createdEntries: LedgerEntry[] = entries.map((e) => ({
    id: makeId('ent'),
    transactionId: tx.id,
    accountId: e.accountId,
    currency: e.currency,
    direction: e.direction,
    amountMinor: e.amountMinor,
    createdAt: now,
  }));

  state.ledger_transactions.unshift(tx);
  state.ledger_entries.unshift(...createdEntries);
  return { transaction: tx, entries: createdEntries, duplicate: false };
}

export function reconcile(state: BankState): ReconciliationReport {
  const byCurrency: ReconciliationReport['byCurrency'] = {
    INR: { credits: 0, debits: 0, net: 0, entryCount: 0 },
  };
  for (const entry of state.ledger_entries) {
    const bucket = byCurrency[entry.currency];
    bucket.entryCount += 1;
    if (entry.direction === 'credit') {
      bucket.credits += entry.amountMinor;
      bucket.net += entry.amountMinor;
    } else {
      bucket.debits += entry.amountMinor;
      bucket.net -= entry.amountMinor;
    }
  }
  return {
    balanced: byCurrency.INR.net === 0,
    totalTransactions: state.ledger_transactions.length,
    totalEntries: state.ledger_entries.length,
    byCurrency,
  };
}

export function appendAuditLog(
  state: BankState,
  actorId: string,
  action: string,
  details: Record<string, unknown> = {}
): void {
  state.audit_logs.unshift({
    id: makeId('aud'),
    actorId,
    action,
    details,
    createdAt: new Date().toISOString(),
  });
}
