'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowRightIcon, MenuIcon, XIcon } from '@/components/icons';
import { navLinks } from '@/lib/site';

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  const isActive = (href: string) => pathname === href || pathname === `${href}/`;

  return (
    <>
      <div className="relative z-40 overflow-hidden bg-brand-night text-white">
        <div className="tibeb-light absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="container-page relative flex items-center justify-center gap-3 py-2 text-center text-[11px] font-medium tracking-wide sm:text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-100">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-lime opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand-lime" />
            </span>
            Early access
          </span>
          <span className="text-white/80">Yene Verify for Android is almost ready.</span>
          <Link href="/#download" className="group inline-flex items-center gap-1 font-semibold text-white underline-offset-4 hover:underline">
            Join the launch list
            <ArrowRightIcon className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>

      <header
        className={`sticky top-0 z-50 transition duration-300 ${
          scrolled
            ? 'border-b border-line/80 bg-white/85 shadow-[0_10px_30px_-24px_rgba(4,23,13,0.4)] backdrop-blur-xl'
            : 'border-b border-transparent bg-brand-paper/60 backdrop-blur-sm'
        }`}
      >
        <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
          <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label="Yene Verify home">
            <Image src="/mark-color.svg" alt="" width={620} height={620} priority className="h-9 w-9 shrink-0" />
            <span className="flex min-w-0 flex-col leading-none">
              <span className="text-[17px] font-bold tracking-[-0.02em] text-ink">Yene Verify</span>
              <span className="mt-0.5 hidden text-[10px] font-medium uppercase tracking-[0.18em] text-ink-muted sm:block">
                Payment verification
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link ${isActive(link.href) ? 'nav-link-active' : ''}`}
                aria-current={isActive(link.href) ? 'page' : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/pricing" className="hidden text-sm font-medium text-ink-soft transition hover:text-brand-dark lg:block">
              See plans
            </Link>
            <Link href="/#download" className="btn btn-primary hidden sm:inline-flex">
              Get the app
              <ArrowRightIcon className="h-4 w-4 transition duration-300 group-hover:translate-x-0.5" />
            </Link>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-ink shadow-sm transition hover:border-brand-300 hover:text-brand-dark md:hidden"
              aria-expanded={open}
              aria-controls="mobile-navigation"
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              {open ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open ? (
          <div id="mobile-navigation" className="absolute inset-x-0 top-full border-b border-line bg-white/95 shadow-lift backdrop-blur-xl md:hidden">
            <nav className="container-page flex flex-col gap-1 py-4" aria-label="Mobile">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`flex items-center justify-between rounded-2xl px-4 py-3.5 text-[15px] font-medium ${
                    isActive(link.href) ? 'bg-brand-50 text-brand-dark' : 'text-ink-soft hover:bg-brand-50/60'
                  }`}
                  aria-current={isActive(link.href) ? 'page' : undefined}
                >
                  {link.label}
                  <ArrowRightIcon className="h-4 w-4 opacity-40" />
                </Link>
              ))}
              <div className="mt-3 grid gap-2 border-t border-line pt-4">
                <Link href="/#download" className="btn btn-primary w-full">
                  Get the app
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link href="/pricing" className="btn btn-secondary w-full">
                  Compare plans
                </Link>
              </div>
            </nav>
          </div>
        ) : null}
      </header>
    </>
  );
}
