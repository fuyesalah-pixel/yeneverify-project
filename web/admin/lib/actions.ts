'use server';

// Server actions for the admin console. Each one posts to the backend with the
// admin's own token, then redirects back to the page that submitted the form
// with a flash message, so the UI stays fully server-rendered.

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { mutate, safeReturnPath, withMessage } from './backend';
import type { BlockFingerprintResult, CreditAdjustmentResult } from './types';

const STATUS_MESSAGES: Record<string, string> = {
  SUSPEND: 'Account suspended and sessions revoked.',
  BAN: 'Account banned and sessions revoked.',
  REACTIVATE: 'Account reactivated.',
};

export async function changeUserStatus(formData: FormData): Promise<void> {
  const userId = String(formData.get('userId') ?? '');
  const action = String(formData.get('action') ?? '');
  const reason = String(formData.get('reason') ?? '').trim();
  const returnTo = safeReturnPath(formData.get('returnTo'), `/users/${userId}`);

  if (!STATUS_MESSAGES[action]) {
    redirect(withMessage(returnTo, 'error', 'Unknown status action.'));
  }

  const result = await mutate<{ changed: boolean; status: string }>(
    `/admin/users/${userId}/status`,
    { action, ...(reason ? { reason } : {}) },
    'PATCH',
  );

  if (!result.ok) {
    redirect(withMessage(returnTo, 'error', result.message));
  }

  revalidatePath(`/users/${userId}`);
  revalidatePath('/users');
  redirect(
    withMessage(returnTo, 'notice', result.data.changed ? STATUS_MESSAGES[action] : 'Status already set.'),
  );
}

export async function resetUserPin(formData: FormData): Promise<void> {
  const userId = String(formData.get('userId') ?? '');
  const returnTo = safeReturnPath(formData.get('returnTo'), `/users/${userId}`);

  const result = await mutate<{ pinSet: boolean; sessionsRevoked: number }>(
    `/admin/users/${userId}/pin/reset`,
    {},
  );

  if (!result.ok) {
    redirect(withMessage(returnTo, 'error', result.message));
  }

  revalidatePath(`/users/${userId}`);
  redirect(
    withMessage(
      returnTo,
      'notice',
      `PIN cleared. ${result.data.sessionsRevoked} session(s) revoked.`,
    ),
  );
}

export async function revokeUserDevice(formData: FormData): Promise<void> {
  const userId = String(formData.get('userId') ?? '');
  const deviceId = String(formData.get('deviceId') ?? '');
  const returnTo = safeReturnPath(formData.get('returnTo'), `/users/${userId}`);

  const result = await mutate<{ revoked: boolean; sessionsRevoked: number }>(
    `/admin/users/${userId}/devices/${deviceId}/revoke`,
    {},
  );

  if (!result.ok) {
    redirect(withMessage(returnTo, 'error', result.message));
  }

  revalidatePath(`/users/${userId}`);
  redirect(
    withMessage(
      returnTo,
      'notice',
      result.data.revoked
        ? `Device revoked. ${result.data.sessionsRevoked} session(s) closed.`
        : 'Device was already revoked.',
    ),
  );
}

export async function adjustUserCredits(formData: FormData): Promise<void> {
  const userId = String(formData.get('userId') ?? '');
  const direction = String(formData.get('direction') ?? 'add');
  const reason = String(formData.get('reason') ?? '').trim();
  const rawAmount = String(formData.get('amount') ?? '').trim();
  const returnTo = safeReturnPath(formData.get('returnTo'), `/users/${userId}`);

  const magnitude = Number(rawAmount);
  if (!Number.isFinite(magnitude) || !Number.isInteger(magnitude) || magnitude <= 0) {
    redirect(withMessage(returnTo, 'error', 'Enter a whole number of credits greater than zero.'));
  }
  if (reason.length < 3) {
    redirect(withMessage(returnTo, 'error', 'Give a reason of at least 3 characters.'));
  }
  if (!userId) {
    redirect(withMessage(returnTo, 'error', 'No user selected.'));
  }

  const signed = direction === 'remove' ? -magnitude : magnitude;

  const result = await mutate<CreditAdjustmentResult & { userId: string }>(
    `/admin/users/${userId}/credits`,
    { amount: signed, reason },
  );

  if (!result.ok) {
    redirect(withMessage(returnTo, 'error', result.message));
  }

  revalidatePath(`/users/${userId}`);
  revalidatePath('/users');
  revalidatePath('/reports');

  const summary = `${signed > 0 ? 'Added' : 'Removed'} ${Math.abs(signed)} credit(s) â€” balance now ${Number(result.data.newBalance).toLocaleString('en-GB')}.`;
  redirect(withMessage(returnTo, 'notice', summary));
}

const ROLE_LABELS: Record<string, string> = {
  MERCHANT: 'Merchant',
  SUB_MERCHANT: 'Sub-merchant',
};

export async function changeUserRole(formData: FormData): Promise<void> {
  const userId = String(formData.get('userId') ?? '');
  const role = String(formData.get('role') ?? '');
  const reason = String(formData.get('reason') ?? '').trim();
  const returnTo = safeReturnPath(formData.get('returnTo'), `/users/${userId}`);

  if (!ROLE_LABELS[role]) {
    redirect(withMessage(returnTo, 'error', 'Unknown role.'));
  }

  const result = await mutate<{ changed: boolean; role: string }>(
    `/admin/users/${userId}/role`,
    { role, ...(reason ? { reason } : {}) },
    'PATCH',
  );

  if (!result.ok) {
    redirect(withMessage(returnTo, 'error', result.message));
  }

  revalidatePath(`/users/${userId}`);
  revalidatePath('/users');
  redirect(
    withMessage(
      returnTo,
      'notice',
      result.data.changed ? `Role changed to ${ROLE_LABELS[result.data.role]}.` : 'Role already set.',
    ),
  );
}

export async function adjustCredits(formData: FormData): Promise<void> {  const merchantId = String(formData.get('merchantId') ?? '');
  const direction = String(formData.get('direction') ?? 'add');
  const reason = String(formData.get('reason') ?? '').trim();
  const rawAmount = String(formData.get('amount') ?? '').trim();
  const returnTo = safeReturnPath(formData.get('returnTo'), '/credits');

  const magnitude = Number(rawAmount);
  if (!Number.isFinite(magnitude) || !Number.isInteger(magnitude) || magnitude <= 0) {
    redirect(withMessage(returnTo, 'error', 'Enter a whole number of credits greater than zero.'));
  }
  if (reason.length < 3) {
    redirect(withMessage(returnTo, 'error', 'Give a reason of at least 3 characters.'));
  }
  if (!merchantId) {
    redirect(withMessage(returnTo, 'error', 'No merchant selected.'));
  }

  const signed = direction === 'remove' ? -magnitude : magnitude;

  const result = await mutate<CreditAdjustmentResult>('/admin/credits/adjustments', {
    merchantId,
    amount: signed,
    reason,
  });

  if (!result.ok) {
    redirect(withMessage(returnTo, 'error', result.message));
  }

  revalidatePath('/credits');
  revalidatePath('/credits/adjust');
  revalidatePath(`/users`);

  const summary = `${signed > 0 ? 'Added' : 'Removed'} ${Math.abs(signed)} credit(s) â€” balance now ${result.data.newBalance}.`;
  const destination = returnTo.includes('/credits/adjust')
    ? withMessage(
        withMessage(returnTo, 'notice', summary),
        'done',
        result.data.ledgerTxId,
      )
    : withMessage(returnTo, 'notice', summary);

  redirect(destination);
}

// â”€â”€ Phase C: broadcast notifications â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const BROADCAST_TYPES = ['info', 'warning', 'system'] as const;

export async function sendNotification(formData: FormData): Promise<void> {
  const returnTo = safeReturnPath(formData.get('returnTo'), '/notifications');
  const targetType = String(formData.get('targetType') ?? '');
  const role = String(formData.get('role') ?? '');
  const userId = String(formData.get('userId') ?? '');
  const title = String(formData.get('title') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();
  const type = String(formData.get('type') ?? 'info');

  if (!['ALL', 'ROLE', 'USER'].includes(targetType)) {
    redirect(withMessage(returnTo, 'error', 'Choose who should receive this notification.'));
  }
  if (targetType === 'ROLE' && !['MERCHANT', 'SUB_MERCHANT'].includes(role)) {
    redirect(withMessage(returnTo, 'error', 'Choose a role for a role-targeted notification.'));
  }
  if (targetType === 'USER' && !userId) {
    redirect(withMessage(returnTo, 'error', 'Search for and select a user first.'));
  }
  if (title.length < 3 || body.length < 3) {
    redirect(withMessage(returnTo, 'error', 'A title and message of at least 3 characters are required.'));
  }
  if (!BROADCAST_TYPES.includes(type as (typeof BROADCAST_TYPES)[number])) {
    redirect(withMessage(returnTo, 'error', 'Unknown notification type.'));
  }

  const result = await mutate<{
    id: string;
    recipientCount: number;
    rowsWritten: number;
    targetLabel: string;
  }>('/admin/notifications/send', {
    targetType,
    ...(targetType === 'ROLE' ? { role } : {}),
    ...(targetType === 'USER' ? { userId } : {}),
    title,
    body,
    type,
  });

  if (!result.ok) {
    redirect(withMessage(returnTo, 'error', result.message));
  }

  revalidatePath('/notifications');
  const { targetLabel, rowsWritten, recipientCount } = result.data;
  const summary =
    rowsWritten === recipientCount
      ? `Sent to ${rowsWritten} recipient(s) â€” ${targetLabel}.`
      : `Sent to ${rowsWritten} of ${recipientCount} recipient(s) â€” ${targetLabel}. The rest failed and are logged.`;
  redirect(withMessage(returnTo, 'notice', summary));
}

// â”€â”€ Phase C: verification review â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export async function reviewVerificationDecision(formData: FormData): Promise<void> {
  const verificationId = String(formData.get('verificationId') ?? '');
  const decision = String(formData.get('decision') ?? '');
  const note = String(formData.get('note') ?? '').trim();
  const returnTo = safeReturnPath(formData.get('returnTo'), '/review-queue');

  if (decision !== 'APPROVE' && decision !== 'REJECT') {
    redirect(withMessage(returnTo, 'error', 'Unknown review decision.'));
  }
  if (note.length < 3) {
    redirect(withMessage(returnTo, 'error', 'A note of at least 3 characters is required.'));
  }

  const result = await mutate<{ id: string; status: string }>(
    `/admin/verifications/${verificationId}/review`,
    { decision, note },
  );

  if (!result.ok) {
    redirect(withMessage(returnTo, 'error', result.message));
  }

  revalidatePath('/review-queue');
  revalidatePath(`/review-queue/${verificationId}`);
  revalidatePath('/dashboard');
  revalidatePath('/fraud');

  redirect(
    withMessage(
      '/review-queue',
      'notice',
      decision === 'APPROVE'
        ? 'Verification approved as VERIFIED.'
        : 'Verification rejected as FAKE.',
    ),
  );
}

// â”€â”€ Phase D: fraud â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

// â”€â”€ Public website leads â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export async function removeWaitlistLead(formData: FormData): Promise<void> {
  const id = String(formData.get('leadId') ?? '').trim();
  const returnTo = safeReturnPath(formData.get('returnTo'), '/website');

  if (!id) {
    redirect(withMessage(returnTo, 'error', 'No lead selected.'));
  }

  const result = await mutate<{ removed: boolean; id: string }>(`/admin/waitlist/${id}`, undefined, 'DELETE');

  if (!result.ok) {
    redirect(withMessage(returnTo, 'error', result.message));
  }

  revalidatePath('/website');
  redirect(withMessage(returnTo, 'notice', 'Lead removed from the launch waitlist.'));
}

const MESSAGE_STATUS_MESSAGES: Record<string, string> = {
  NEW: 'Message marked as unread.',
  READ: 'Message marked as read.',
  ARCHIVED: 'Message archived.',
};

export async function updateContactMessage(formData: FormData): Promise<void> {
  const id = String(formData.get('messageId') ?? '').trim();
  const status = String(formData.get('status') ?? '');
  const returnTo = safeReturnPath(formData.get('returnTo'), '/messages');

  if (!MESSAGE_STATUS_MESSAGES[status]) {
    redirect(withMessage(returnTo, 'error', 'Unknown message status.'));
  }

  const result = await mutate<{ id: string; status: string }>(
    `/admin/messages/${id}`,
    { status },
    'PATCH',
  );

  if (!result.ok) {
    redirect(withMessage(returnTo, 'error', result.message));
  }

  revalidatePath('/messages');
  redirect(withMessage(returnTo, 'notice', MESSAGE_STATUS_MESSAGES[status]));
}

export async function deleteContactMessage(formData: FormData): Promise<void> {
  const id = String(formData.get('messageId') ?? '').trim();
  const returnTo = safeReturnPath(formData.get('returnTo'), '/messages');

  if (!id) {
    redirect(withMessage(returnTo, 'error', 'No message selected.'));
  }

  const result = await mutate<{ removed: boolean; id: string }>(
    `/admin/messages/${id}`,
    undefined,
    'DELETE',
  );

  if (!result.ok) {
    redirect(withMessage(returnTo, 'error', result.message));
  }

  revalidatePath('/messages');
  redirect(withMessage('/messages', 'notice', 'Message deleted.'));
}

const FINGERPRINT = /^[0-9a-f]{64}$/i;

export async function blockReceiptFingerprint(formData: FormData): Promise<void> {
  const fingerprint = String(formData.get('fingerprint') ?? '').trim();
  const returnTo = safeReturnPath(formData.get('returnTo'), '/fraud');

  if (!FINGERPRINT.test(fingerprint)) {
    redirect(withMessage(returnTo, 'error', 'Unknown receipt fingerprint.'));
  }

  const result = await mutate<BlockFingerprintResult>(
    `/admin/fraud/duplicates/${fingerprint.toLowerCase()}/block`,
    {},
  );

  if (!result.ok) {
    redirect(withMessage(returnTo, 'error', result.message));
  }

  revalidatePath('/fraud');
  redirect(
    withMessage(
      returnTo,
      'notice',
      result.data.alreadyBlocked
        ? 'That fingerprint was already blocked.'
        : 'Fingerprint blocked â€” future verifications of this receipt will be rejected as FAKE.',
    ),
  );
}

export async function updateFeatureFlag(formData: FormData): Promise<void> {
  const key = String(formData.get('key') ?? '').trim();
  const enabled = String(formData.get('enabled') ?? '') === 'true';
  const returnTo = safeReturnPath(formData.get('returnTo'), '/settings');

  if (!key) {
    redirect(withMessage(returnTo, 'error', 'Unknown feature flag.'));
  }

  const result = await mutate<{ flag: { key: string; enabled: boolean } }>(
    '/admin/config/flags',
    { key, enabled },
    'PATCH',
  );

  if (!result.ok) {
    redirect(withMessage(returnTo, 'error', result.message));
  }

  revalidatePath('/settings');
  redirect(withMessage(returnTo, 'notice', `Saved ${key} â€” now ${enabled ? 'enabled' : 'disabled'}.`));
}

export async function updatePaymentInstructions(formData: FormData): Promise<void> {
  const returnTo = safeReturnPath(formData.get('returnTo'), '/settings');
  const payload = {
    accountName: String(formData.get('accountName') ?? '').trim(),
    cbeAccountNumber: String(formData.get('cbeAccountNumber') ?? '').trim(),
    telebirrPhoneNumber: String(formData.get('telebirrPhoneNumber') ?? '').trim(),
    instructionsNote: String(formData.get('instructionsNote') ?? '').trim(),
  };

  const result = await mutate<{ source: string }>('/admin/config/payments', payload, 'PATCH');

  if (!result.ok) {
    redirect(withMessage(returnTo, 'error', result.message));
  }

  revalidatePath('/settings');
  redirect(
    withMessage(
      returnTo,
      'notice',
      'Payment instructions saved â€” merchants see the new destinations on their next billing session.',
    ),
  );
}


export async function updateAppVersionPolicy(formData: FormData): Promise<void> {
  const returnTo = safeReturnPath(formData.get('returnTo'), '/settings');

  const readPlatform = (prefix: 'android' | 'ios') => ({
    latestVersion: String(formData.get(prefix + '_latestVersion') ?? '').trim(),
    minSupportedVersion: String(formData.get(prefix + '_minSupportedVersion') ?? '').trim(),
    latestBuildNumber: Number(String(formData.get(prefix + '_latestBuildNumber') ?? '0').trim() || '0'),
    minSupportedBuildNumber: Number(String(formData.get(prefix + '_minSupportedBuildNumber') ?? '0').trim() || '0'),
    updateUrl: String(formData.get(prefix + '_updateUrl') ?? '').trim(),
    releaseNotes: String(formData.get(prefix + '_releaseNotes') ?? '').trim(),
    releaseNotesAm: String(formData.get(prefix + '_releaseNotesAm') ?? '').trim(),
    updateMode: String(formData.get(prefix + '_updateMode') ?? 'optional').trim(),
    enabled: String(formData.get(prefix + '_enabled') ?? '') === 'true',
  });

  const payload = {
    android: readPlatform('android'),
    ios: readPlatform('ios'),
  };

  const result = await mutate('/admin/config/app-version', payload, 'PATCH');
  if (!result.ok) {
    redirect(withMessage(returnTo, 'error', result.message));
  }

  revalidatePath('/settings');
  redirect(
    withMessage(
      returnTo,
      'notice',
      'App version policy saved. Mobile clients will see the new update rule on their next launch.',
    ),
  );
}


export async function createAgent(formData: FormData): Promise<void> {
  const returnTo = safeReturnPath(formData.get('returnTo'), '/agents');
  const name = String(formData.get('name') ?? '').trim();
  const code = String(formData.get('code') ?? '').trim().toUpperCase();
  const phone = String(formData.get('phone') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const notes = String(formData.get('notes') ?? '').trim();

  if (!name || !code) {
    redirect(withMessage(returnTo, 'error', 'Name and code are required.'));
  }

  const result = await mutate('/admin/agents', {
    name,
    code,
    phone: phone || undefined,
    email: email || undefined,
    notes: notes || undefined,
    isActive: true,
  });

  if (!result.ok) {
    redirect(withMessage(returnTo, 'error', result.message));
  }

  revalidatePath('/agents');
  redirect(withMessage(returnTo, 'notice', `Agent ${code} created.`));
}



export async function updateAgent(formData: FormData): Promise<void> {
  const agentId = String(formData.get('agentId') ?? '').trim();
  const returnTo = safeReturnPath(formData.get('returnTo'), '/agents');
  const name = String(formData.get('name') ?? '').trim();
  const code = String(formData.get('code') ?? '').trim().toUpperCase();
  const phone = String(formData.get('phone') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const notes = String(formData.get('notes') ?? '').trim();
  const isActiveRaw = String(formData.get('isActive') ?? '').trim();

  if (!agentId) redirect(withMessage(returnTo, 'error', 'Missing agent id.'));
  if (!name || !code) redirect(withMessage(returnTo, 'error', 'Name and code are required.'));

  const payload: Record<string, unknown> = {
    name,
    code,
    phone: phone || null,
    email: email || null,
    notes: notes || null,
  };
  if (isActiveRaw === 'true') payload.isActive = true;
  if (isActiveRaw === 'false') payload.isActive = false;

  const result = await mutate(`/admin/agents/${agentId}`, payload, 'PATCH');
  if (!result.ok) redirect(withMessage(returnTo, 'error', result.message));

  revalidatePath('/agents');
  redirect(withMessage(returnTo, 'notice', `Agent ${code} updated.`));
}

export async function toggleAgentActive(formData: FormData): Promise<void> {
  const agentId = String(formData.get('agentId') ?? '').trim();
  const returnTo = safeReturnPath(formData.get('returnTo'), '/agents');
  const next = String(formData.get('next') ?? '').trim();
  if (!agentId || (next !== 'true' && next !== 'false')) {
    redirect(withMessage(returnTo, 'error', 'Invalid agent action.'));
  }
  const result = await mutate(`/admin/agents/${agentId}`, { isActive: next === 'true' }, 'PATCH');
  if (!result.ok) redirect(withMessage(returnTo, 'error', result.message));
  revalidatePath('/agents');
  redirect(withMessage(returnTo, 'notice', next === 'true' ? 'Agent activated.' : 'Agent deactivated.'));
}
