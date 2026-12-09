import type { ReactNode } from 'react';

function StatusBar() {
  return (
    <div className="relative flex h-9 shrink-0 items-center justify-between px-4 pt-1 text-[10px] font-semibold text-ink">
      <span className="tabular">9:41</span>
      <span className="absolute left-1/2 top-1.5 h-[18px] w-[64px] -translate-x-1/2 rounded-full bg-brand-night" aria-hidden="true" />
      <span className="flex items-center gap-1" aria-hidden="true">
        <span className="flex items-end gap-[1.5px]">
          <span className="h-1 w-[3px] rounded-sm bg-ink" />
          <span className="h-1.5 w-[3px] rounded-sm bg-ink" />
          <span className="h-2 w-[3px] rounded-sm bg-ink" />
          <span className="h-2.5 w-[3px] rounded-sm bg-ink" />
        </span>
        <svg viewBox="0 0 24 18" className="h-2.5 w-3.5 fill-current" aria-hidden="true">
          <path d="M12 15.5a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Zm0-4.4c1.8 0 3.4.7 4.6 1.9l-1.6 1.6a4.3 4.3 0 0 0-6 0L7.4 13c1.2-1.2 2.8-1.9 4.6-1.9Zm0-4.3c3 0 5.7 1.2 7.7 3.1l-1.6 1.6A8.6 8.6 0 0 0 12 9.5c-2.3 0-4.5.9-6.1 2.4L4.3 10.3a11 11 0 0 1 7.7-3.5Zm0-4.3c4.2 0 8 1.7 10.8 4.4l-1.6 1.6A13 13 0 0 0 12 5.2c-3.5 0-6.7 1.4-9.2 3.7L1.2 7.3A15.3 15.3 0 0 1 12 2.5Z" />
        </svg>
        <span className="relative ml-0.5 flex h-2.5 w-5 items-center rounded-[3px] border border-ink/60 p-[1.5px]">
          <span className="h-full w-[75%] rounded-[1px] bg-ink" />
          <span className="absolute -right-[3px] top-1/2 h-1 w-[2px] -translate-y-1/2 rounded-r-sm bg-ink/60" />
        </span>
      </span>
    </div>
  );
}

export function PhoneFrame({
  children,
  className = '',
  screenClassName = '',
}: {
  children: ReactNode;
  className?: string;
  screenClassName?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <div className="relative mx-auto w-[264px] sm:w-[282px]">
        <div className="absolute -inset-4 rounded-[3.6rem] bg-brand-400/10 blur-2xl" aria-hidden="true" />
        <div className="phone-shell relative rounded-[3rem] p-[9px] shadow-phone ring-1 ring-white/10">
          <span className="absolute -left-[2px] top-24 h-9 w-[2px] rounded-l bg-brand-900" />
          <span className="absolute -left-[2px] top-36 h-12 w-[2px] rounded-l bg-brand-900" />
          <span className="absolute -right-[2px] top-28 h-16 w-[2px] rounded-r bg-brand-900" />
          <div className={`relative overflow-hidden rounded-[2.4rem] bg-[#F7F8FA] ${screenClassName}`}>
            <StatusBar />
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AppHeader() {
  return (
    <div className="flex items-center justify-between px-4 pb-2 pt-1">
      <div className="flex items-center gap-1.5">
        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-gradient-to-br from-brand-700 to-brand-400 text-[8px] font-black text-white">
          YV
        </span>
        <span className="text-[11px] font-bold tracking-tight text-ink">Yene Verify</span>
      </div>
      <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-white text-ink-muted shadow-sm">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-3 w-3" aria-hidden="true">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13.7 21a2 2 0 0 1-3.4 0" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="absolute right-0 top-0 h-1.5 w-1.5 rounded-full bg-brand-lime ring-2 ring-[#F7F8FA]" />
      </span>
    </div>
  );
}

export function AppBottomNav({ active = 'verify' }: { active?: 'home' | 'verify' | 'history' | 'profile' }) {
  const items = [
    { id: 'home', label: 'Home', path: 'M3 10.5 12 3l9 7.5V21H3Z' },
    { id: 'verify', label: 'Verify', path: 'M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 12h8' },
    { id: 'history', label: 'History', path: 'M12 8v4l3 2M3.05 11a9 9 0 1 1 .5 4' },
    { id: 'profile', label: 'Profile', path: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z' },
  ];
  return (
    <div className="mt-auto border-t border-line bg-white/95 px-4 pb-3 pt-2 backdrop-blur">
      <div className="flex items-center justify-between">
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <span key={item.id} className={`flex flex-col items-center gap-1 ${isActive ? 'text-brand-dark' : 'text-ink-muted/60'}`}>
              <span className={`flex h-6 w-6 items-center justify-center rounded-lg ${isActive ? 'bg-brand-50' : ''}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="h-3.5 w-3.5" aria-hidden="true">
                  <path d={item.path} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="text-[7px] font-semibold uppercase tracking-wide">{item.label}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
