// Response shapes returned by the admin API (backend/src/admin).

export interface UserListRow {
  id: string;
  fullName: string;
  phone: string;
  googleEmail: string | null;
  googleLinkedAt: string | null;
  role: 'ADMIN' | 'MERCHANT' | 'SUB_MERCHANT';
  status: 'ACTIVE' | 'SUSPENDED' | 'BANNED' | 'DELETED';
  creditsBalance: string | null;
  packageCode: string | null;
  merchant: {
    id: string;
    businessName: string;
    status: string;
    relation: 'OWNER' | 'SUB_MERCHANT';
    branchLabel?: string | null;
  } | null;
  lastLoginAt: string | null;
  createdAt: string;
  pinSetAt: string | null;
  sessionCount: number;
}

export interface UserListResponse {
  users: UserListRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UserDetail {
  profile: {
    id: string;
    fullName: string;
    phone: string;
    phoneVerifiedAt: string | null;
    role: 'ADMIN' | 'MERCHANT' | 'SUB_MERCHANT';
    status: 'ACTIVE' | 'SUSPENDED' | 'BANNED' | 'DELETED';
    preferredLanguage: string;
    createdAt: string;
    updatedAt: string;
    deletedAt: string | null;
    lastLoginAt: string | null;
    googleEmail: string | null;
    googleLinkedAt: string | null;
    phonePairedAt: string | null;
    pin: {
      set: boolean;
      setAt: string | null;
      failedAttempts: number;
      lockedUntil: string | null;
      biometricEnabled: boolean;
    };
  };
  merchant:
    | {
        id: string;
        businessName: string;
        businessType: string | null;
        tin: string | null;
        address: string | null;
        city: string | null;
        region: string | null;
        status: string;
        creditsBalance: string;
        creditsUpdatedAt: string | null;
        currentPackageCode: string | null;
        createdAt: string | null;
        relation: 'OWNER' | 'SUB_MERCHANT';
        branchLabel?: string | null;
        subMerchantStatus?: string;
        joinedAt?: string | null;
      }
    | null;
  subscription: {
    id: string;
    packageCode: string;
    packageName: string | null;
    unlimited: boolean;
    creditsPerMonth: number | null;
    priceMinor: string | null;
    currency: string;
    status: string;
    startedAt: string | null;
    expiresAt: string | null;
    cancelledAt: string | null;
    autoRenew: boolean;
    createdAt: string;
  } | null;
  credits: {
    merchantId: string | null;
    ledgerBalance: string;
    lifetimeGranted: string;
    lifetimeConsumed: string;
    lifetimeRefunded: string;
    lifetimeExpired: string;
  };
  activity: {
    verifications: Record<string, number>;
    totalVerifications: number;
    transactions: number;
    sessions: number;
    activeSessions: number;
  };
  recentTransactions: Array<{
    id: string;
    bankCode: string | null;
    bankReference: string | null;
    amountMinor: string;
    status: string;
    paidAt: string | null;
    createdAt: string;
    verifiedBy: string | null;
    branchLabel: string | null;
  }>;
  recentCredits: Array<{
    id: string;
    type: string;
    amount: string;
    balanceAfter: string;
    reason: string | null;
    createdAt: string;
    actorName: string | null;
    actorEmail: string | null;
  }>;
  recentVerifications: Array<{
    id: string;
    bankCode: string | null;
    bankReference: string | null;
    amountMinor: string | null;
    status: string;
    source: string;
    createdAt: string;
  }>;
  auditTrail: Array<{
    id: string;
    actorType: string;
    action: string;
    targetType: string | null;
    targetId: string | null;
    metadata: Record<string, unknown> | null;
    createdAt: string;
    actorName: string | null;
    actorEmail: string | null;
  }>;
  devices: Array<{
    id: string;
    platform: string;
    model: string | null;
    osVersion: string | null;
    appVersion: string | null;
    lastSeenAt: string | null;
    revokedAt: string | null;
    createdAt: string;
  }>;
}

export interface MerchantListRow {
  id: string;
  businessName: string;
  status: string;
  creditsBalance: string;
  packageCode: string | null;
  createdAt: string;
  owner: {
    id: string;
    fullName: string;
    phone: string;
    googleEmail: string | null;
  };
}

export interface MerchantListResponse {
  merchants: MerchantListRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CreditsOverview {
  totals: {
    granted: string;
    consumed: string;
    refunded: string;
    expired: string;
    netIssued: string;
    cachedBalanceTotal: string;
    merchants: number;
    merchantsWithCredits: number;
    unlimitedMerchants: number;
    ledgerRows: number;
    adjustments: string;
    adjustmentCount: number;
  };
  series: Array<{ date: string; granted: number; consumed: number }>;
  seriesTotals: { granted: number; consumed: number };
  topConsumers: Array<{
    merchantId: string;
    businessName: string;
    packageCode: string | null;
    creditsBalance: string;
    consumed: string;
  }>;
  lowBalance: Array<{
    merchantId: string;
    businessName: string;
    ownerName: string;
    ownerPhone: string;
    creditsBalance: string;
    packageCode: string | null;
  }>;
  recentAdjustments: Array<{
    id: string;
    merchantId: string | null;
    businessName: string | null;
    amount: string | null;
    newBalance: string | null;
    reason: string | null;
    createdAt: string;
    actorName: string | null;
    actorEmail: string | null;
  }>;
  generatedAt: string;
}

export interface MerchantCreditStat {
  merchantId: string;
  businessName: string;
  creditsBalance: string;
  consumed30d: string;
  lastTopUp: string | null;
}

export interface MerchantCreditStatsResponse {
  merchants: MerchantCreditStat[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  since: string;
}

export interface CreditAdjustmentResult {
  merchantId: string;
  businessName: string;
  amount: string;
  previousBalance: string;
  newBalance: string;
  ledgerTxId: string;
  reason: string;
}

// ── Phase C: notifications & review queue ────────────────────────────────

export type BroadcastTargetType = 'ALL' | 'ROLE' | 'USER';
export type BroadcastType = 'info' | 'warning' | 'system';
export type BroadcastStatus = 'DELIVERED' | 'PARTIAL' | 'FAILED' | 'IN_APP_ONLY';

export interface NotificationAudience {
  all: number;
  merchant: number;
  subMerchant: number;
}

export interface NotificationHistoryRow {
  id: string;
  title: string;
  body: string;
  type: string;
  targetType: BroadcastTargetType;
  targetRole: string | null;
  targetLabel: string;
  recipientCount: number;
  sentBy: string;
  sentAt: string;
  rowsWritten: number;
  delivered: number;
  failed: number;
  read: number;
  status: BroadcastStatus;
}

export interface NotificationHistoryResponse {
  notifications: NotificationHistoryRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface NotificationRecipientRow {
  userId: string;
  fullName: string | null;
  googleEmail: string | null;
  phone: string;
  pushedAt: string | null;
  pushError: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationDetailResponse {
  notification: NotificationHistoryRow;
  recipients: NotificationRecipientRow[];
}

export interface ReviewQueueRow {
  id: string;
  createdAt: string;
  bankCode: string | null;
  bankReference: string | null;
  amountMinor: string | null;
  reason: string;
  errorCode: string | null;
  reviewStatus: string | null;
  requestedBy: string | null;
  merchant: { id: string; businessName: string };
  submittedBy: string | null;
}

export interface ReviewQueueResponse {
  verifications: ReviewQueueRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ── Phase D: fraud, subscriptions & audit ───────────────────────────────────

export interface FraudDuplicateRow {
  id: string;
  fingerprint: string;
  bankCode: string;
  bankReference: string;
  firstMerchant: { id: string; businessName: string };
  firstSeenAt: string;
  lastSeenAt: string;
  totalHits: number;
  merchantCount: number;
  uses: number;
  suspicious: boolean;
  blockedAt: string | null;
}

export interface FraudDuplicatesResponse {
  duplicates: FraudDuplicateRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  suspiciousCount: number;
}

export interface FraudDuplicateDetail {
  fingerprint: {
    id: string;
    fingerprint: string;
    bankCode: string;
    bankReference: string;
    firstMerchantId: string;
    firstSeenAt: string;
    totalHits: number;
    blockedAt: string | null;
  };
  uses: Array<{
    verificationId: string;
    merchantId: string;
    merchant: string;
    submittedBy: string;
    amountMinor: string | null;
    status: string;
    createdAt: string;
  }>;
}

export interface BlockFingerprintResult {
  fingerprint: string;
  blockedAt: string;
  alreadyBlocked: boolean;
}

export interface SubscriptionsOverview {
  kpis: {
    activeSubscriptions: number;
    mrrMinor: string;
    currency: string;
    churnRate: number;
    cancelledLast30d: number;
    activeAtStart: number;
  };
  plans: Array<{
    plan: string;
    name: string;
    count: number;
    priceMinor: string;
    mrrMinor: string;
  }>;
  growth: Array<{ date: string; active: number; started: number }>;
  since: string;
  subscriptions: Array<{
    merchantId: string;
    businessName: string;
    merchantStatus: string;
    plan: string;
    planName: string;
    status: string;
    startedAt: string | null;
    expiresAt: string | null;
  }>;
}

export interface PaymentControlRow {
  merchantId: string;
  businessName: string;
  merchantStatus: string;
  package: string | null;
  packageName: string | null;
  priceMinor: string | null;
  creditsPerMonth: number | null;
  subscriptionStatus: string;
  startedAt: string | null;
  expiresAt: string | null;
  daysLeft: number | null;
  creditsBalance: string | null;
  billing: {
    id: string;
    status: string;
    amountMinor: string | null;
    bankReference: string | null;
    receiptId: string | null;
    hasScreenshot: boolean;
    submittedAt: string | null;
  } | null;
  subscribedCount: number;
}

export interface PaymentControlResponse {
  payments: PaymentControlRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface FindByReferenceResult {
  reference: string;
  bankCode: string | null;
  count: number;
  verifications: Array<{
    id: string;
    bankCode: string | null;
    bankReference: string | null;
    amountMinor: string | null;
    status: string | null;
    source: string | null;
    createdAt: string;
    merchant: { id: string; businessName: string };
    receipt: {
      id: string;
      mimeType: string;
      url: string;
    } | null;
    ocrText: string | null;
    verifiedBy: { name: string; email: string | null } | null;
    duplicate: {
      fingerprint: string;
      totalHits: number;
      blocked: boolean;
    } | null;
    review: { decision: string; note: string | null } | null;
  }>;
}

export interface AuditLogRow {
  id: string;
  createdAt: string;
  action: string;
  targetType: string | null;
  targetId: string | null;
  ip: string | null;
  requestId: string | null;
  userAgent: string | null;
  metadata: unknown;
  before: unknown;
  after: unknown;
  actor: {
    name: string | null;
    email: string | null;
    phone: string | null;
  };
}

export interface AuditLogsResponse {
  logs: AuditLogRow[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ReviewDetailResponse {
  verification: {
    id: string;
    status: string;
    source: string;
    bankCode: string | null;
    bankReference: string | null;
    referenceNormalized: string | null;
    amountMinor: string | null;
    senderName: string | null;
    receiverName: string | null;
    paidAt: string | null;
    ocrRawText: string | null;
    ocrConfidence: number | null;
    clientOcrText: string | null;
    clientOcrConfidence: number | null;
    qrContent: string | null;
    qrType: string | null;
    adapterMetadata: Record<string, unknown> | null;
    errorCode: string | null;
    errorMessage: string | null;
    durationMs: number | null;
    attemptCount: number;
    startedAt: string;
    completedAt: string | null;
    createdAt: string;
  };
  merchant: { id: string; businessName: string; creditsBalance: string };
  submittedBy: { id: string; fullName: string | null; phone: string; googleEmail: string | null };
  receipt: {
    id: string;
    mimeType: string;
    sizeBytes: number;
    width: number | null;
    height: number | null;
    createdAt: string;
    expiresAt: string | null;
  } | null;
  review: {
    id: string;
    status: string;
    reason: string | null;
    resolution: string | null;
    resolvedAt: string | null;
    createdAt: string;
    requestedBy: { fullName: string | null } | null;
    resolvedBy: { fullName: string | null; googleEmail: string | null } | null;
  } | null;
}

// ── Manual verification ─────────────────────────────────────────────────────

export interface ManualVerifyResult {
  verdict: 'VERIFIED' | 'FAKE' | 'ERROR';
  bankCode: string;
  reference: string;
  referenceNormalized: string;
  /** Spelling the bank confirmed (differs when a 0/O variant matched). */
  matchedReference: string;
  variantUsed: boolean;
  triedVariants: string[];
  shapeWarning: string | null;
  amountMinor: string | null;
  currency: string | null;
  senderName: string | null;
  receiverName: string | null;
  paidAt: string | null;
  errorCode: string | null;
  errorMessage: string | null;
  retryable: boolean;
  attempts: number | null;
  durationMs: number;
  adapterMetadata: Record<string, unknown> | null;
  verificationId: string | null;
  verificationStatus: string | null;
  merchant: { id: string; businessName: string } | null;
  receipt: {
    id: string;
    mimeType: string;
    sizeBytes: number;
    createdAt: string;
  } | null;
  ocrText: string | null;
  clientOcrText: string | null;
}

export interface DashboardOverview {
  kpis: {
    totalMerchants: number;
    activeSubscriptions: number;
    verificationsToday: number;
    mrrMinor: string;
    currency: string;
  };
  volume: Array<{ date: string; total: number; verified: number }>;
  alerts: {
    pendingReviews: number;
    flaggedDuplicates: number;
    lowCreditMerchants: number;
  };
  recentActivity: Array<{
    id: string;
    action: string;
    targetType: string | null;
    targetId: string | null;
    createdAt: string;
    actorName: string;
  }>;
  generatedAt: string;
  windowStart: string;
}

export interface BankAdapterRow {
  code: string;
  name: string;
  mode: 'mock' | 'real' | 'unconfigured';
  configured: boolean;
  detail: string;
}

export interface SystemAdaptersResponse {
  adapters: BankAdapterRow[];
  mockMode: boolean;
  checkedAt: string;
}

export interface FeatureFlagRow {
  key: string;
  envKey: string | null;
  label: string;
  description: string;
  enabled: boolean;
  envDefault: boolean | null;
  updatedAt: string | null;
}

export interface FeatureFlagsResponse {
  flags: FeatureFlagRow[];
}

// ── Public website leads ────────────────────────────────────────────────────

export interface WaitlistLead {
  id: string;
  email: string;
  source: string | null;
  createdAt: string;
}

export interface WaitlistResponse {
  leads: WaitlistLead[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  stats: {
    total: number;
    today: number;
    last7d: number;
    sources: Array<{ source: string; count: number }>;
  };
  generatedAt: string;
}

// ── Public website contact messages ────────────────────────────────────────

export type ContactMessageStatus = 'NEW' | 'READ' | 'ARCHIVED';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  business: string | null;
  message: string;
  source: string | null;
  ip: string | null;
  status: ContactMessageStatus;
  readAt: string | null;
  archivedAt: string | null;
  createdAt: string;
}

export interface ContactMessagesResponse {
  messages: ContactMessage[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  stats: {
    total: number;
    unread: number;
    week: number;
    archived: number;
  };
  generatedAt: string;
}

export interface PaymentInstructions {
  accountName: string;
  cbeAccountNumber: string;
  telebirrPhoneNumber: string;
  instructionsNote: string;
  source: 'db' | 'env';
  updatedAt: string | null;
}

export type AppUpdateMode = 'force' | 'optional' | 'useful';

export interface AppPlatformVersionPolicy {
  latestVersion: string;
  minSupportedVersion: string;
  latestBuildNumber: number;
  minSupportedBuildNumber: number;
  updateUrl: string;
  releaseNotes: string;
  releaseNotesAm: string;
  updateMode: AppUpdateMode;
  enabled: boolean;
}

export interface AppVersionPolicy {
  android: AppPlatformVersionPolicy;
  ios: AppPlatformVersionPolicy;
  source: 'db' | 'default';
  updatedAt: string | null;
}

export interface Agent {
  id: string;
  name: string;
  code: string;
  phone: string | null;
  email: string | null;
  isActive: boolean;
  notes: string | null;
  referredCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AgentsResponse {
  items: Agent[];
  pagination: { page: number; pageSize: number; total: number; totalPages: number };
}
