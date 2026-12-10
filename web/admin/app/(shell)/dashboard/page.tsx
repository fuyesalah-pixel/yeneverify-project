import Link from 'next/link';
import { loadPageData } from '@/lib/backend';
import type { DashboardOverview, WaitlistResponse } from '@/lib/types';
import { Badge, Card, DataError, PageHeader, Stat } from '@/components/ui';
import { VerificationVolumeChart } from '@/components/dashboard-volume-chart';
import { Icon } from '@/components/icon';
import { formatDateTime, formatMoneyMinor, formatNumber, formatRelative } from '@/lib/format';

export const metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const [result, leadsResult] = await Promise.all([
    loadPageData<DashboardOverview>('/admin/dashboard/overview', '/dashboard'),
    loadPageData<WaitlistResponse>('/admin/waitlist?page=1&pageSize=5', '/dashboard'),
  ]);

  if (!result.ok) {
    return (
      <main className="page">
        <PageHeader eyebrow="Overview" title="Dashboard" description="Platform metrics and operational alerts." />
        <div className="mt-6">
          <DataError message={result.message} />
        </div>
      </main>
    );
  }

  const d = result.data;
  const submitted7d = d.volume.reduce((sum, day) => sum + day.total, 0);
  const verified7d = d.volume.reduce((sum, day) => sum + day.verified, 0);
  const verifyRate = submitted7d > 0 ? Math.round((verified7d / submitted7d) * 100) : 0;

  const alerts = [
    {
      label: 'Pending reviews',
      count: d.alerts.pendingReviews,
      note: 'NEEDS_REVIEW verifications waiting for a decision',
      href: '/review-queue',
      icon: 'check',
    },
    {
      label: 'Flagged duplicates',
      count: d.alerts.flaggedDuplicates,
      note: 'Receipts reused across merchants within 24 hours',
      href: '/fraud',
      icon: 'shield',
    },
    {
      label: 'Low-credit merchants',
      count: d.alerts.lowCreditMerchants,
      note: 'Balance at or below the 20-credit warning line',
      href: '/reports',
      icon: 'wallet',
    },
  ];

  const leads = leadsResult.ok ? leadsResult.data : null;
  const attentionCount = alerts.reduce((sum, alert) => sum + alert.count, 0);

  return (
    <main className="page">
      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="One screen for platform health, money in motion and the requests coming in from the public site."
        meta={
          <span className="chip">
            <Icon name="clock" className="h-3.5 w-3.5" />
            Updated {formatDateTime(d.generatedAt)}
          </span>
        }
        actions={
          <Link href="/website" className="btn btn-primary">
            <Icon name="globe" className="h-4 w-4" />
            Website leads
          </Link>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Merchants"
          value={formatNumber(d.kpis.totalMerchants)}
          note="Active merchant accounts"
          emphasis
          icon={<Icon name="users" className="h-4 w-4" />}
        />
        <Stat
          label="Active subscriptions"
          value={formatNumber(d.kpis.activeSubscriptions)}
          note="Merchants on a current plan"
          icon={<Icon name="repeat" className="h-4 w-4" />}
          tone="slate"
        />
        <Stat
          label="Verifications today"
          value={formatNumber(d.kpis.verificationsToday)}
          note="All statuses since 00:00 UTC"
          icon={<Icon name="check" className="h-4 w-4" />}
        />
        <Stat
          label="Revenue (MRR)"
          value={formatMoneyMinor(d.kpis.mrrMinor, d.kpis.currency)}
          note="Active plans at list price"
          icon={<Icon name="chart" className="h-4 w-4" />}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card
          title="Verification volume"
          description="Last 7 days — submitted vs. verified"
          className="xl:col-span-2"
          action={
            <div className="flex items-center gap-3 text-[11px] font-medium text-ink-muted">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-brand-500" />
                Submitted
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-sky-600" />
                Verified
              </span>
            </div>
          }
        >
          {d.volume.length === 0 ? (
            <p className="text-sm text-ink-muted">No verification history yet.</p>
          ) : (
            <VerificationVolumeChart volume={d.volume} />
          )}
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4 text-xs text-ink-muted">
            <span>
              Submitted <span className="font-semibold text-ink tabular">{formatNumber(submitted7d)}</span>
            </span>
            <span>
              Verified <span className="font-semibold text-ink tabular">{formatNumber(verified7d)}</span>
            </span>
            <span className="ml-auto inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 font-semibold text-brand-700">
              {verifyRate}% verified
            </span>
          </div>
        </Card>

        <Card
          title="Needs attention"
          description="Work that is waiting on you"
          action={<Badge tone={attentionCount > 0 ? 'amber' : 'green'}>{attentionCount} open</Badge>}
        >
          <ul className="space-y-2">
            {alerts.map((alert) => (
              <li key={alert.label}>
                <Link
                  href={alert.href}
                  className="group flex items-center gap-3 rounded-2xl border border-line px-3 py-3 transition hover:border-brand-200 hover:bg-brand-mist"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${
                      alert.count > 0
                        ? 'bg-amber-50 text-amber-600 ring-amber-100'
                        : 'bg-brand-50 text-brand-600 ring-brand-100'
                    }`}
                  >
                    <Icon name={alert.icon} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-ink">{alert.label}</p>
                    <p className="mt-0.5 truncate text-[11px] text-ink-muted">{alert.note}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular ${
                      alert.count > 0 ? 'bg-amber-100 text-amber-800' : 'bg-brand-50 text-brand-700'
                    }`}
                  >
                    {formatNumber(alert.count)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link href="/manual-verify" className="btn btn-secondary btn-xs w-full">
              <Icon name="edit" className="h-3.5 w-3.5" />
              Verify manually
            </Link>
            <Link href="/notifications" className="btn btn-secondary btn-xs w-full">
              <Icon name="bell" className="h-3.5 w-3.5" />
              Send notice
            </Link>
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card
          title="Latest website signups"
          description="Emails captured by the waitlist form"
          action={
            <Link href="/website" className="text-xs font-semibold text-brand-700 hover:text-brand-800">
              Manage leads →
            </Link>
          }
        >
          {!leads ? (
            <p className="text-sm text-ink-muted">Could not load website leads right now.</p>
          ) : leads.leads.length === 0 ? (
            <p className="text-sm text-ink-muted">No signups yet. The waitlist form is live on the public site.</p>
          ) : (
            <ul className="divide-y divide-line">
              {leads.leads.map((lead) => (
                <li key={lead.id} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{lead.email}</p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      {lead.source ?? 'website'} · {formatRelative(lead.createdAt)}
                    </p>
                  </div>
                  <a
                    href={`mailto:${lead.email}`}
                    className="btn btn-secondary btn-xs shrink-0"
                    aria-label={`Email ${lead.email}`}
                  >
                    <Icon name="mail" className="h-3.5 w-3.5" />
                    Email
                  </a>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4 flex items-center justify-between rounded-2xl bg-brand-mist px-4 py-3">
            <p className="text-xs text-ink-soft">
              <span className="font-semibold text-ink tabular">{formatNumber(leads?.stats.total ?? 0)}</span> total ·{' '}
              <span className="font-semibold text-ink tabular">{formatNumber(leads?.stats.last7d ?? 0)}</span> in the last
              7 days
            </p>
            <Icon name="arrow" className="h-4 w-4 text-brand-600" />
          </div>
        </Card>

        <Card
          title="Recent admin activity"
          description="Latest actions from the audit trail"
          action={
            <Link href="/audit" className="text-xs font-semibold text-brand-700 hover:text-brand-800">
              View audit log →
            </Link>
          }
        >
          {d.recentActivity.length === 0 ? (
            <p className="text-sm text-ink-muted">No admin activity recorded yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {d.recentActivity.map((entry) => (
                <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs text-ink">{entry.action}</p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      {entry.actorName}
                      {entry.targetType ? ` · ${entry.targetType}` : ''}
                    </p>
                  </div>
                  <span className="text-[11px] text-ink-muted">{formatDateTime(entry.createdAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </main>
  );
}
