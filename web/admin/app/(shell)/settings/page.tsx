import { loadPageData } from '@/lib/backend';
import type { AppVersionPolicy, FeatureFlagsResponse, PaymentInstructions } from '@/lib/types';
import { DataError } from '@/components/ui';
import { FlashToast } from '@/components/flash-toast';
import { PlatformConfig } from '@/components/platform-config';
import { AppVersionConfig } from '@/components/app-version-config';

export const metadata = { title: 'Platform config' };
export const dynamic = 'force-dynamic';

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Record<string, string | undefined>;
}) {
  const [flagsResult, paymentResult, versionResult] = await Promise.all([
    loadPageData<FeatureFlagsResponse>('/admin/config/flags', '/settings'),
    loadPageData<PaymentInstructions>('/admin/config/payments', '/settings'),
    loadPageData<AppVersionPolicy>('/admin/config/app-version', '/settings'),
  ]);

  return (
    <main className="page">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Platform config</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink-soft">
            Feature flags, billing destinations, and mobile app version control. Every change is
            confirmed and written to the audit log.
          </p>
        </div>
      </div>

      <FlashToast notice={searchParams.notice} error={searchParams.error} />

      <div className="mt-5 space-y-5">
        {!flagsResult.ok || !paymentResult.ok ? (
          <DataError
            message={
              !flagsResult.ok
                ? flagsResult.message
                : !paymentResult.ok
                  ? paymentResult.message
                  : 'Could not load platform config.'
            }
          />
        ) : (
          <PlatformConfig
            flags={flagsResult.data.flags}
            payment={paymentResult.data}
            returnTo="/settings"
          />
        )}

        {versionResult.ok ? (
          <AppVersionConfig policy={versionResult.data} returnTo="/settings" />
        ) : (
          <DataError message={versionResult.message} />
        )}
      </div>
    </main>
  );
}
