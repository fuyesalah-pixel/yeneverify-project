'use client';

import * as React from 'react';
import { DownloadIcon } from '@/components/icons';

type DownloadOption = {
  id: string;
  label: string;
  abi: string;
  url: string;
  sizeLabel: string;
  recommended: boolean;
};

function detectAbi(): string | null {
  if (typeof navigator === 'undefined') return null;
  const ua = navigator.userAgent || '';

  // Prefer User-Agent Client Hints when available (Chrome Android).
  const uaData = (navigator as Navigator & {
    userAgentData?: {
      architecture?: string;
      bitness?: string;
      getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string; bitness?: string }>;
    };
  }).userAgentData;

  // Synchronous hint (low entropy) — sometimes present.
  if (uaData?.architecture && uaData?.bitness) {
    return mapArch(uaData.architecture, uaData.bitness, ua);
  }

  // UA string fallback.
  if (/aarch64|arm64|armv8/i.test(ua)) return 'arm64-v8a';
  if (/armeabi-v7a|armv7|armv6/i.test(ua)) return 'armeabi-v7a';
  if (/x86_64|x64|amd64/i.test(ua)) return 'x86_64';
  if (/\bi686\b|\bx86\b/i.test(ua)) return 'x86_64';

  // Unknown Android device: prefer the most compatible 32-bit ARM build.
  // armeabi-v7a installs on both 32-bit and 64-bit ARM phones, while arm64-v8a
  // fails on 32-bit-only devices (common on budget Samsung/MediaTek models).
  if (/Android/i.test(ua)) return 'armeabi-v7a';

  return null;
}

function mapArch(arch: string, bitness: string, ua: string): string | null {
  const a = arch.toLowerCase();
  const b = bitness.toLowerCase();
  if (a.includes('arm')) return b === '64' || /aarch64|arm64|v8/.test(ua) ? 'arm64-v8a' : 'armeabi-v7a';
  if (a.includes('x86')) return b === '64' ? 'x86_64' : 'x86_64';
  return null;
}

export function SmartDownload({
  downloads,
  version,
}: {
  downloads: DownloadOption[];
  version: string;
}) {
  const [selected, setSelected] = React.useState<string | null>(null);
  const [showOthers, setShowOthers] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;

    async function run() {
      // Try high-entropy UA-CH first.
      const uaData = (navigator as Navigator & {
        userAgentData?: {
          getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string; bitness?: string }>;
        };
      }).userAgentData;

      if (uaData?.getHighEntropyValues) {
        try {
          const v = await uaData.getHighEntropyValues(['architecture', 'bitness']);
          if (!cancelled && v.architecture) {
            const mapped = mapArch(v.architecture, v.bitness || '', navigator.userAgent || '');
            if (mapped) {
              setSelected(mapped);
              return;
            }
          }
        } catch {
          // fall through
        }
      }

      if (!cancelled) setSelected(detectAbi());
    }

    run();
    return () => {
      cancelled = true;
    };
  }, []);

  const recommended = downloads.find((d) => d.id === selected) ?? downloads.find((d) => d.recommended) ?? downloads[0];
  const others = downloads.filter((d) => d.id !== recommended.id);

  return (
    <div>
      <a
        href={recommended.url}
        download
        className="btn btn-light group w-full justify-center sm:w-auto"
      >
        <DownloadIcon className="h-4 w-4" />
        Download for Android
      </a>
      <p className="mt-2.5 text-[11px] leading-5 text-brand-100/60">
        Recommended for your device: <span className="font-medium text-brand-100/80">{recommended.abi}</span> · {recommended.sizeLabel} · v{version}. Android may ask
        you to allow installs from your browser the first time. If updating, uninstall the old Yene Verify app first (old builds used a different signature).
      </p>
      <p className="mt-1.5 text-[10px] leading-4 text-brand-100/45">
        Downloaded file should be about {recommended.sizeLabel}. If you get “problem parsing the package”, delete the downloaded file and download again — the first file was likely incomplete.
      </p>

      <div className="mt-3">
        <button
          type="button"
          onClick={() => setShowOthers((v) => !v)}
          className="text-[11px] font-medium text-brand-100/70 underline underline-offset-2 hover:text-white"
        >
          {showOthers ? 'Hide other versions' : 'Not compatible? Choose a different version'}
        </button>

        {showOthers && (
          <div className="mt-3 space-y-2">
            {others.map((d) => (
              <a
                key={d.id}
                href={d.url}
                download
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-left transition hover:bg-white/[0.08]"
              >
                <div>
                  <p className="text-xs font-medium text-white">{d.label}</p>
                  <p className="text-[10px] text-brand-100/60">{d.abi}</p>
                </div>
                <span className="text-[11px] font-medium text-brand-100/80">{d.sizeLabel}</span>
              </a>
            ))}
            <p className="text-[10px] leading-4 text-brand-100/50">
              Tip: If one version says “not compatible”, try the other. The “Most compatible” (32-bit) version works on almost all Android phones, including Samsung budget models.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
