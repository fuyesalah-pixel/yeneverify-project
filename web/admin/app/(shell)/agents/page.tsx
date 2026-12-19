import Link from 'next/link';
import { loadPageData } from '@/lib/backend';
import type { AgentsResponse } from '@/lib/types';
import { formatRelative } from '@/lib/format';
import { Badge, EmptyRow, TABLE_HEAD, TABLE_CELL } from '@/components/ui';
import { Pagination } from '@/components/pagination';
import { FlashToast } from '@/components/flash-toast';
import { createAgent } from '@/lib/actions';
import { AgentActions } from '@/components/agent-actions';

export const metadata = { title: 'Agents' };
export const dynamic = 'force-dynamic';

export default async function AgentsPage({
  searchParams,
}: {
  searchParams: Record<string, string | undefined>;
}) {
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const search = searchParams.search ?? '';

  const qs = new URLSearchParams();
  qs.set('page', String(page));
  qs.set('pageSize', '20');
  if (search) qs.set('search', search);

  const result = await loadPageData<AgentsResponse>(`/admin/agents?${qs.toString()}`, '/agents');
  const returnTo = search ? `/agents?search=${encodeURIComponent(search)}` : '/agents';

  return (
    <main className="page">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Referral Agents</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Create agent codes for people who refer users. Users enter the code at registration.
          </p>
        </div>
      </div>

      <FlashToast notice={searchParams.notice} error={searchParams.error} />

      <div className="mt-5 rounded-2xl border border-line bg-white p-4">
        <h2 className="text-sm font-semibold text-ink">Add agent</h2>
        <p className="mt-1 text-xs text-ink-soft">Create a referral code. The code is stored in uppercase and must be unique.</p>
        <form action={createAgent} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <input type="hidden" name="returnTo" value={returnTo} />
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-soft">Name *</span>
            <input name="name" required placeholder="Agent name" className="h-9 w-full rounded-lg border border-line bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-soft">Code *</span>
            <input name="code" required placeholder="e.g. ABEL01" className="h-9 w-full rounded-lg border border-line bg-white px-3 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-brand" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-soft">Phone</span>
            <input name="phone" placeholder="+251..." className="h-9 w-full rounded-lg border border-line bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-soft">Email</span>
            <input name="email" type="email" placeholder="agent@example.com" className="h-9 w-full rounded-lg border border-line bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand" />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs font-medium text-ink-soft">Notes</span>
            <input name="notes" placeholder="Optional note" className="h-9 w-full rounded-lg border border-line bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand" />
          </label>
          <div className="flex items-end">
            <button type="submit" className="h-9 rounded-lg bg-brand px-4 text-sm font-medium text-white hover:bg-brand-dark transition">
              Create agent
            </button>
          </div>
        </form>
      </div>

      <form method="GET" action="/agents" className="mt-5 flex flex-wrap gap-2">
        <input
          name="search"
          defaultValue={search}
          placeholder="Search name, code, phone..."
          className="h-9 w-full rounded-lg border border-line bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand sm:w-64"
        />
        <button
          type="submit"
          className="h-9 rounded-lg bg-brand px-4 text-sm font-medium text-white hover:bg-brand-dark transition"
        >
          Search
        </button>
        {search && (
          <Link
            href="/agents"
            className="flex h-9 items-center rounded-lg border border-line bg-white px-3 text-sm text-ink-soft hover:bg-brand-mist"
          >
            Clear
          </Link>
        )}
      </form>

      {!result.ok ? (
        <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Could not load agents: {result.message}
        </div>
      ) : (
        <>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-brand-mist text-[11px] uppercase tracking-wide text-ink-soft">
                <tr>
                  <th className={TABLE_HEAD}>Name</th>
                  <th className={TABLE_HEAD}>Code</th>
                  <th className={TABLE_HEAD}>Phone</th>
                  <th className={TABLE_HEAD}>Email</th>
                  <th className={TABLE_HEAD}>Active</th>
                  <th className={TABLE_HEAD}>Referred</th>
                  <th className={TABLE_HEAD}>Created</th>
                  <th className={TABLE_HEAD}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {result.data.items.length === 0 ? (
                  <EmptyRow colSpan={8}>No agents found.</EmptyRow>
                ) : (
                  result.data.items.map((a) => (
                    <tr key={a.id} className="hover:bg-brand-mist/40">
                      <td className={TABLE_CELL}>
                        <div className="font-medium text-ink">{a.name}</div>
                        {a.notes ? <div className="text-xs text-ink-soft mt-0.5">{a.notes}</div> : null}
                      </td>
                      <td className={TABLE_CELL}>
                        <span className="font-mono text-xs bg-gray-100 px-2 py-0.5 rounded">{a.code}</span>
                      </td>
                      <td className={TABLE_CELL}>{a.phone || '-'}</td>
                      <td className={TABLE_CELL}>{a.email || '-'}</td>
                      <td className={TABLE_CELL}>
                        <Badge tone={a.isActive ? 'green' : 'slate'}>{a.isActive ? 'Yes' : 'No'}</Badge>
                      </td>
                      <td className={TABLE_CELL}>{a.referredCount}</td>
                      <td className={TABLE_CELL}>{formatRelative(a.createdAt)}</td>
                      <td className={TABLE_CELL}>
                        <AgentActions agent={a} returnTo={returnTo} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {result.data.pagination.totalPages > 1 && (
            <div className="mt-4">
              <Pagination
                basePath="/agents"
                params={search ? { search } : {}}
                page={result.data.pagination.page}
                pageSize={result.data.pagination.pageSize}
                total={result.data.pagination.total}
                totalPages={result.data.pagination.totalPages}
              />
            </div>
          )}
        </>
      )}
    </main>
  );
}
