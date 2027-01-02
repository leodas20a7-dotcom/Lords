export type CurrencyCode = 'INR';

export type AccountType = 'main' | 'prepaid' | 'fd' | 'system';

export type EntryDirection = 'debit' | 'credit';

export type CardType = 'prepaid' | 'virtual' | 'disposable';

export type PayoutRail = 'IMPS' | 'NEFT' | 'RTGS';

export type PayoutStatus = 'pending_approval' | 'approved' | 'rejected';

export type ActiveRole = 'owner' | 'maker' | 'checker';

export type KycFlowStatus = 'not_started' | 'pending' | 'verified' | 'rejected';

export interface KycState {
  status: KycFlowStatus;
  fullName: string;
  mobileLast4?: string;
  dob?: string;
  gender?: string;
  occupation?: string;
  incomeRange?: string;
  panMasked?: string;
  aadhaarLast4?: string;
  selfieCaptured: boolean;
  businessName?: string;
  gstin?: string;
  kybStatus: KycFlowStatus;
  submittedAt?: string;
  decidedAt?: string;
}

export interface BankUser {
  id: string;
  name: string;
  upiId: string;
  role: 'owner' | 'maker' | 'checker' | 'contact';
  kycStatus: 'verified' | 'pending';
  isCurrent: boolean;
}

export interface BankAccount {
  id: string;
  userId: string;
  currency: CurrencyCode;
  type: AccountType;
  label: string;
  ifsc?: string;
  accountNo?: string;
  upiId?: string;
}

export interface LedgerTransaction {
  id: string;
  idempotencyKey: string;
  type: string;
  description: string;
  status: 'posted';
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface LedgerEntry {
  id: string;
  transactionId: string;
  accountId: string;
  currency: CurrencyCode;
  direction: EntryDirection;
  amountMinor: number; // paise (100 paise = ₹1.00)
  createdAt: string;
}

export interface CardChannels {
  online: boolean;
  international: boolean;
  contactless: boolean;
}

export interface BankCard {
  id: string;
  accountId: string; // Dedicated prepaid wallet ledger account!
  currency: CurrencyCode;
  cardType: CardType;
  label: string;
  brand: 'RuPay' | 'VISA' | 'MC';
  number: string;
  expiry: string;
  cvv: string;
  frozen: boolean;
  perTxnLimitMinor: number;
  monthlyLimitMinor: number;
  spentThisMonthMinor: number;
  channels: CardChannels;
  rotationCount: number;
}

export interface CardView extends BankCard {
  balanceMinor: number; // Loaded prepaid balance computed from ledger_entries
}

export interface SavingsGoal {
  id: string;
  accountId: string;
  name: string;
  targetMinor: number;
  aerBps: number;
}

export interface GoalView extends SavingsGoal {
  balanceMinor: number;
}

export interface PayoutRequest {
  id: string;
  vendorName: string;
  vendorAccount: string;
  ifsc: string;
  rail: PayoutRail;
  amountMinor: number;
  note: string;
  status: PayoutStatus;
  makerId: string;
  checkerId?: string;
  transactionId?: string;
  createdAt: string;
  decidedAt?: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  action: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export interface InsurancePolicy {
  id: string;
  planKey: string;
  name: string;
  category: string;
  premiumMinor: number;
  coverMinor: number;
  purchasedAt: string;
  status: 'active';
  policyNumber?: string;
  nomineeName?: string;
  nomineeRelation?: string;
  vehicleNo?: string;
  validFrom?: string;
  validTill?: string;
  basePremiumMinor?: number;
  gstMinor?: number;
}

export type ClaimStatus = 'submitted' | 'under_review' | 'approved';

export interface InsuranceClaim {
  id: string;
  policyId: string;
  policyNumber: string;
  policyName: string;
  reason: string;
  amountMinor: number;
  note?: string;
  status: ClaimStatus;
  createdAt: string;
}

export interface EmiInstallment {
  installmentNo: number;
  dueDate: string;
  amountMinor: number;
  principalMinor: number;
  interestMinor: number;
  status: 'pending' | 'paid';
  paidAt?: string;
}

export interface LoanApplication {
  id: string;
  productKey: string;
  name: string;
  amountMinor: number;
  tenureMonths: number;
  ratePct: number;
  monthlyEmiMinor: number;
  status: 'approved_demo' | 'active' | 'closed' | 'pending_review';
  createdAt: string;
  loanNumber?: string;
  processingFeeMinor?: number;
  netDisbursedMinor?: number;
  aprPct?: number;
  totalInterestMinor?: number;
  totalPayableMinor?: number;
  repaymentDay?: number;
  mandateAccepted?: boolean;
  disbursedToMain?: boolean;
  emiSchedule?: EmiInstallment[];
}

export interface BankState {
  schemaVersion: number;
  activeRole: ActiveRole;
  kyc: KycState;
  users: BankUser[];
  accounts: BankAccount[];
  cards: BankCard[];
  savings_goals: SavingsGoal[];
  payout_requests: PayoutRequest[];
  ledger_transactions: LedgerTransaction[];
  ledger_entries: LedgerEntry[];
  audit_logs: AuditLog[];
  policies?: InsurancePolicy[];
  claims?: InsuranceClaim[];
  goldGrams?: number;
  loans?: LoanApplication[];
}

export interface WalletView extends BankAccount {
  balanceMinor: number;
}

export interface TransactionView extends LedgerTransaction {
  entries: LedgerEntry[];
}

export interface ReconciliationBucket {
  credits: number;
  debits: number;
  net: number;
  entryCount: number;
}

export interface ReconciliationReport {
  balanced: boolean;
  totalTransactions: number;
  totalEntries: number;
  byCurrency: Record<string, ReconciliationBucket>;
}

export interface BankSnapshot {
  activeRole: ActiveRole;
  kyc: KycState;
  user: BankUser;
  contacts: BankUser[];
  mainAccount: WalletView;
  totalPrepaidMinor: number;
  totalFdMinor: number;
  goldBalanceMinor: number;
  goldGrams: number;
  goldRatePerGramMinor: number;
  policies: InsurancePolicy[];
  claims: InsuranceClaim[];
  loans: LoanApplication[];
  cards: CardView[];
  goals: GoalView[];
  payoutRequests: PayoutRequest[];
  transactions: TransactionView[];
  auditLogs: AuditLog[];
  accountMap: Record<string, BankAccount>;
  reconciliation: ReconciliationReport;
}
