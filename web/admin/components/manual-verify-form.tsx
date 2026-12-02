'use client';

// Admin manual verification console.
//
// The admin supplies the reference (typed or pasted from a reported
// receipt); the reference runs through the live bank adapters and the
// result is rendered with the same amber/red/green verdict language the
// mobile app uses. The access token never reaches this component — the
// call goes through /api/admin/manual-verify.

import * as React from 'react';
import { Button } from '@/components/shadcn/button';
import { Badge, Card, Field, statusTone } from '@/components/ui';
import { formatDateTime, formatMoneyMinor } from '@/lib/format';
import type { ManualVerifyResult, FindByReferenceResult } from '@/lib/types';

const BANKS: Array<{ value: string; label: string; short: string }> = [
  { value: 'CBE', label: 'Commercial Bank of Ethiopia (CBE)', short: 'CBE' },
  { value: 'TELEBIRR', label: 'Telebirr (Ethio Telecom)', short: 'Telebirr' },
  { value: 'AWASH', label: 'Awash Bank', short: 'Awash' },
  { value: 'DASHEN', label: 'Dashen Bank', short: 'Dashen' },
  { value: 'ABYSSINIA', label: 'Bank of Abyssinia', short: 'Abyssinia' },
  { value: 'MPESA', label: 'M-Pesa (Safaricom Ethiopia)', short: 'M-Pesa' },
  { value: 'ZEMEN', label: 'Zemen Bank', short: 'Zemen' },
];

const INPUT =
  'h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand';

type ApiResponse = { ok: true; data: ManualVerifyResult } | { ok: false; message: string };

const VERDICT_COPY: Record<ManualVerifyResult['verdict'], string> = {
  VERIFIED: 'The bank returned this receipt.',
  FAKE: 'The bank has no receipt for this reference.',
  ERROR: 'The bank could not answer. This is not a verdict.',
};

function VerdictBanner({ result }: { result: ManualVerifyResult }) {
  const tone = statusTone(result.verdict);
  const shell =
    tone === 'green'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
      : tone === 'amber'
        ? 'border-amber-200 bg-amber-50 text-amber-900'
        : 'border-red-200 bg-red-50 text-red-900';

  return (
    <div className={`rounded-2xl border px-4 py-3 ${shell}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Badge tone={tone}>{result.verdict}</Badge>
          <span className="text-xs opacity-80">{VERDICT_COPY[result.verdict]}</span>
        </div>
        <span className="text-[11px] opacity-70">
          {result.durationMs} ms
          {result.attempts !== null ? ` · ${result.attempts} attempt(s)` : ''}
        </span>
      </div>

      {result.verdict === 'VERIFIED' && (
        <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Field label="Amount" value={formatMoneyMinor(result.amountMinor, result.currency ?? 'ETB')} />
          <Field label="Paid at" value={formatDateTime(result.paidAt)} />
          <Field label="Sender" value={result.senderName ?? '—'} />
          <Field label="Receiver" value={result.receiverName ?? '—'} />
        </dl>
      )}

      {result.verdict !== 'VERIFIED' && (
        <div className="mt-2 space-y-0.5">
          <p className="text-sm font-medium">{result.errorMessage ?? 'No verdict was returned.'}</p>
          <p className="font-mono text-[11px] opacity-70">
            {result.errorCode ?? '—'}
            {result.retryable ? ' · retryable' : ''}
          </p>
        </div>
      )}

      {result.variantUsed && (
        <p className="mt-2 rounded-lg bg-white/70 px-3 py-2 text-xs">
          Confusable-character match: <span className="font-mono">{result.referenceNormalized}</span> was
          not found, but <span className="font-mono font-semibold">{result.matchedReference}</span>{' '}
          verified. The reference on the receipt was misread.
        </p>
      )}
      {!result.variantUsed && result.triedVariants.length > 0 && (
        <p className="mt-2 text-xs opacity-70">
          {result.triedVariants.length} variant spelling(s) tried:{' '}
          <span className="font-mono">{result.triedVariants.join(', ')}</span>
        </p>
      )}
      {result.shapeWarning && (
        <p className="mt-2 rounded-lg bg-white/70 px-3 py-2 text-xs font-medium">
          {result.shapeWarning}
        </p>
      )}
    </div>
  );
}

export function ManualVerifyForm({
  defaults,
}: {
  defaults: { reference?: string; bank?: string; verificationId?: string };
}) {
  const initialBank = BANKS.some((bank) => bank.value === defaults.bank)
    ? (defaults.bank as string)
    : 'TELEBIRR';

  const [reference, setReference] = React.useState(defaults.reference ?? '');
  const [bank, setBank] = React.useState(initialBank);
  const [accountSuffix, setAccountSuffix] = React.useState('');
  const [verificationId, setVerificationId] = React.useState(defaults.verificationId ?? '');
  const [result, setResult] = React.useState<ManualVerifyResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  // ── Find image by reference ───────────────────────────────────────────
  const [findByRef, setFindByRef] = React.useState<FindByReferenceResult | null>(null);
  const [findPending, setFindPending] = React.useState(false);
  const [findError, setFindError] = React.useState<string | null>(null);

  const bankLabel = BANKS.find((entry) => entry.value === bank)?.short ?? bank;
  const needsSuffix = bank === 'CBE' || bank === 'ABYSSINIA' || bank === 'AWASH';

  async function copyReference() {
    const value = reference.trim();
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setError('Clipboard is blocked in this browser — select the reference and copy it manually.');
    }
  }

  async function findImageByReference() {
    const value = reference.trim();
    if (value.length < 4) {
      setFindError('Enter a reference number to search.');
      return;
    }
    setFindPending(true);
    setFindError(null);
    setFindByRef(null);
    try {
      const response = await fetch('/api/admin/verifications/find-by-reference', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          reference: value,
          ...(bank ? { bankCode: bank } : {}),
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!payload || !payload.ok) {
        setFindError(payload && 'message' in payload ? payload.message : 'Search failed.');
        return;
      }
      setFindByRef(payload.data);
    } catch {
      setFindError('Cannot reach the admin API. Please try again.');
    } finally {
      setFindPending(false);
    }
  }

  function selectFinding(finding: FindByReferenceResult['verifications'][number]) {
    setReference(finding.bankReference ?? '');
    setBank(finding.bankCode ?? 'TELEBIRR');
    setVerificationId(finding.id);
    setFindByRef(null);
    setFindError(null);
    setResult(null);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const value = reference.trim();
    if (value.length < 4) {
      setError('Enter the reference number from the receipt.');
      return;
    }

    setPending(true);
    setError(null);

    try {
      const response = await fetch('/api/admin/manual-verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          reference: value,
          bankCode: bank,
          ...(verificationId ? { verificationId } : {}),
          ...(accountSuffix.trim() ? { accountSuffix: accountSuffix.trim() } : {}),
        }),
      });
      const payload = (await response.json().catch(() => null)) as ApiResponse | null;

      if (!payload || !payload.ok) {
        setResult(null);
        setError(payload && 'message' in payload ? payload.message : 'Verification failed.');
        return;
      }

      setResult(payload.data);
    } catch {
      setResult(null);
      setError('Cannot reach the admin API. Please try again.');
    } finally {
      setPending(false);
    }
  }

  const receiptUrl = result?.verificationId
    ? `/api/admin/verifications/${result.verificationId}/receipt`
    : null;

  return (
    <div className="space-y-5">
      <Card
        title="Reference"
        description="Runs the live bank adapter directly. OCR is skipped; the reference you enter is the one the bank sees."
      >
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]">
            <label className="block">
              <span className="text-xs font-medium text-slate-500">Reference number</span>
              <div className="mt-1 flex gap-1.5">
                <input
                  value={reference}
                  onChange={(event) => setReference(event.target.value)}
                  placeholder="DK73SRTO0P"
                  autoComplete="off"
                  spellCheck={false}
                  className={`${INPUT} font-mono uppercase tracking-wide`}
                />
                <Button
                  type="button"
                  variant="outline"
                  aria-label="Copy reference"
                  onClick={copyReference}
                  className="shrink-0"
                >
                  {copied ? 'Copied' : 'Copy'}
                </Button>
              </div>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-500">Bank</span>
              <select
                value={bank}
                onChange={(event) => setBank(event.target.value)}
                className={`${INPUT} mt-1`}
              >
                {BANKS.map((entry) => (
                  <option key={entry.value} value={entry.value}>
                    {entry.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="flex items-end">
              <Button type="submit" disabled={pending} className="h-9 w-full lg:w-auto">
                {pending ? 'Verifying…' : 'Verify'}
              </Button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-medium text-slate-500">
                Account digits {needsSuffix ? '(required for ' + bankLabel + ')' : '(optional)'}
              </span>
              <input
                value={accountSuffix}
                onChange={(event) => setAccountSuffix(event.target.value.replace(/[^0-9]/g, ''))}
                inputMode="numeric"
                placeholder={
                  bank === 'CBE'
                    ? 'Last 8 digits'
                    : bank === 'ABYSSINIA'
                      ? 'Last 5 digits'
                      : bank === 'AWASH'
                        ? 'Account number'
                        : 'Not used by this bank'
                }
                className={`${INPUT} mt-1 font-mono`}
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-500">
                Linked verification ID (optional)
              </span>
              <input
                value={verificationId}
                onChange={(event) => setVerificationId(event.target.value.trim())}
                placeholder="Attach its receipt image and OCR text"
                autoComplete="off"
                spellCheck={false}
                className={`${INPUT} mt-1 font-mono text-xs`}
              />
            </label>
          </div>
        </form>
      </Card>

      {/* Find image by reference number */}
      <Card className="mt-5">
        <div className="p-4 sm:p-5 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-900 mb-3">Find image by reference number</h2>
          <p className="text-xs text-slate-500 mb-3">
            Search submitted receipts by reference number to see the receipt image, duplicate
            status, who verified it, and essential details — then prefill the form from a result.
          </p>
        </div>
        <div className="p-4 sm:p-5">
          {findError && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 mb-3">
              {findError}
            </p>
          )}
          {findPending && !findByRef && (
            <p className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500 mb-3">
              Searching receipts…
            </p>
          )}
          <div className="flex gap-2 items-end">
            <input
              value={reference}
              onChange={(event) => setReference(event.target.value)}
              placeholder="DKP0N5IQEE"
              autoComplete="off"
              spellCheck={false}
              className={`${INPUT} font-mono uppercase tracking-wide flex-1`}
            />
            <Button
              type="button"
              disabled={findPending}
              onClick={findImageByReference}
              className="shrink-0"
            >
              {findPending ? 'Searching…' : 'Find image'}
            </Button>
          </div>

          {findByRef && (
            <>
              <p className="mt-3 text-xs text-slate-500">
                {findByRef.count} receipt(s) found for reference{' '}
                <span className="font-mono text-slate-800">{findByRef.reference}</span>
              </p>
              <div className="mt-2 space-y-2">
                {findByRef.verifications.map((finding) => (
                  <Card
                    key={finding.id}
                    title={
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-slate-900">
                          {finding.merchant.businessName}
                        </span>
                        <Badge tone={statusTone(finding.status)}>
                          {finding.status?.replaceAll('_', ' ')}
                        </Badge>
                      </div>
                    }
                    description={
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Bank</span>
                          <span className="font-mono">{finding.bankCode}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Reference</span>
                          <span className="font-mono">{finding.bankReference}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Amount</span>
                          <span className="font-mono">
                            {formatMoneyMinor(finding.amountMinor ?? '0', 'ETB')}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Created</span>
                          <span>{formatDateTime(finding.createdAt)}</span>
                        </div>
                        {finding.verifiedBy && (
                          <div className="flex justify-between">
                            <span className="text-slate-500">Verified by</span>
                            <span>{finding.verifiedBy.name}</span>
                          </div>
                        )}
                        {finding.duplicate && (
                          <div className="flex justify-between">
                            <span className="text-slate-500">Duplicate hits</span>
                            <span className="font-mono">
                              {finding.duplicate.totalHits}{' '}
                              {finding.duplicate.blocked ? '(blocked)' : ''}
                            </span>
                          </div>
                        )}
                        {finding.review && (
                          <div className="flex justify-between">
                            <span className="text-slate-500">Review</span>
                            <span>{finding.review.decision}</span>
                          </div>
                        )}
                      </div>
                    }
                    className="border-slate-100"
                  >
                    <div className="mt-3 flex gap-2">
                      {finding.receipt ? (
                        <div className="flex-1">
                          <p className="text-[10px] text-slate-400 mb-1">Receipt image</p>
                          <img
                            src={finding.receipt.url}
                            alt="Receipt"
                            className="w-full h-32 object-contain border border-slate-200 rounded bg-slate-50"
                          />
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400">No receipt image stored.</p>
                      )}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => selectFinding(finding)}
                        className="shrink-0"
                      >
                        Use this receipt
                      </Button>
                    </div>
                    {finding.ocrText && (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-[10px] font-medium text-slate-500">
                          Show OCR text
                        </summary>
                        <pre className="mt-1 max-h-32 overflow-auto whitespace-pre-wrap rounded bg-slate-50 p-2 text-[10px] text-slate-600">
                          {finding.ocrText}
                        </pre>
                      </details>
                    )}
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
      </Card>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {pending && !result && (
        <p className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500">
          Asking {bankLabel}…
        </p>
      )}

      {result && (
        <>
          <VerdictBanner result={result} />

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <Card
              title="Receipt image"
              description={
                result.receipt
                  ? `${result.receipt.mimeType} · ${Math.round(result.receipt.sizeBytes / 1024)} KB`
                  : undefined
              }
            >
              {receiptUrl && result.receipt ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={receiptUrl}
                  alt={`Receipt for ${result.matchedReference}`}
                  className="mx-auto max-h-[30rem] w-auto rounded-lg border border-slate-200 bg-slate-50 object-contain"
                />
              ) : (
                <p className="text-sm text-slate-500">
                  No receipt image is linked to this check.
                  {result.verificationId
                    ? ' This verification has no stored image.'
                    : ' Attach a verification ID or let the reference match a submitted receipt.'}
                </p>
              )}
            </Card>

            <div className="space-y-5">
              <Card title="Adapter result">
                <dl className="grid grid-cols-2 gap-3">
                  <Field label="Bank" value={bankLabel} />
                  <Field
                    label="Reference"
                    value={<span className="font-mono text-xs">{result.referenceNormalized}</span>}
                  />
                  <Field
                    label="Matched"
                    value={<span className="font-mono text-xs">{result.matchedReference}</span>}
                  />
                  <Field
                    label="Variant used"
                    value={result.variantUsed ? 'Yes' : 'No'}
                  />
                  <Field
                    label="Linked verification"
                    value={
                      result.verificationId ? (
                        <a
                          className="text-brand-dark hover:underline"
                          href={`/review-queue/${result.verificationId}`}
                        >
                          {result.verificationId.slice(0, 8)}…
                        </a>
                      ) : (
                        '—'
                      )
                    }
                  />
                  <Field label="Merchant" value={result.merchant?.businessName ?? '—'} />
                  <Field label="Verification status" value={result.verificationStatus ?? '—'} />
                  <Field
                    label="Duration"
                    value={`${result.durationMs} ms · ${result.attempts ?? 0} attempt(s)`}
                  />
                </dl>

                {result.adapterMetadata && (
                  <pre className="mt-3 max-h-56 overflow-auto rounded-lg bg-slate-900 p-3 text-[11px] leading-relaxed text-slate-100">
                    {JSON.stringify(result.adapterMetadata, null, 2)}
                  </pre>
                )}
              </Card>
            </div>
          </div>

          <Card
            title="OCR text"
            description={result.verificationId ? 'Captured when the receipt was submitted.' : undefined}
          >
            {result.ocrText ? (
              <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-700">
                {result.ocrText}
              </pre>
            ) : (
              <p className="text-sm text-slate-500">
                No server OCR text is linked to this check.
              </p>
            )}
            {result.clientOcrText && result.clientOcrText !== result.ocrText && (
              <details className="mt-3">
                <summary className="cursor-pointer text-xs font-medium text-slate-500">
                  On-device OCR text
                </summary>
                <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-[11px] text-slate-600">
                  {result.clientOcrText}
                </pre>
              </details>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
