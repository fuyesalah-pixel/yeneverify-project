import { ManualVerifyForm } from '@/components/manual-verify-form';

export const metadata = { title: 'Manual verification' };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Manual receipt verification for reported / NEEDS_REVIEW references.
 * The review detail page links here prefilled, so an operator lands with
 * the reference, the bank and the receipt image already attached.
 */
export default function ManualVerifyPage({
  searchParams,
}: {
  searchParams: Record<string, string | undefined>;
}) {
  const verificationId =
    searchParams.verificationId && UUID.test(searchParams.verificationId)
      ? searchParams.verificationId
      : undefined;

  return (
    <main className="p-6 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Manual verification</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Type a reference from a reported receipt and verify it against the bank directly. The
            adapter runs exactly as it does for merchants — timeouts, retries, the response
            classifier and the 0/O confusable-character re-check included — without OCR.
          </p>
        </div>
      </div>

      <div className="mt-5">
        <ManualVerifyForm
          defaults={{
            reference: searchParams.reference,
            bank: searchParams.bank,
            verificationId,
          }}
        />
      </div>
    </main>
  );
}
