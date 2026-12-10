import type { ReactNode } from 'react';

type Tone = 'green' | 'amber' | 'red' | 'slate' | 'blue';

const TONE_CLASSES: Record<Tone, string> = {
  green: 'bg-brand-50 text-brand-700 ring-brand-600/20',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/20',
  slate: 'bg-brand-mist text-ink-soft ring-line',
  blue: 'bg-sky-50 text-sky-700 ring-sky-600/20',
};

export function Badge({
  children,
  tone = 'slate',
  className = '',
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/** Status colouring shared by users, merchants, subscriptions and verifications. */
export function statusTone(status: string | null | undefined): Tone {
  switch (status) {
    case 'ACTIVE':
    case 'VERIFIED':
    case 'APPROVED':
    case 'RESOLVED':
    case 'DELIVERED':
      return 'green';
    case 'SUSPENDED':
    case 'PENDING':
    case 'PENDING_PAYMENT':
    case 'NEEDS_REVIEW':
    case 'IN_REVIEW':
    case 'INVITED':
    case 'PARTIAL':
    case 'IN_APP_ONLY':
      return 'amber';
    case 'BANNED':
    case 'FAKE':
    case 'DUPLICATE':
    case 'REJECTED':
    case 'ERROR':
    case 'FAILED':
    case 'REMOVED':
      return 'red';
    case 'EXPIRED':
    case 'CANCELLED':
    case 'DELETED':
      return 'slate';
    default:
      return 'blue';
  }
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  meta,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-2 text-[1.65rem] font-semibold leading-tight tracking-[-0.03em] text-ink sm:text-[1.9rem]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-ink-soft">{description}</p>
        ) : null}
      </div>
      {(actions || meta) && (
        <div className="flex flex-wrap items-center gap-2">
          {meta}
          {actions}
        </div>
      )}
    </header>
  );
}

export function Card({
  title,
  description,
  action,
  children,
  className = '',
  padded = true,
}: {
  title?: ReactNode;
  description?: string | ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <section className={`card ${padded ? 'p-5 sm:p-6' : ''} ${className}`}>
      {(title || action) && (
        <div className={`mb-4 flex flex-wrap items-start justify-between gap-2 ${padded ? '' : 'p-5 pb-0 sm:p-6 sm:pb-0'}`}>
          <div>
            {title && <h2 className="text-sm font-semibold tracking-tight text-ink">{title}</h2>}
            {description && <p className="mt-1 text-xs leading-5 text-ink-muted">{description}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Stat({
  label,
  value,
  note,
  emphasis = false,
  icon,
  tone = 'brand',
}: {
  label: string;
  value: ReactNode;
  note?: string;
  emphasis?: boolean;
  icon?: ReactNode;
  tone?: 'brand' | 'amber' | 'red' | 'slate';
}) {
  const tile: Record<string, string> = {
    brand: 'bg-brand-50 text-brand-700 ring-brand-100',
    amber: 'bg-amber-50 text-amber-600 ring-amber-100',
    red: 'bg-red-50 text-red-600 ring-red-100',
    slate: 'bg-brand-mist text-ink-soft ring-line',
  };
  return (
    <div className="card p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">{label}</p>
        {icon ? (
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ring-1 ${tile[tone]}`}>
            {icon}
          </span>
        ) : null}
      </div>
      <p
        className={`mt-3 text-2xl font-semibold tracking-tight tabular ${
          emphasis ? 'text-brand-700' : 'text-ink'
        }`}
      >
        {value}
      </p>
      {note && <p className="mt-1 text-xs leading-5 text-ink-muted">{note}</p>}
    </div>
  );
}

export function Field({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">{label}</dt>
      <dd className="mt-1 break-words text-sm text-ink">{value ?? '—'}</dd>
    </div>
  );
}

export function DataError({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      <p className="font-semibold">Could not load this view</p>
      <p className="mt-1 text-xs leading-5">{message}</p>
    </div>
  );
}

export function Flash({ notice, error }: { notice?: string; error?: string }) {
  if (!notice && !error) return null;
  return (
    <div className="mt-4 space-y-2">
      {notice && (
        <p className="rounded-2xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm text-brand-900">
          {notice}
        </p>
      )}
      {error && (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      {icon ? (
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100">
          {icon}
        </span>
      ) : null}
      <div>
        <p className="text-sm font-semibold text-ink">{title}</p>
        {description && <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-ink-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-10 text-center text-sm text-ink-muted">
        {children}
      </td>
    </tr>
  );
}

export const TABLE_HEAD = 'table-head';
export const TABLE_CELL = 'table-cell';
