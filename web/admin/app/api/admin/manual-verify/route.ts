// Runs an admin's manual reference check against the backend.
//
// The browser never holds the access token: this handler reads it from the
// httpOnly cookie, rotates it once on a 401 (route handlers may write
// cookies), and returns the backend payload as JSON.

import { cookies } from 'next/headers';
import { apiErrorMessage, BACKEND_API_URL, SESSION_COOKIE } from '@/lib/api';
import { refreshAdminSession } from '@/lib/backend';

export const dynamic = 'force-dynamic';

function callBackend(body: unknown, token: string | null): Promise<Response> {
  return fetch(`${BACKEND_API_URL}/admin/verify-manual`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, message: 'Invalid request body.' }, { status: 400 });
  }

  try {
    let upstream = await callBackend(body, cookies().get(SESSION_COOKIE)?.value ?? null);

    if (upstream.status === 401 && (await refreshAdminSession())) {
      upstream = await callBackend(body, cookies().get(SESSION_COOKIE)?.value ?? null);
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

    // The API wraps successful responses as { success, data, meta }.
    return Response.json({ ok: true, data: payload?.data ?? payload });
  } catch {
    return Response.json(
      { ok: false, message: 'Cannot reach the admin API. Please try again.' },
      { status: 502 },
    );
  }
}
