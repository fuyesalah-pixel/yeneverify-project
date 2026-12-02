import Link from 'next/link';
import { loadPageData } from '@/lib/backend';
import type { PaymentControlResponse } from '@/lib/types';
import {
  Badge,
  Card,
  DataError,
  EmptyRow,
  TABLE_CELL,
  TABLE_HEAD,
  statusTone,
} from '@/components/ui';
import { FlashToast } from '@/components/flash-toast';
import { Pagination } from '@/components/pagination';
import { formatDate, formatMoneyMinor, formatNumber } from '@/lib/format';

const STATUS_TONE: Record<string, 'slate' | 'blue' | 'green' | 'amber' | 'red'> = {
  ACTIVE: 'green',
  EXPIRED: 'slate',
  PENDING_PAYMENT: 'amber',
  CANCELLED: 'red',
  FREE: 'slate',
};

const STATUS_FILTERS: Array<{ value: string; label: string }> = [
  { value: '', label: 'All statuses' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'EXPIRED', label: 'Expired' },
  { value: 'PENDING_PAYMENT', label: 'Pending payment' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'FREE', label: 'Free (no subscription)' },
];

export const metadata = { title: 'Payment Control' };

export default async function PaymentControlPage({
  searchParams,
}: {
  searchParams: Record<string, string | undefined>;
}) {
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const search = searchParams.search ?? '';
  const status = searchParams.status ?? '';

  const qs = new URLSearchParams();
  qs.set('page', String(page));
  qs.set('pageSize', '20');
  if (search) qs.set('search', search);
  if (status) qs.set('status', status);

  const result = await loadPageData<PaymentControlResponse>(
    `/api/admin/payments-control?${qs.toString()}`,
    '/payments-control',
  );

  if (!result.ok) {
    return (
      <main className="p-6 md:p-8">
        <h1 className="text-2xl font-semibold tracking-tight">Payment Control</h1>
        <div className="mt-4">
          <DataError message={result.message} />
        </div>
      </main>
    );
  }

  const d = result.data;
  const totalCredits = d.payments.reduce(
    (sum, row) => sum + (BigInt(row.creditsBalance ?? '0') ?? 0n),
    0n,
  );
  const activeCount = d.payments.filter((row) => row.subscriptionStatus === 'ACTIVE').length;
  const expiredCount = d.payments.filter((row) => row.subscriptionStatus === 'EXPIRED').length;
  const pendingCount = d.payments.filter(
    (row) => row.subscriptionStatus === 'PENDING_PAYMENT',
  ).length;
  const withScreenshot = d.payments.filter((row) => row.billing?.hasScreenshot).length;

  return (
    <main className="p-6 md:p-8">
      <FlashToast notice={searchParams.notice} error={searchParams.error} />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Payment Control</h1>
          <p className="mt-1 text-sm text-slate-600">
            Merchant subscriptions, package details, remaining days, credits balance and payment
            screenshots. Click "View detail" on a row to see full payment history and screenshot
            links.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            {formatNumber(d.total)} merchant(s)
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            {formatNumber(activeCount)} active
          </span>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-4">
        <Card title="Total credits balance">
          <p className="text-2xl font-semibold text-slate-900">
            {formatMoneyMinor(totalCredits.toString(), 'ETB')}
          </p>
        </Card>
        <Card title="Active subscriptions">
          <p className="text-2xl font-semibold text-slate-900">{formatNumber(activeCount)}</p>
        </Card>
        <Card title="Expired subscriptions">
          <p className="text-2xl font-semibold text-slate-900">{formatNumber(expiredCount)}</p>
        </Card>
        <Card title="Pending payment">
          <p className="text-2xl font-semibold text-slate-900">{formatNumber(pendingCount)}</p>
        </Card>
      </div>

      <div className="mt-5">
        <Card title="Payment screenshot uploaded">
          <p className="text-2xl font-semibold text-slate-900">{formatNumber(withScreenshot)}</p>
        </Card>
      </div>

      <form method="GET" action="/payments-control" className="mt-5 flex flex-wrap gap-2">
        <input
          name="search"
          defaultValue={search}
          placeholder="Search merchant name, reference or ID…"
          className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand sm:w-80"
        />
        <select
          name="status"
          defaultValue={status || ''}
          className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand"
        >
          {STATUS_FILTERS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="h-9 rounded-lg bg-brand px-4 text-sm font-medium text-white transition hover:bg-brand-dark"
        >
          Search
        </button>
        {(search || status) && (
          <Link
            href="/payments-control"
            className="flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-600 hover:bg-slate-50"
          >
            Clear
          </Link>
        )}
      </form>

      <Card className="mt-5 !p-0">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className={TABLE_HEAD}>Merchant</th>
                <th className={TABLE_HEAD}>Package</th>
                <th className={TABLE_HEAD}>Status</th>
                <th className={TABLE_HEAD}>Expires / Days Left</th>
                <th className={TABLE_HEAD}>Credits</th>
                <th className={TABLE_HEAD}>Payment Screenshot</th>
                <th className={TABLE_HEAD}>Subscribed</th>
                <th className={TABLE_HEAD}>View</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {d.payments.length === 0 ? (
                <EmptyRow colSpan={8}>No merchant payments found.</EmptyRow>
              ) : (
                d.payments.map((row) => (
                  <tr key={row.merchantId} className="hover:bg-slate-50/60">
                    <td className={TABLE_CELL}>
                      <span className="font-medium text-slate-900">{row.businessName}</span>
                      {row.merchantStatus !== 'ACTIVE' && (
                        <p className="text-[11px] text-slate-400">
                          merchant {row.merchantStatus.toLowerCase()}
                        </p>
                      )}
                    </td>
                    <td className={TABLE_CELL}>
                      {row.packageName ? (
                        <span className="font-medium text-slate-800">{row.packageName}</span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                      {row.priceMinor && (
                        <p className="text-[11px] text-slate-500">
                          {formatMoneyMinor(row.priceMinor, 'ETB')}
                        </p>
                      )}
                    </td>
                    <td className={TABLE_CELL}>
                      <Badge tone={STATUS_TONE[row.subscriptionStatus] ?? 'slate'}>
                        {row.subscriptionStatus.replaceAll('_', ' ')}
                      </Badge>
                    </td>
                    <td className={TABLE_CELL}>
                      {row.expiresAt ? (
                        <>
                          <span className="text-slate-600">{formatDate(row.expiresAt)}</span>
                          {row.daysLeft !== null && row.daysLeft !== undefined && (
                            <p className="text-[11px]">
                              {row.daysLeft > 0 ? `${row.daysLeft} day(s) left` : 'Expired'}
                            </p>
                          )}
                        </>
                      ) : (
                        <span className="text-slate-400">No expiry</span>
                      )}
                    </td>
                    <td className={TABLE_CELL}>
                      <span className="font-mono text-xs text-slate-700">
                        {formatMoneyMinor(row.creditsBalance ?? '0', 'ETB')}
                      </span>
                    </td>
                    <td className={TABLE_CELL}>
                      {row.billing?.hasScreenshot ? (
                        <span className="flex items-center gap-2">
                          <Badge tone="green">Has screenshot</Badge>
                          <span className="text-[11px] text-slate-500">
                            {row.billing.submittedAt ? formatDate(row.billing.submittedAt) : ''}
                          </span>
                        </span>
                      ) : (
                        <span className="text-slate-400">None</span>
                      )}
                    </td>
                    <td className={TABLE_CELL}>
                      <span className="text-slate-600">{formatNumber(row.subscribedCount)}</span>
                    </td>
                    <td className={TABLE_CELL}>
                      <a
                        href={`/payments-control/${row.merchantId}`}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-brand-dark hover:bg-slate-50 whitespace-nowrap"
                      >
                        View detail
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-4 py-3">
          <Pagination
            basePath="/payments-control"
            params={search || status ? { search, status } : {}}
            page={d.page}
            pageSize={d.pageSize}
            total={d.total}
            totalPages={d.totalPages}
          />
        </div>
      </Card>
    </main>
  );
}
