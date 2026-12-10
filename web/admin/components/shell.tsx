'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon } from './icon';
import { NAV, groupForPath, sectionForPath } from '@/lib/nav';
import { PUBLIC_SITE_URL } from '@/lib/site';

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/dashboard" className="flex min-w-0 items-center gap-2.5" aria-label="Yene Verify admin home">
      <Image src="/mark-color.svg" alt="" width={620} height={620} priority className="h-9 w-9 shrink-0" />
      <span className="flex min-w-0 flex-col leading-none">
        <span className="text-[15px] font-bold tracking-[-0.02em] text-ink">Yene Verify</span>
        {!compact && (
          <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            Admin console
          </span>
        )}
      </span>
      <span className="ml-1 rounded-full bg-brand-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-brand-700 ring-1 ring-brand-100">
        Admin
      </span>
    </Link>
  );
}

function NavList({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-0.5" aria-label="Admin sections">
      {NAV.map((group) => (
        <div key={group.group} className="pb-1">
          <p className="px-3 pb-1.5 pt-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted/80">
            {group.group}
          </p>
          {group.items.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13px] font-medium transition ${
                  active
                    ? 'bg-brand-50 text-brand-800 shadow-[inset_0_0_0_1px_rgba(22,163,74,0.12)]'
                    : 'text-ink-soft hover:bg-brand-mist hover:text-ink'
                }`}
              >
                <Icon
                  name={item.icon}
                  className={`h-[17px] w-[17px] shrink-0 ${active ? 'text-brand-600' : 'text-ink-muted'}`}
                />
                <span className="truncate">{item.label}</span>
                {active ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-500" /> : null}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

function SignOut() {
  return (
    <form action="/api/admin/logout" method="post">
      <button
        type="submit"
        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium text-ink-soft transition hover:bg-red-50 hover:text-red-600"
      >
        <Icon name="logout" className="h-[17px] w-[17px] text-ink-muted" />
        Sign out
      </button>
    </form>
  );
}

function PublicSiteLink({ className = '' }: { className?: string }) {
  return (
    <a
      href={PUBLIC_SITE_URL}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex items-center gap-1.5 text-[13px] font-semibold text-brand-700 transition hover:text-brand-800 ${className}`}
    >
      <Icon name="external" className="h-4 w-4" />
      View public site
    </a>
  );
}

/**
 * Console chrome: a grouped sidebar on desktop, a slide-over menu on mobile,
 * and a slim top bar that always shows where you are.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  return (
    <div className="min-h-screen bg-brand-paper lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden border-r border-line bg-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[16.5rem] lg:shrink-0 lg:flex-col">
        <div className="flex h-[4.5rem] items-center px-4">
          <Logo />
        </div>
        <div className="scrollbar-none flex-1 overflow-y-auto px-2.5 pb-4">
          <NavList pathname={pathname} />
        </div>
        <div className="border-t border-line px-3 py-3">
          <div className="rounded-2xl bg-brand-mist p-3">
            <p className="text-[11px] font-semibold text-ink">Public website</p>
            <p className="mt-0.5 text-[10px] leading-4 text-ink-muted">
              Contact enquiries land in Messages; waitlist signups in Launch leads.
            </p>
            <PublicSiteLink className="mt-2" />
          </div>
          <div className="mt-2">
            <SignOut />
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 border-b border-line bg-white/85 backdrop-blur-xl">
          <div className="flex h-[4.5rem] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-white text-ink transition hover:border-brand-300 hover:text-brand-dark lg:hidden"
              aria-label="Open menu"
              aria-expanded={open}
            >
              <Icon name="menu" className="h-5 w-5" />
            </button>
            <div className="hidden min-w-0 items-center gap-2 text-[13px] lg:flex">
              <span className="font-medium text-ink-muted">{groupForPath(pathname)}</span>
              <span className="text-ink-muted/50">/</span>
              <span className="truncate font-semibold text-ink">{sectionForPath(pathname)}</span>
            </div>
            <div className="flex min-w-0 flex-1 items-center lg:hidden">
              <Logo compact />
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="hidden items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-medium text-ink-soft sm:inline-flex">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-70" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-500" />
                </span>
                Live
              </span>
              <a
                href={PUBLIC_SITE_URL}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-xs hidden sm:inline-flex"
              >
                <Icon name="globe" className="h-3.5 w-3.5" />
                Public site
              </a>
            </div>
          </div>
        </header>

        <div className="animate-page-in min-w-0 flex-1">{children}</div>
      </div>

      {/* Mobile drawer */}
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-brand-night/45 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
          />
          <div className="absolute inset-y-0 left-0 flex w-[18rem] max-w-[85vw] flex-col bg-white shadow-lift">
            <div className="flex h-[4.5rem] items-center justify-between gap-2 border-b border-line px-4">
              <Logo />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink-soft"
                aria-label="Close menu"
              >
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>
            <div className="scrollbar-none flex-1 overflow-y-auto px-2.5 pb-4">
              <NavList pathname={pathname} onNavigate={() => setOpen(false)} />
            </div>
            <div className="space-y-1 border-t border-line px-3 py-3">
              <PublicSiteLink className="px-3 py-2" />
              <SignOut />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
