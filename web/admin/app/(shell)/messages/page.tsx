import Link from 'next/link';
import { loadPageData } from '@/lib/backend';
import type { ContactMessage, ContactMessageStatus, ContactMessagesResponse } from '@/lib/types';
import { Badge, Card, DataError, EmptyRow, PageHeader, Stat, TABLE_CELL, TABLE_HEAD } from '@/components/ui';
import { Pagination } from '@/components/pagination';
import { FlashToast } from '@/components/flash-toast';
import { Icon } from '@/components/icon';
import { deleteContactMessage, updateContactMessage } from '@/lib/actions';
import { formatDateTime, formatNumber } from '@/lib/format';
import { PUBLIC_SITE_URL } from '@/lib/site';

export const metadata = { title: 'Messages' };
export const dynamic = 'force-dynamic';

const STATUS_LABEL: Record<ContactMessageStatus, string> = {
  NEW: 'Unread',
  READ: 'Read',
  ARCHIVED: 'Archived',
};

const STATUS_TONE: Record<ContactMessageStatus, 'amber' | 'green' | 'slate'> = {
  NEW: 'amber',
  READ: 'green',
  ARCHIVED: 'slate',
};

function excerpt(value: string, length = 110): string {
  const flat = value.replace(/\s+/g, ' ').trim();
  return flat.length > length ? `${flat.slice(0, length)}…` : flat;
}

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Record<string, string | undefined>;
}) {
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const search = (searchParams.search ?? '').trim();
  const statusParam = searchParams.status ?? '';
  const status: ContactMessageStatus | '' = ['NEW', 'READ', 'ARCHIVED'].includes(statusParam)
    ? (statusParam as ContactMessageStatus)
    : '';
  const selectedId = searchParams.id ?? '';

  const qs = new URLSearchParams({ page: String(page), pageSize: '25' });
  if (search) qs.set('search', search);
  if (status) qs.set('status', status);

  const listPath = `/messages?${qs.toString()}`;
  const currentPath = selectedId ? `${listPath}&id=${selectedId}` : listPath;

  const result = await loadPageData<ContactMessagesResponse>(`/admin/messages?${qs.toString()}`, currentPath);
  const detail = selectedId
    ? await loadPageData<ContactMessage>(`/admin/messages/${selectedId}`, currentPath)
    : null;

  const filters: Record<string, string> = {};
  if (search) filters.search = search;
  if (status) filters.status = status;

  const rowHref = (id: string) => {
    const params = new URLSearchParams(qs);
    params.set('id', id);
    return `/messages?${params.toString()}`;
  };

  const returnTo = currentPath;

  return (
    <main className="page">
      <FlashToast notice={searchParams.notice} error={searchParams.error} />

      <PageHeader
        eyebrow="Public website"
        title="Messages"
        description="Every enquiry sent through the contact form. Read it here, reply by email, archive what is handled and delete spam — actions are written to the audit log."
        actions={
          <a
            href={`${PUBLIC_SITE_URL}/contact`}
            target="_blank"
            rel="noreferrer"
            className="btn btn-secondary"
          >
            <Icon name="external" className="h-4 w-4" />
            Open contact page
          </a>
        }
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Unread"
          value={formatNumber(result.ok ? result.data.stats.unread : null)}
          note="Waiting for a first reply"
          emphasis
          icon={<Icon name="mail" className="h-4 w-4" />}
          tone="amber"
        />
        <Stat
          label="Last 7 days"
          value={formatNumber(result.ok ? result.data.stats.week : null)}
          note="New enquiries this week"
          icon={<Icon name="chart" className="h-4 w-4" />}
          tone="slate"
        />
        <Stat
          label="All time"
          value={formatNumber(result.ok ? result.data.stats.total : null)}
          note="Every message on record"
          icon={<Icon name="list" className="h-4 w-4" />}
        />
        <Stat
          label="Archived"
          value={formatNumber(result.ok ? result.data.stats.archived : null)}
          note="Handled and filed away"
          icon={<Icon name="check" className="h-4 w-4" />}
          tone="slate"
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,23rem)]">
        <Card padded={false}>
          <form method="GET" action="/messages" className="flex flex-wrap items-center gap-2 border-b border-line p-4">
            <input
              name="search"
              defaultValue={search}
              placeholder="Search name, email, business or text…"
              className="input w-full sm:w-72"
              aria-label="Search messages"
            />
            <select name="status" defaultValue={status} className="select" aria-label="Filter by status">
              <option value="">All messages</option>
              <option value="NEW">Unread</option>
              <option value="READ">Read</option>
              <option value="ARCHIVED">Archived</option>
            </select>
            <button type="submit" className="btn btn-primary">
              <Icon name="check" className="h-4 w-4" />
              Apply
            </button>
            {(search || status) && (
              <Link href="/messages" className="btn btn-ghost">
                Clear
              </Link>
            )}
            {result.ok && (
              <span className="ml-auto text-[11px] font-medium text-ink-muted">
                {formatNumber(result.data.total)} matching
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
                <table className="w-full min-w-[680px] border-collapse">
                  <thead>
                    <tr className="border-b border-line">
                      <th className={TABLE_HEAD}>From</th>
                      <th className={TABLE_HEAD}>Message</th>
                      <th className={TABLE_HEAD}>Status</th>
                      <th className={TABLE_HEAD}>Received</th>
                      <th className={`${TABLE_HEAD} text-right`}>Open</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line/70">
                    {result.data.messages.length === 0 ? (
                      <EmptyRow colSpan={5}>
                        No messages match this filter. New contact form enquiries land here automatically.
                      </EmptyRow>
                    ) : (
                      result.data.messages.map((item) => {
                        const active = item.id === selectedId;
                        return (
                          <tr
                            key={item.id}
                            className={`transition ${active ? 'bg-brand-mist' : 'hover:bg-brand-mist/60'}`}
                          >
                            <td className={TABLE_CELL}>
                              <Link href={rowHref(item.id)} className="block min-w-0">
                                <span
                                  className={`block truncate text-sm ${
                                    item.status === 'NEW' ? 'font-semibold text-ink' : 'font-medium text-ink'
                                  }`}
                                >
                                  {item.name}
                                </span>
                                <span className="mt-0.5 block truncate text-xs text-ink-muted">{item.email}</span>
                              </Link>
                            </td>
                            <td className={`${TABLE_CELL} max-w-[22rem]`}>
                              <Link href={rowHref(item.id)} className="block truncate text-xs text-ink-soft">
                                {excerpt(item.message)}
                              </Link>
                            </td>
                            <td className={TABLE_CELL}>
                              <Badge tone={STATUS_TONE[item.status]}>{STATUS_LABEL[item.status]}</Badge>
                            </td>
                            <td className={TABLE_CELL}>
                              <span className="whitespace-nowrap text-xs text-ink-muted">
                                {formatDateTime(item.createdAt)}
                              </span>
                            </td>
                            <td className={`${TABLE_CELL} text-right`}>
                              <Link href={rowHref(item.id)} className="btn btn-secondary btn-xs">
                                <Icon name="arrow" className="h-3.5 w-3.5" />
                                Open
                              </Link>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-line px-4 py-3">
                <Pagination
                  basePath="/messages"
                  params={filters}
                  page={result.data.page}
                  pageSize={result.data.pageSize}
                  total={result.data.total}
                  totalPages={result.data.totalPages}
                />
              </div>
            </>
          )}
        </Card>

        <div className="xl:sticky xl:top-24 xl:self-start">
          {!selectedId ? (
            <Card>
              <div className="flex flex-col items-center gap-3 py-10 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
                  <Icon name="mail" className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Select a message</p>
                  <p className="mx-auto mt-1 max-w-[16rem] text-xs leading-5 text-ink-muted">
                    Open a row to read the full enquiry and reply, archive or delete it.
                  </p>
                </div>
              </div>
            </Card>
          ) : !detail || !detail.ok ? (
            <Card>
              <DataError
                message={detail && !detail.ok ? detail.message : 'Could not load this message.'}
              />
              <Link href={listPath} className="btn btn-ghost mt-3">
                Close
              </Link>
            </Card>
          ) : (
            <Card padded={false}>
              <div className="flex items-start justify-between gap-3 border-b border-line p-5">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">
                    Message
                  </p>
                  <h2 className="mt-1 truncate text-base font-semibold text-ink">{detail.data.name}</h2>
                  <a
                    href={`mailto:${detail.data.email}`}
                    className="mt-0.5 block truncate text-xs text-brand-700 hover:underline"
                  >
                    {detail.data.email}
                  </a>
                </div>
                <Badge tone={STATUS_TONE[detail.data.status]}>{STATUS_LABEL[detail.data.status]}</Badge>
              </div>

              <div className="space-y-3 p-5">
                <dl className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                      Business
                    </dt>
                    <dd className="mt-0.5 break-words text-ink">{detail.data.business ?? '—'}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                      Received
                    </dt>
                    <dd className="mt-0.5 text-ink">{formatDateTime(detail.data.createdAt)}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                      Source
                    </dt>
                    <dd className="mt-0.5 text-ink">{detail.data.source ?? 'contact form'}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                      Read at
                    </dt>
                    <dd className="mt-0.5 text-ink">
                      {detail.data.readAt ? formatDateTime(detail.data.readAt) : 'Not read yet'}
                    </dd>
                  </div>
                </dl>

                <div className="rounded-2xl border border-line bg-brand-mist/60 p-4">
                  <p className="whitespace-pre-line break-words text-sm leading-6 text-ink-soft">
                    {detail.data.message}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-line p-4">
                <a
                  href={`mailto:${detail.data.email}?subject=${encodeURIComponent('Re: Your message to Yene Verify')}`}
                  className="btn btn-primary btn-xs"
                >
                  <Icon name="mail" className="h-3.5 w-3.5" />
                  Reply by email
                </a>

                <form action={updateContactMessage} className="inline-flex">
                  <input type="hidden" name="messageId" value={detail.data.id} />
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <input
                    type="hidden"
                    name="status"
                    value={detail.data.status === 'ARCHIVED' ? 'NEW' : 'ARCHIVED'}
                  />
                  <button type="submit" className="btn btn-secondary btn-xs">
                    <Icon name={detail.data.status === 'ARCHIVED' ? 'bell' : 'check'} className="h-3.5 w-3.5" />
                    {detail.data.status === 'ARCHIVED' ? 'Restore' : 'Archive'}
                  </button>
                </form>

                <form action={updateContactMessage} className="inline-flex">
                  <input type="hidden" name="messageId" value={detail.data.id} />
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <input
                    type="hidden"
                    name="status"
                    value={detail.data.status === 'NEW' ? 'READ' : 'NEW'}
                  />
                  <button type="submit" className="btn btn-ghost btn-xs">
                    <Icon name="edit" className="h-3.5 w-3.5" />
                    {detail.data.status === 'NEW' ? 'Mark read' : 'Mark unread'}
                  </button>
                </form>

                <form action={deleteContactMessage} className="ml-auto inline-flex">
                  <input type="hidden" name="messageId" value={detail.data.id} />
                  <input type="hidden" name="returnTo" value={returnTo} />
                  <button type="submit" className="btn btn-danger btn-xs">
                    <Icon name="trash" className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </form>
              </div>
            </Card>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-line bg-white/70 px-4 py-3 text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <Icon name="globe" className="h-3.5 w-3.5 text-brand-600" />
              Endpoint: <code className="font-mono text-ink-soft">POST /api/v1/contact</code>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon name="shield" className="h-3.5 w-3.5 text-brand-600" />
              5 messages per IP per hour
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}
