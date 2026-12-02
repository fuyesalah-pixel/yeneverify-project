import Link from 'next/link';
import { loadPageData } from '@/lib/backend';
import { notFound } from 'next/navigation';
import { Badge, Card, DataError, Field, TABLE_CELL, TABLE_HEAD, statusTone } from '@/components/ui';
import { FlashToast } from '@/components/flash-toast';
import { formatDate, formatDateTime, formatMoneyMinor } from '@/lib/format';

const STATUS_TONE: Record<string, 'slate' | 'blue' | 'green' | 'amber' | 'red'> = {
  ACTIVE: 'green',
  EXPIRED: 'slate',
  PENDING_PAYMENT: 'amber',
  CANCELLED: 'red',
  FREE: 'slate',
  PENDING: 'amber',
  APPROVED: 'green',
  REJECTED: 'red',
};

interface PaymentControlDetail {
  merchant: {
    id: string;
    businessName: string;
    status: string;
    currentPackageCode: string | null;
    creditsBalance: string | null;
    creditsUpdatedAt: string | null;
  };
  currentSubscription: {
    id: string;
    packageCode: string;
    packageName: string | null;
    priceMinor: string | null;
    creditsPerMonth: number | null;
    status: string;
    startedAt: string | null;
    expiresAt: string | null;
    daysLeft: number | null;
    autoRenew: boolean;
  } | null;
  subscriptionHistory: Array<{
    id: string;
    packageCode: string;
    packageName: string | null;
    status: string;
    startedAt: string | null;
    expiresAt: string | null;
    cancelledAt: string | null;
    autoRenew: boolean;
    createdAt: string;
  }>;
  paymentScreenshots: Array<{
    id: string;
    status: string;
    expectedAmountMinor: string;
    submittedAmountMinor: string | null;
    bankCode: string | null;
    bankReference: string | null;
    paidAt: string | null;
    receipt: {
      id: string;
      mimeType: string;
      sizeBytes: number;
      createdAt: string;
      url: string;
    } | null;
    createdAt: string;
  }>;
  creditLedger: Array<{
    id: string;
    type: string;
    amount: string;
    balanceAfter: string;
    reason: string | null;
    createdAt: string;
  }>;
}

export default async function PaymentControlDetailPage({
  params,
  searchParams,
}: {
  params: { merchantId: string };
  searchParams: Record<string, string | undefined>;
}) {
  const result = await loadPageData<PaymentControlDetail>(
    `/api/admin/payments-control/${params.merchantId}`,
    `/payments-control/${params.merchantId}`,
  );

  if (!result.ok) {
    notFound();
  }

  const d = result.data;
  const m = d.merchant;
  const sub = d.currentSubscription;

  return (
    <main className="p-6 md:p-8">
      <FlashToast notice={searchParams.notice} error={searchParams.error} />

      <Link href="/payments-control" className="mb-4 inline-block text-xs font-medium text-brand-dark hover:underline">
        ← Back to Payment Control
      </Link>

      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{m.businessName}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {m.id} · {m.status.replaceAll('_', ' ')} ·{' '}
            {m.currentPackageCode ? m.currentPackageCode : 'No package'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={statusTone(m.status)}>{m.status.replaceAll('_', ' ')}</Badge>
          <Badge tone="slate">
            Credits: {formatMoneyMinor(m.creditsBalance ?? '0', 'ETB')}
          </Badge>
        </div>
      </div>

      {/* Current subscription */}
      <Card className="mt-5" title="Current subscription">
        {sub ? (
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field label="Package" value={sub.packageName ?? sub.packageCode} />
            <Field label="Price" value={sub.priceMinor ? formatMoneyMinor(sub.priceMinor, 'ETB') : '—'} />
            <Field label="Credits/month" value={sub.creditsPerMonth?.toString() ?? '—'} />
            <Field label="Status" value={<Badge tone={STATUS_TONE[sub.status] ?? 'slate'}>{sub.status.replaceAll('_', ' ')}</Badge>} />
            <Field label="Started at" value={sub.startedAt ? formatDateTime(sub.startedAt) : '—'} />
            <Field label="Expires at" value={sub.expiresAt ? formatDateTime(sub.expiresAt) : '—'} />
            <Field label="Days left" value={sub.daysLeft !== null ? (sub.daysLeft > 0 ? `${sub.daysLeft} day(s)` : 'Expired') : '—'} />
            <Field label="Auto-renew" value={sub.autoRenew ? 'Yes' : 'No'} />
          </dl>
        ) : (
          <p className="text-sm text-slate-500">No active subscription.</p>
        )}
      </Card>

      {/* Subscription history */}
      <Card className="mt-5" title="Subscription history">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className={TABLE_HEAD}>Package</th>
                <th className={TABLE_HEAD}>Status</th>
                <th className={TABLE_HEAD}>Started</th>
                <th className={TABLE_HEAD}>Expires</th>
                <th className={TABLE_HEAD}>Cancelled</th>
                <th className={TABLE_HEAD}>Auto-renew</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {d.subscriptionHistory.length === 0 ? (
                <tr><td colSpan={6} className={`${TABLE_CELL} text-slate-400 text-center py-8`}>No subscription history.</td></tr>
              ) : (
                d.subscriptionHistory.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/60">
                    <td className={TABLE_CELL}>
                      <span className="font-medium text-slate-800">{s.packageName ?? s.packageCode}</span>
                    </td>
                    <td className={TABLE_CELL}>
                      <Badge tone={STATUS_TONE[s.status] ?? 'slate'}>{s.status.replaceAll('_', ' ')}</Badge>
                    </td>
                    <td className={TABLE_CELL}>{s.startedAt ? formatDateTime(s.startedAt) : '—'}</td>
                    <td className={TABLE_CELL}>{s.expiresAt ? formatDateTime(s.expiresAt) : '—'}</td>
                    <td className={TABLE_CELL}>{s.cancelledAt ? formatDateTime(s.cancelledAt) : '—'}</td>
                    <td className={TABLE_CELL}>{s.autoRenew ? 'Yes' : 'No'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Payment screenshots */}
      <Card className="mt-5" title="Payment screenshots (billing verifications)">
        <p className="text-xs text-slate-500 mb-3">
          Payment receipt screenshots submitted by the merchant for package renewal.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className={TABLE_HEAD}>Status</th>
                <th className={TABLE_HEAD}>Expected amount</th>
                <th className={TABLE_HEAD}>Submitted amount</th>
                <th className={TABLE_HEAD}>Bank / Reference</th>
                <th className={TABLE_HEAD}>Paid at</th>
                <th className={TABLE_HEAD}>Screenshot</th>
                <th className={TABLE_HEAD}>Submitted</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {d.paymentScreenshots.length === 0 ? (
                <tr><td colSpan={7} className={`${TABLE_CELL} text-slate-400 text-center py-8`}>No payment screenshots on file.</td></tr>
              ) : (
                d.paymentScreenshots.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/60">
                    <td className={TABLE_CELL}>
                      <Badge tone={STATUS_TONE[b.status] ?? 'slate'}>{b.status.replaceAll('_', ' ')}</Badge>
                    </td>
                    <td className={TABLE_CELL}>
                      <span className="font-mono text-xs">{formatMoneyMinor(b.expectedAmountMinor, 'ETB')}</span>
                    </td>
                    <td className={TABLE_CELL}>
                      {b.submittedAmountMinor ? (
                        <span className="font-mono text-xs">{formatMoneyMinor(b.submittedAmountMinor, 'ETB')}</span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className={TABLE_CELL}>
                      <span className="font-mono text-xs">{b.bankCode ?? '—'}</span>
                      {b.bankReference ? (
                        <p className="text-[10px] text-slate-500">{b.bankReference}</p>
                      ) : null}
                    </td>
                    <td className={TABLE_CELL}>{b.paidAt ? formatDateTime(b.paidAt) : '—'}</td>
                    <td className={TABLE_CELL}>
                      {b.receipt ? (
                        <a
                          href={b.receipt.url}
                          className="text-xs font-medium text-brand-dark hover:underline break-all"
                        >
                          View screenshot
                        </a>
                      ) : (
                        <span className="text-slate-400 text-xs">None</span>
                      )}
                    </td>
                    <td className={TABLE_CELL}>{formatDateTime(b.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Credit ledger */}
      <Card className="mt-5" title="Credit ledger (last 50)">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className={TABLE_HEAD}>Type</th>
                <th className={TABLE_HEAD}>Amount</th>
                <th className={TABLE_HEAD}>Balance after</th>
                <th className={TABLE_HEAD}>Reason</th>
                <th className={TABLE_HEAD}>Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {d.creditLedger.length === 0 ? (
                <tr><td colSpan={5} className={`${TABLE_CELL} text-slate-400 text-center py-8`}>No credit transactions.</td></tr>
              ) : (
                d.creditLedger.map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/60">
                    <td className={TABLE_CELL}>
                      <span className="font-mono text-xs">{tx.type}</span>
                    </td>
                    <td className={TABLE_CELL}>
                      <span className={`font-mono text-xs ${tx.type === 'GRANT' ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {tx.type === 'GRANT' ? '+' : ''}{formatMoneyMinor(tx.amount, 'ETB')}
                      </span>
                    </td>
                    <td className={TABLE_CELL}>
                      <span className="font-mono text-xs">{formatMoneyMinor(tx.balanceAfter, 'ETB')}</span>
                    </td>
                    <td className={TABLE_CELL}>
                      <span className="text-xs text-slate-500">{tx.reason ?? '—'}</span>
                    </td>
                    <td className={TABLE_CELL}>{formatDateTime(tx.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </main>
  );
}
