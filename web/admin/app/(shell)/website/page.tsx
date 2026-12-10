import Link from 'next/link';
import { loadPageData } from '@/lib/backend';
import type { WaitlistResponse } from '@/lib/types';
import { Badge, Card, DataError, EmptyRow, PageHeader, Stat, TABLE_CELL, TABLE_HEAD } from '@/components/ui';
import { Pagination } from '@/components/pagination';
import { FlashToast } from '@/components/flash-toast';
import { Icon } from '@/components/icon';
import { removeWaitlistLead } from '@/lib/actions';
import { formatDateTime, formatNumber } from '@/lib/format';
import { PUBLIC_SITE_URL } from '@/lib/site';

export const metadata = { title: 'Launch leads' };
export const dynamic = 'force-dynamic';

export default async function WebsitePage({
  searchParams,
}: {
  searchParams: Record<string, string | undefined>;
}) {
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const search = searchParams.search ?? '';
  const source = searchParams.source ?? '';

  const qs = new URLSearchParams();
  qs.set('page', String(page));
  qs.set('pageSize', '25');
  if (search) qs.set('search', search);
  if (source) qs.set('source', source);

  const result = await loadPageData<WaitlistResponse>(`/admin/waitlist?${qs.toString()}`, '/website');

  const params: Record<string, string> = {};
  if (search) params.search = search;
  if (source) params.source = source;
  const returnTo = `/website?${new URLSearchParams({ page: String(page), ...params }).toString()}`;

  const sources = result.ok ? result.data.stats.sources : [];
  const topSource = sources[0];

  return (
    <main className="page">
      <FlashToast notice={searchParams.notice} error={searchParams.error} />

      <PageHeader
        eyebrow="Public website"
        title="Launch leads"
        description="Every email captured by the waitlist form on the public site. Search, export and clean up spam — all changes land in the audit log."
        actions={
          <>
            <a href={PUBLIC_SITE_URL} target="_blank" rel="noreferrer" className="btn btn-secondary">
              <Icon name="external" className="h-4 w-4" />
              Open public site
            </a>
            <a href="/api/admin/waitlist/export" className="btn btn-primary">
              <Icon name="download" className="h-4 w-4" />
              Export CSV
            </a>
          </>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="All leads"
          value={formatNumber(result.ok ? result.data.stats.total : null)}
          note="Since the waitlist went live"
          emphasis
          icon={<Icon name="users" className="h-4 w-4" />}
        />
        <Stat
          label="Last 7 days"
          value={formatNumber(result.ok ? result.data.stats.last7d : null)}
          note="New emails this week"
          icon={<Icon name="chart" className="h-4 w-4" />}
          tone="slate"
        />
        <Stat
          label="Today"
          value={formatNumber(result.ok ? result.data.stats.today : null)}
          note="Since 00:00 UTC"
          icon={<Icon name="clock" className="h-4 w-4" />}
        />
        <Stat
          label="Top source"
          value={topSource ? topSource.source : '—'}
          note={topSource ? `${formatNumber(topSource.count)} signups` : 'No signups yet'}
          icon={<Icon name="globe" className="h-4 w-4" />}
          tone="slate"
        />
      </div>

      <Card className="mt-5" padded={false}>
        <form method="GET" action="/website" className="flex flex-wrap items-center gap-2 border-b border-line p-4">
          <input
            name="search"
            defaultValue={search}
            placeholder="Search by email…"
            className="input w-full sm:w-72"
            aria-label="Search leads by email"
          />
          <select name="source" defaultValue={source} className="select" aria-label="Filter by source">
            <option value="">All sources</option>
            {sources.map((item) => (
              <option key={item.source} value={item.source}>
                {item.source} ({item.count})
              </option>
            ))}
          </select>
          <button type="submit" className="btn btn-primary">
            <Icon name="check" className="h-4 w-4" />
            Apply
          </button>
          {(search || source) && (
            <Link href="/website" className="btn btn-ghost">
              Clear
            </Link>
          )}
          {result.ok && (
            <span className="ml-auto text-[11px] font-medium text-ink-muted">
              {formatNumber(result.data.total)} matching
              {result.data.generatedAt ? ` · updated ${formatDateTime(result.data.generatedAt)}` : ''}
            </span>
          )}
        </form>

        {!result.ok ? (
          <div className="p-5">
            <DataError message={result.message} />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse">
                <thead>
                  <tr className="border-b border-line">
                    <th className={TABLE_HEAD}>Email</th>
                    <th className={TABLE_HEAD}>Source</th>
                    <th className={TABLE_HEAD}>Joined</th>
                    <th className={`${TABLE_HEAD} text-right`}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/70">
                  {result.data.leads.length === 0 ? (
                    <EmptyRow colSpan={4}>
                      No leads match this filter. New waitlist signups appear here automatically.
                    </EmptyRow>
                  ) : (
                    result.data.leads.map((lead) => (
                      <tr key={lead.id} className="transition hover:bg-brand-mist/60">
                        <td className={TABLE_CELL}>
                          <a
                            href={`mailto:${lead.email}`}
                            className="font-medium text-ink transition hover:text-brand-700 hover:underline"
                          >
                            {lead.email}
                          </a>
                        </td>
                        <td className={TABLE_CELL}>
                          <Badge tone="blue">{lead.source ?? 'website'}</Badge>
                        </td>
                        <td className={TABLE_CELL}>
                          <span className="text-ink-muted">{formatDateTime(lead.createdAt)}</span>
                        </td>
                        <td className={`${TABLE_CELL} text-right`}>
                          <form action={removeWaitlistLead} className="inline-flex">
                            <input type="hidden" name="leadId" value={lead.id} />
                            <input type="hidden" name="returnTo" value={returnTo} />
                            <button type="submit" className="btn btn-danger btn-xs">
                              <Icon name="trash" className="h-3.5 w-3.5" />
                              Remove
                            </button>
                          </form>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-line px-4 py-3">
              <Pagination
                basePath="/website"
                params={params}
                page={result.data.page}
                pageSize={result.data.pageSize}
                total={result.data.total}
                totalPages={result.data.totalPages}
              />
            </div>
          </>
        )}
      </Card>

      <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-2xl border border-line bg-white/70 px-5 py-4 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <Icon name="globe" className="h-3.5 w-3.5 text-brand-600" />
          Form endpoint: <code className="font-mono text-ink-soft">POST /api/v1/waitlist</code>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Icon name="shield" className="h-3.5 w-3.5 text-brand-600" />
          Rate limited to 5 submissions per IP per hour
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Icon name="list" className="h-3.5 w-3.5 text-brand-600" />
          Removals are written to the audit log
        </span>
      </div>
    </main>
  );
}
