import type { ReactNode } from 'react';
import type { Bank } from '@/lib/content';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  tone = 'light',
  className = '',
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <div className={`${align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'} ${className}`}>
      {eyebrow ? (
        <p className={tone === 'dark' ? 'eyebrow-light' : 'eyebrow'}>
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {eyebrow}
        </p>
      ) : null}
      <h2 className={`display-2 mt-4 ${tone === 'dark' ? 'text-white' : 'text-ink'}`}>{title}</h2>
      {description ? (
        <p className={`mt-5 text-base leading-7 sm:text-lg sm:leading-8 ${tone === 'dark' ? 'text-brand-100/75' : 'text-ink-soft'}`}>
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-50/80 via-brand-paper to-brand-paper" />
        <div className="line-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" />
        <div className="absolute -right-24 -top-28 h-96 w-96 rounded-full bg-brand-200/50 blur-3xl sm:-right-10" />
        <div className="absolute -left-32 top-24 h-80 w-80 rounded-full bg-brand-lime/10 blur-3xl" />
      </div>
      <div className="container-page pb-16 pt-14 sm:pb-20 sm:pt-20">
        <div className="max-w-3xl">
          <p className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {eyebrow}
          </p>
          <h1 className="display-1 mt-5 text-ink">{title}</h1>
          <p className="lede mt-6 max-w-2xl">{description}</p>
          {children ? <div className="mt-8 flex flex-wrap items-center gap-3">{children}</div> : null}
        </div>
      </div>
      <div className="tibeb h-2 w-full opacity-70" aria-hidden="true" />
    </section>
  );
}

export function TibebDivider({ className = '' }: { className?: string }) {
  return <div className={`tibeb h-2 w-full opacity-60 ${className}`} aria-hidden="true" />;
}

export function BankBadge({ bank, showName = true, size = 'md' }: { bank: Bank; showName?: boolean; size?: 'sm' | 'md' }) {
  const tile = size === 'sm' ? 'h-8 w-8 text-[10px]' : 'h-10 w-10 text-[11px]';
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`${tile} flex shrink-0 items-center justify-center rounded-xl font-bold tracking-wide`}
        style={{ backgroundColor: `${bank.color}14`, color: bank.color }}
      >
        {bank.initials}
      </span>
      {showName ? (
        <span className="text-sm font-semibold tracking-tight text-ink sm:text-[15px]">{bank.short}</span>
      ) : null}
    </span>
  );
}

export function IconTile({
  children,
  tone = 'brand',
  className = '',
}: {
  children: ReactNode;
  tone?: 'brand' | 'amber' | 'red' | 'blue' | 'ink';
  className?: string;
}) {
  const tones: Record<string, string> = {
    brand: 'bg-brand-50 text-brand-dark ring-brand-100',
    amber: 'bg-amber-50 text-amber-700 ring-amber-100',
    red: 'bg-red-50 text-red-600 ring-red-100',
    blue: 'bg-blue-50 text-blue-700 ring-blue-100',
    ink: 'bg-brand-night text-brand-200 ring-white/10',
  };
  return (
    <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ${tones[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function CheckList({ items, tone = 'light' }: { items: string[]; tone?: 'light' | 'dark' }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className={`flex items-start gap-2.5 text-sm leading-6 ${tone === 'dark' ? 'text-brand-100/80' : 'text-ink-soft'}`}>
          <span
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
              tone === 'dark' ? 'bg-brand-500/20 text-brand-200' : 'bg-brand-50 text-brand-600'
            }`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} className="h-3 w-3" aria-hidden="true">
              <path d="m20 6-11 11-5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
