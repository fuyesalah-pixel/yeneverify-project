// Proxies the Payment Control detail for one merchant to the backend.
// The browser never holds the access token: this handler reads it from the
// httpOnly cookie and forwards it to the admin API.

import { cookies } from 'next/headers';
import { apiErrorMessage, BACKEND_API_URL, SESSION_COOKIE } from '@/lib/api';
import { refreshAdminSession } from '@/lib/backend';

export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  { params }: { params: { merchantId: string } },
) {
  if (!UUID.test(params.merchantId)) {
    return new Response('Merchant not found', { status: 404 });
  }

  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) {
    return new Response('Unauthorized', { status: 401 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(
      `${BACKEND_API_URL}/admin/payments/control/${params.merchantId}`,
      {
        headers: { authorization: `Bearer ${token}`, accept: 'application/json' },
        cache: 'no-store',
      },
    );
  } catch {
    return new Response('Receipt unavailable', { status: 502 });
  }

  if (!upstream.ok) {
    return new Response('Merchant not found', { status: upstream.status || 502 });
  }

  const payload = await upstream.json().catch(() => null);
  return Response.json(payload ?? { ok: false, message: 'No data returned.' });
}
