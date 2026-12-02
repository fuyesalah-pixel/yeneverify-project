// Proxies the Payment Control list to the backend.
// The browser never holds the access token: this handler reads it from the
// httpOnly cookie and forwards it to the admin API.

import { cookies } from 'next/headers';
import { apiErrorMessage, BACKEND_API_URL, SESSION_COOKIE } from '@/lib/api';
import { refreshAdminSession } from '@/lib/backend';

export const dynamic = 'force-dynamic';

function callBackend(qs: string, token: string | null): Promise<Response> {
  return fetch(`${BACKEND_API_URL}/admin/payments/control?${qs}`, {
    headers: {
      accept: 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    cache: 'no-store',
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  try {
    let upstream = await callBackend(searchParams.toString(), cookies().get(SESSION_COOKIE)?.value ?? null);

    if (upstream.status === 401 && (await refreshAdminSession())) {
      upstream = await callBackend(searchParams.toString(), cookies().get(SESSION_COOKIE)?.value ?? null);
    }

    const payload = await upstream.json().catch(() => null);

    if (!upstream.ok) {
      return Response.json(
        {
          ok: false,
          message: apiErrorMessage(payload, `The admin API returned ${upstream.status}.`),
        },
        { status: upstream.status },
      );
    }

    return Response.json({ ok: true, data: payload });
  } catch {
    return Response.json(
      { ok: false, message: 'Cannot reach the admin API. Please try again.' },
      { status: 502 },
    );
  }
}
