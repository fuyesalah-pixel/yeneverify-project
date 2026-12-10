import { NextResponse } from 'next/server';
import { apiCall } from '@/lib/backend';
import type { WaitlistLead, WaitlistResponse } from '@/lib/types';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 100;
const MAX_PAGES = 100;

function cell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

/** Streams every waitlist lead as CSV, page by page, using the admin session cookie. */
export async function GET() {
  const leads: WaitlistLead[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const result = await apiCall<WaitlistResponse>(
      `/admin/waitlist?page=${page}&pageSize=${PAGE_SIZE}`,
    );
    if (!result.ok) {
      return NextResponse.json({ message: result.message }, { status: 502 });
    }
    leads.push(...result.data.leads);
    totalPages = result.data.totalPages;
    page += 1;
  } while (page <= totalPages && page <= MAX_PAGES);

  const rows = [
    ['email', 'source', 'joined_at_utc'],
    ...leads.map((lead) => [lead.email, lead.source ?? 'website', lead.createdAt]),
  ];
  const csv = rows.map((row) => row.map(cell).join(',')).join('\r\n');
  const stamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="yene-verify-waitlist-${stamp}.csv"`,
      'cache-control': 'no-store',
    },
  });
}
