import { AppBottomNav, AppHeader, PhoneFrame } from '@/components/phone-frame';
import { ArrowRightIcon, CameraIcon, CheckIcon, ImageIcon, ScanIcon, ShieldCheckIcon, ZapIcon } from '@/components/icons';

export function CameraScreen() {
  return (
    <PhoneFrame>
      <div className="flex h-[500px] flex-col sm:h-[520px]">
        <AppHeader />
        <div className="flex-1 px-3.5 pb-3">
          <p className="text-[13px] font-semibold tracking-tight text-ink">Scan payment receipt</p>
          <p className="mt-0.5 text-[8px] text-ink-muted">Keep the whole confirmation inside the frame.</p>

          <div className="relative mt-2.5 overflow-hidden rounded-2xl bg-brand-night p-3">
            <div className="tibeb-light absolute inset-0 opacity-20" aria-hidden="true" />
            <div className="relative mx-auto w-[78%] rounded-xl bg-white p-2.5 shadow-lg">
              <div className="flex items-center gap-1.5">
                <span className="flex h-4 w-4 items-center justify-center rounded bg-[#7A2E8E]/10 text-[5px] font-bold text-[#7A2E8E]">CB</span>
                <span className="text-[5px] font-semibold text-ink">Commercial Bank of Ethiopia</span>
              </div>
              <div className="mt-1.5 h-1 w-10 rounded bg-ink/15" />
              <div className="mt-1.5 h-2.5 w-20 rounded bg-ink/80" />
              <div className="mt-2 space-y-1">
                <div className="h-1 w-full rounded bg-ink/10" />
                <div className="h-1 w-4/5 rounded bg-ink/10" />
                <div className="h-1 w-2/3 rounded bg-ink/10" />
              </div>
              <div className="mt-2 flex justify-between border-t border-dashed border-line pt-1.5">
                <div className="h-1 w-8 rounded bg-ink/10" />
                <div className="h-1 w-10 rounded bg-ink/10" />
              </div>
            </div>

            <span className="absolute left-2 top-2 h-5 w-5 rounded-tl-lg border-l-2 border-t-2 border-brand-lime" />
            <span className="absolute right-2 top-2 h-5 w-5 rounded-tr-lg border-r-2 border-t-2 border-brand-lime" />
            <span className="absolute bottom-2 left-2 h-5 w-5 rounded-bl-lg border-b-2 border-l-2 border-brand-lime" />
            <span className="absolute bottom-2 right-2 h-5 w-5 rounded-br-lg border-b-2 border-r-2 border-brand-lime" />

            <div className="relative mt-2 flex items-center justify-center gap-1 text-[6px] font-medium text-brand-100/70">
              <ScanIcon className="h-2.5 w-2.5" />
              Auto-detecting receipt edges
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between px-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-ink-muted shadow-sm">
              <ImageIcon className="h-4 w-4" />
            </span>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-600 to-brand-400 text-white shadow-[0_10px_20px_-8px_rgba(22,163,74,0.8)] ring-4 ring-brand-100">
              <CameraIcon className="h-5 w-5" />
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-ink-muted shadow-sm">
              <ZapIcon className="h-4 w-4" />
            </span>
          </div>
        </div>
      </div>
    </PhoneFrame>
  );
}

export function CheckingScreen() {
  const rows: [string, 'done' | 'active' | 'idle'][] = [
    ['Reading receipt', 'done'],
    ['Reference found', 'done'],
    ['Checking CBE record', 'active'],
    ['Duplicate check', 'idle'],
  ];
  return (
    <PhoneFrame>
      <div className="flex h-[500px] flex-col sm:h-[520px]">
        <AppHeader />
        <div className="flex flex-1 flex-col items-center px-4 pb-4 pt-3">
          <div className="relative flex h-24 w-24 items-center justify-center">
            <span className="absolute inset-0 rounded-full border-[6px] border-brand-50" />
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="50" cy="50" r="44" fill="none" stroke="#16A34A" strokeWidth="6" strokeLinecap="round" strokeDasharray="276" strokeDashoffset="72" />
            </svg>
            <div className="text-center">
              <p className="text-[18px] font-semibold leading-none text-ink tabular">72%</p>
              <p className="mt-1 text-[6px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Checking</p>
            </div>
          </div>
          <p className="mt-3 text-[13px] font-semibold text-ink">Checking bank records</p>
          <p className="mt-1 text-center text-[8px] leading-3 text-ink-muted">
            Matching FT24305983477 against
            <br />
            Commercial Bank of Ethiopia
          </p>

          <div className="mt-3 w-full space-y-1.5 rounded-2xl border border-line bg-white p-2.5 shadow-sm">
            {rows.map(([label, status]) => (
              <div key={label} className="flex items-center justify-between text-[8px]">
                <span className={status === 'idle' ? 'text-ink-muted' : 'font-medium text-ink'}>{label}</span>
                {status === 'done' ? (
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                    <CheckIcon className="h-2 w-2" strokeWidth={3} />
                  </span>
                ) : status === 'active' ? (
                  <span className="relative flex h-3.5 w-3.5 items-center justify-center">
                    <span className="absolute inset-0 animate-spin rounded-full border border-brand-200 border-t-brand-500" />
                  </span>
                ) : (
                  <span className="h-3.5 w-3.5 rounded-full border border-line" />
                )}
              </div>
            ))}
          </div>
          <p className="mt-2 text-[7px] text-ink-muted">Usually under 10 seconds</p>
        </div>
        <AppBottomNav active="verify" />
      </div>
    </PhoneFrame>
  );
}

export function ResultScreen({ variant = 'verified' }: { variant?: 'verified' | 'duplicate' }) {
  const duplicate = variant === 'duplicate';
  const theme = duplicate
    ? {
        card: 'from-amber-500 to-ember',
        label: 'Duplicate receipt',
        detail: 'This reference was already verified 2 days ago.',
        chip: 'Used before',
        icon: <AlertIcon />,
      }
    : {
        card: 'from-brand-800 via-brand-700 to-brand-500',
        label: 'Verified',
        detail: 'Matched with CBE official records.',
        chip: 'No duplicate',
        icon: <CheckIcon className="h-6 w-6" strokeWidth={2.6} />,
      };

  return (
    <PhoneFrame>
      <div className="flex h-[500px] flex-col sm:h-[520px]">
        <AppHeader />
        <div className="flex-1 px-3.5 pb-3">
          <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${theme.card} p-4 text-white shadow-lg`}>
            <div className="tibeb-light absolute inset-0 opacity-25" aria-hidden="true" />
            <div className="relative">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25">{theme.icon}</span>
              <p className="mt-3 text-[20px] font-semibold leading-none tracking-tight">{theme.label}</p>
              <p className="mt-1.5 text-[8px] text-white/75">{theme.detail}</p>
              <div className="mt-3 flex gap-1.5">
                <span className="rounded-full bg-white/15 px-2 py-1 text-[7px] font-semibold">8.4s</span>
                <span className="rounded-full bg-white/15 px-2 py-1 text-[7px] font-semibold">{theme.chip}</span>
                <span className="rounded-full bg-white/15 px-2 py-1 text-[7px] font-semibold">Logged</span>
              </div>
            </div>
          </div>

          <div className="mt-2.5 rounded-2xl border border-line bg-white p-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[7px] font-medium uppercase tracking-[0.14em] text-ink-muted">Amount</span>
              <span className="rounded-md bg-brand-50 px-1.5 py-0.5 text-[7px] font-bold text-brand-700">CBE</span>
            </div>
            <p className="mt-1 text-[18px] font-semibold leading-none text-ink tabular">1,250.00 ETB</p>
            <div className="mt-2 space-y-1.5 border-t border-dashed border-line pt-2 text-[8px]">
              <div className="flex justify-between">
                <span className="text-ink-muted">Reference</span>
                <span className="font-mono font-semibold text-ink">FT24305983477</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Date</span>
                <span className="font-medium text-ink">08 Dec 2026, 2:08 PM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Staff</span>
                <span className="font-medium text-ink">Selam · Main branch</span>
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex gap-2">
            <span className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-brand-50 px-2 py-2 text-[8px] font-semibold text-brand-800">
              <ShieldCheckIcon className="h-3 w-3" />
              Audit saved
            </span>
            <span className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-white px-2 py-2 text-[8px] font-semibold text-ink shadow-sm">
              Done
              <ArrowRightIcon className="h-3 w-3" />
            </span>
          </div>
        </div>
        <AppBottomNav active="history" />
      </div>
    </PhoneFrame>
  );
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-6 w-6" aria-hidden="true">
      <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M12 9v4M12 17h.01" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function HomeScreen() {
  const rows = [
    { name: 'Abebe K.', amount: '850.00', bank: 'Telebirr', status: 'Verified', tone: 'text-brand-600 bg-brand-50' },
    { name: 'Marta T.', amount: '2,400.00', bank: 'CBE', status: 'Verified', tone: 'text-brand-600 bg-brand-50' },
    { name: 'Dawit L.', amount: '1,250.00', bank: 'CBE', status: 'Duplicate', tone: 'text-amber-700 bg-amber-50' },
  ];
  return (
    <PhoneFrame>
      <div className="flex h-[500px] flex-col sm:h-[520px]">
        <AppHeader />
        <div className="flex-1 px-3.5 pb-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[8px] text-ink-muted">Selam,</p>
              <p className="text-[13px] font-semibold tracking-tight text-ink">Yene Coffee</p>
            </div>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-700 text-[8px] font-bold text-white">YC</span>
          </div>

          <div className="relative mt-2.5 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-800 to-brand-600 p-3 text-white">
            <div className="tibeb-light absolute inset-0 opacity-20" aria-hidden="true" />
            <div className="relative flex items-center justify-between">
              <div>
                <p className="text-[7px] uppercase tracking-[0.16em] text-brand-100/70">Today</p>
                <p className="mt-1 text-[15px] font-semibold leading-none">28 verifications</p>
              </div>
              <span className="rounded-full bg-brand-lime/20 px-2 py-1 text-[7px] font-bold text-brand-100">Premium</span>
            </div>
            <div className="relative mt-3 flex items-end gap-1">
              {[40, 65, 45, 80, 55, 90, 70].map((height, index) => (
                <span
                  key={index}
                  className="flex-1 rounded-t bg-white/25"
                  style={{ height: `${Math.round(height * 0.38)}px`, backgroundColor: index === 5 ? '#44C624' : undefined }}
                />
              ))}
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2 rounded-2xl border border-brand-200 bg-brand-50 p-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-brand-700 shadow-sm">
              <ScanIcon className="h-4 w-4" />
            </span>
            <div className="flex-1">
              <p className="text-[9px] font-semibold text-brand-900">Verify a payment</p>
              <p className="text-[7px] text-brand-800/60">Scan a receipt to get a verdict</p>
            </div>
            <ArrowRightIcon className="h-3.5 w-3.5 text-brand-800" />
          </div>

          <div className="mt-2.5">
            <div className="flex items-center justify-between">
              <p className="text-[8px] font-semibold text-ink">Recent checks</p>
              <p className="text-[7px] font-medium text-brand-700">View all</p>
            </div>
            <div className="mt-1.5 space-y-1.5">
              {rows.map((row) => (
                <div key={row.name + row.amount} className="flex items-center justify-between rounded-xl border border-line bg-white px-2 py-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="flex h-5 w-5 items-center justify-center rounded-md bg-brand-50 text-[6px] font-bold text-brand-700">
                      {row.name.charAt(0)}
                    </span>
                    <div>
                      <p className="text-[8px] font-semibold leading-tight text-ink">{row.name}</p>
                      <p className="text-[6px] text-ink-muted">{row.bank}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[8px] font-semibold text-ink tabular">{row.amount}</p>
                    <p className={`text-[6px] font-semibold ${row.tone}`}>{row.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <AppBottomNav active="home" />
      </div>
    </PhoneFrame>
  );
}
