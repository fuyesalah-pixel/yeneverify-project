'use client';

import * as React from 'react';
import { Button } from '@/components/shadcn/button';
import { Badge, Card } from '@/components/ui';
import { formatDateTime } from '@/lib/format';
import { updateAppVersionPolicy } from '@/lib/actions';
import type { AppPlatformVersionPolicy, AppVersionPolicy } from '@/lib/types';

const INPUT =
  'h-9 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand';
const TEXTAREA =
  'w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand';

const MODE_OPTIONS: Array<{ value: AppPlatformVersionPolicy['updateMode']; label: string; hint: string }> = [
  { value: 'force', label: 'Force update', hint: 'Blocks the app until the user updates.' },
  { value: 'optional', label: 'Optional update', hint: 'User can dismiss and continue.' },
  { value: 'useful', label: 'Useful update', hint: 'Soft nudge for a helpful improvement.' },
];

function PlatformForm({
  platform,
  label,
  policy,
}: {
  platform: 'android' | 'ios';
  label: string;
  policy: AppPlatformVersionPolicy;
}) {
  const [draft, setDraft] = React.useState(policy);
  const p = platform;

  const set = <K extends keyof AppPlatformVersionPolicy>(key: K, value: AppPlatformVersionPolicy[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-ink">{label}</p>
          <p className="text-[11px] text-ink-muted">Controls update prompts for {label} installs.</p>
        </div>
        <label className="flex items-center gap-2 text-xs text-ink-soft">
          <input
            type="checkbox"
            name={`${p}_enabled`}
            value="true"
            checked={draft.enabled}
            onChange={(e) => set('enabled', e.target.checked)}
            className="h-4 w-4 rounded border-line"
          />
          <span>Update checks enabled</span>
          <Badge tone={draft.enabled ? 'green' : 'slate'}>{draft.enabled ? 'on' : 'off'}</Badge>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-medium text-ink-muted">Latest version name</span>
          <input name={`${p}_latestVersion`} value={draft.latestVersion} onChange={(e) => set('latestVersion', e.target.value)} className={`${INPUT} mt-1`} placeholder="1.2.0" required />
          <span className="mt-1 block text-[11px] text-ink-muted">Shown to users (e.g. 1.2.0).</span>
        </label>
        <label className="block">
          <span className="text-xs font-medium text-ink-muted">Latest build number</span>
          <input name={`${p}_latestBuildNumber`} type="number" min={0} value={draft.latestBuildNumber} onChange={(e) => set('latestBuildNumber', Number(e.target.value))} className={`${INPUT} mt-1`} required />
          <span className="mt-1 block text-[11px] text-ink-muted">Monotonic integer from the build (versionCode).</span>
        </label>
        <label className="block">
          <span className="text-xs font-medium text-ink-muted">Minimum supported version</span>
          <input name={`${p}_minSupportedVersion`} value={draft.minSupportedVersion} onChange={(e) => set('minSupportedVersion', e.target.value)} className={`${INPUT} mt-1`} placeholder="1.0.0" required />
          <span className="mt-1 block text-[11px] text-ink-muted">Below this version the update is forced.</span>
        </label>
        <label className="block">
          <span className="text-xs font-medium text-ink-muted">Minimum supported build number</span>
          <input name={`${p}_minSupportedBuildNumber`} type="number" min={0} value={draft.minSupportedBuildNumber} onChange={(e) => set('minSupportedBuildNumber', Number(e.target.value))} className={`${INPUT} mt-1`} required />
          <span className="mt-1 block text-[11px] text-ink-muted">Builds below this are hard-blocked.</span>
        </label>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-medium text-ink-muted">Update mode (when below latest)</span>
          <select name={`${p}_updateMode`} value={draft.updateMode} onChange={(e) => set('updateMode', e.target.value as AppPlatformVersionPolicy['updateMode'])} className={`${INPUT} mt-1`}>
            {MODE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <span className="mt-1 block text-[11px] text-ink-muted">
            {MODE_OPTIONS.find((o) => o.value === draft.updateMode)?.hint}
          </span>
        </label>
        <label className="block">
          <span className="text-xs font-medium text-ink-muted">Update URL (Play Store / APK / App Store)</span>
          <input name={`${p}_updateUrl`} value={draft.updateUrl} onChange={(e) => set('updateUrl', e.target.value)} className={`${INPUT} mt-1`} placeholder="https://..." />
          <span className="mt-1 block text-[11px] text-ink-muted">Opened when the user taps “Update now”.</span>
        </label>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-medium text-ink-muted">Release notes (English)</span>
          <textarea name={`${p}_releaseNotes`} value={draft.releaseNotes} onChange={(e) => set('releaseNotes', e.target.value)} className={`${TEXTAREA} mt-1`} rows={3} maxLength={2000} placeholder="What’s new in this release..." />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-ink-muted">Release notes (Amharic, optional)</span>
          <textarea name={`${p}_releaseNotesAm`} value={draft.releaseNotesAm} onChange={(e) => set('releaseNotesAm', e.target.value)} className={`${TEXTAREA} mt-1`} rows={3} maxLength={2000} placeholder="በዚህ ስሪት የተጨመረ..." />
        </label>
      </div>
    </div>
  );
}

export function AppVersionConfig({
  policy,
  returnTo,
}: {
  policy: AppVersionPolicy;
  returnTo: string;
}) {
  return (
    <Card
      title="Mobile app version control"
      description="Control how the Yene Verify mobile app prompts users to update. Changes apply on the next app launch (version check)."
    >
      <form action={updateAppVersionPolicy} className="space-y-4">
        <input type="hidden" name="returnTo" value={returnTo} />

        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <span className="font-medium">How it works:</span> if a user’s build number is below the <span className="font-medium">minimum supported</span>, they get a <span className="font-medium">forced update</span> (blocked). If below the latest build, they see the selected mode: <span className="font-medium">Force</span>, <span className="font-medium">Optional</span> (dismissible), or <span className="font-medium">Useful</span> (soft nudge).
        </div>

        <PlatformForm platform="android" label="Android" policy={policy.android} />
        <PlatformForm platform="ios" label="iOS" policy={policy.ios} />

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
          <p className="text-[11px] text-ink-muted">
            Source: {policy.source === 'db' ? 'saved in the database' : 'default (not saved yet)'}
            {policy.updatedAt ? ` • last saved ${formatDateTime(policy.updatedAt)}` : ''}
          </p>
          <Button type="submit" size="sm">Save version policy</Button>
        </div>
      </form>
    </Card>
  );
}
