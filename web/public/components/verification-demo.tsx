'use client';

import { useEffect, useState } from 'react';
import { AppBottomNav, AppHeader, PhoneFrame } from '@/components/phone-frame';
import { CheckIcon, CopyIcon } from '@/components/icons';

type Phase = 'scanning' | 'checking' | 'verified';

const phaseIndex: Record<Phase, number> = { scanning: 0, checking: 1, verified: 2 };
const phaseLabels = ['Capture', 'Check', 'Verdict'];

function PhaseDots({ phase }: { phase: Phase }) {
  const current = phaseIndex[phase];
  return (
    <div className="flex items-center gap-1" aria-label={`Step ${current + 1} of 3: ${phaseLabels[current]}`}>
      {phaseLabels.map((label, index) => (
        <span
          key={label}
          className={`h-1.5 rounded-full transition-all duration-500 ${
            index === current ? 'w-5 bg-brand-500' : index < current ? 'w-1.5 bg-brand-300' : 'w-1.5 bg-line'
          }`}
        />
      ))}
    </div>
  );
}

function ReceiptCard({ phase }: { phase: Phase }) {
  return (
    <div className="relative mt-2 overflow-hidden rounded-2xl border border-line bg-white p-3 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7A2E8E]/10 text-[9px] font-bold text-[#7A2E8E]">
            CB
          </span>
          <div>
            <p className="text-[9px] font-semibold leading-tight text-ink">Commercial Bank of Ethiopia</p>
            <p className="text-[7px] text-ink-muted">Payment confirmation</p>
          </div>
        </div>
        <span className="rounded-md bg-brand-50 px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-wide text-brand-700">CBE</span>
      </div>

      <div className="mt-2.5">
        <p className="text-[7px] font-medium uppercase tracking-[0.16em] text-ink-muted">Amount</p>
        <p className="mt-0.5 text-[19px] font-semibold leading-none tracking-tight text-ink tabular">
          1,250.00 <span className="text-[9px] font-medium text-ink-muted">ETB</span>
        </p>
      </div>

      <div className="mt-2.5 space-y-1.5 border-t border-dashed border-line pt-2">
        <div className="flex items-center justify-between text-[8px]">
          <span className="text-ink-muted">Reference</span>
          <span className="flex items-center gap-1 font-mono font-semibold text-ink">
            FT24305983477
            <CopyIcon className="h-2.5 w-2.5 text-ink-muted" />
          </span>
        </div>
        <div className="flex items-center justify-between text-[8px]">
          <span className="text-ink-muted">Date</span>
          <span className="font-medium text-ink">08 Dec 2026 · 2:08 PM</span>
        </div>
        <div className="flex items-center justify-between text-[8px]">
          <span className="text-ink-muted">Paid to</span>
          <span className="font-medium text-ink">Yene Coffee · Addis</span>
        </div>
      </div>

      {phase === 'verified' ? (
        <div className="absolute right-2 top-[58px] flex h-9 w-9 rotate-[-8deg] items-center justify-center rounded-full border-2 border-brand-500/25 bg-brand-50 text-brand-600">
          <CheckIcon className="h-4 w-4" strokeWidth={2.6} />
        </div>
      ) : null}

      {phase === 'scanning' ? (
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
          <div className="animate-scan absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-transparent via-brand-400/20 to-transparent">
            <div className="absolute bottom-0 h-px w-full bg-brand-400 shadow-[0_0_14px_2px_rgba(22,163,74,0.55)]" />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function StatusCard({ phase }: { phase: Phase }) {
  if (phase === 'verified') {
    return (
      <div className="relative mt-2.5 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-800 via-brand-700 to-brand-500 p-3 text-white shadow-[0_14px_30px_-16px_rgba(2,105,50,0.8)]">
        <div className="tibeb-light absolute inset-0 opacity-30" aria-hidden="true" />
        <div className="relative animate-fade-up">
          <div className="flex items-center gap-2.5">
            <span className="animate-check-pop flex h-9 w-9 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">
              <CheckIcon className="h-5 w-5" strokeWidth={2.6} />
            </span>
            <div>
              <p className="text-[13px] font-semibold leading-none">Verified</p>
              <p className="mt-1 text-[8px] text-brand-100/80">Matched with CBE official records</p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5">
            <span className="rounded-full bg-white/15 px-2 py-1 text-[7px] font-semibold">8.4s</span>
            <span className="rounded-full bg-white/15 px-2 py-1 text-[7px] font-semibold">No duplicate</span>
            <span className="rounded-full bg-white/15 px-2 py-1 text-[7px] font-semibold">Logged</span>
          </div>
        </div>
      </div>
    );
  }

  const checking = phase === 'checking';

  return (
    <div className="mt-2.5 min-h-[126px] rounded-2xl border border-line bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="relative flex h-5 w-5 items-center justify-center">
            <span className="absolute inset-0 rounded-full border-2 border-brand-100" />
            <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-brand-500" />
          </span>
          <p className="text-[10px] font-semibold text-ink">{checking ? 'Checking bank records' : 'Reading receipt'}</p>
        </div>
        <span className="text-[7px] font-semibold uppercase tracking-wide text-ink-muted">{checking ? '2 of 3' : '1 of 3'}</span>
      </div>
      <p className="mt-1 text-[8px] leading-3 text-ink-muted">
        {checking ? 'Matching the reference against CBE records…' : 'Extracting the bank, amount and reference…'}
      </p>

      <div className="mt-2.5 space-y-1.5">
        {(checking
          ? ([
              ['Reference found', true],
              ['Amount matches', true],
              ['Duplicate check', false],
            ] as [string, boolean][])
          : ([
              ['Bank detected · CBE', true],
              ['Amount read · 1,250.00 ETB', true],
              ['Reference read · FT2430…', false],
            ] as [string, boolean][])
        ).map(([label, done], index) => (
          <div key={String(label)} className="flex items-center gap-1.5 text-[8px]" style={{ opacity: index === 2 && !checking ? 0.55 : 1 }}>
            <span
              className={`flex h-3.5 w-3.5 items-center justify-center rounded-full ${
                done ? 'bg-brand-50 text-brand-600' : 'border border-line bg-brand-50/40 text-brand-500'
              }`}
            >
              {done ? (
                <CheckIcon className="h-2 w-2" strokeWidth={3} />
              ) : (
                <span className="h-1 w-1 animate-ping rounded-full bg-brand-500" />
              )}
            </span>
            <span className={done ? 'font-medium text-ink' : 'text-ink-muted'}>{String(label)}</span>
          </div>
        ))}
      </div>

      <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-brand-50">
        <div
          className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-lime transition-all duration-700"
          style={{ width: checking ? '70%' : '38%' }}
        />
      </div>
    </div>
  );
}

export function VerificationDemo() {
  const [phase, setPhase] = useState<Phase>('scanning');
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener?.('change', sync);
    return () => query.removeEventListener?.('change', sync);
  }, []);

  useEffect(() => {
    if (reduced) {
      setPhase('verified');
      return;
    }
    const delay = phase === 'scanning' ? 2100 : phase === 'checking' ? 2400 : 4200;
    const timer = window.setTimeout(() => {
      setPhase((current) => (current === 'scanning' ? 'checking' : current === 'checking' ? 'verified' : 'scanning'));
    }, delay);
    return () => window.clearTimeout(timer);
  }, [phase, reduced]);

  return (
    <PhoneFrame>
      <div className="flex h-[500px] flex-col sm:h-[520px]">
        <AppHeader />
        <div className="flex-1 px-3.5 pb-2">
          <div className="flex items-center justify-between">
            <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-ink-muted">Verify payment</p>
            <PhaseDots phase={phase} />
          </div>
          <ReceiptCard phase={phase} />
          <StatusCard phase={phase} />
          <div className="mt-2.5 flex items-center justify-center gap-1 text-[7px] font-medium text-ink-muted">
            <span className="h-1 w-1 rounded-full bg-brand-500" />
            Securely checked against the bank record
          </div>
        </div>
        <AppBottomNav active="verify" />
      </div>
    </PhoneFrame>
  );
}
