import Image from 'next/image';
import Link from 'next/link';
import { ArrowRightIcon, GooglePlayIcon, MailIcon, MapPinIcon } from '@/components/icons';
import { footerLinks, site } from '@/lib/site';

function FooterLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-1.5 text-sm text-brand-100/65 transition hover:text-white">
      {label}
      <ArrowRightIcon className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
    </Link>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-brand-night text-white">
      <div className="tibeb-light absolute inset-0 opacity-30" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-brand-lime/10 blur-3xl" aria-hidden="true" />

      <div className="container-page relative">
        <div className="grid gap-12 py-16 lg:grid-cols-[1.35fr_0.7fr_0.7fr_0.7fr_1fr] lg:gap-8 lg:py-20">
          <div className="max-w-sm">
            <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Yene Verify home">
              <Image src="/mark-color.svg" alt="" width={620} height={620} className="h-10 w-10" />
              <span className="text-lg font-bold tracking-tight text-white">Yene Verify</span>
            </Link>
            <p className="mt-5 text-sm leading-6 text-brand-100/65">{site.tagline}</p>
            <div className="mt-6 space-y-2.5 text-sm text-brand-100/65">
              <a href={`mailto:${site.supportEmail}`} className="flex items-center gap-2.5 transition hover:text-white">
                <MailIcon className="h-4 w-4 text-brand-300" />
                {site.supportEmail}
              </a>
              <p className="flex items-center gap-2.5">
                <MapPinIcon className="h-4 w-4 text-brand-300" />
                {site.location}
              </p>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-200/70">Product</p>
            <ul className="mt-4 space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.label}>
                  <FooterLink href={link.href} label={link.label} />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-200/70">Company</p>
            <ul className="mt-4 space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <FooterLink href={link.href} label={link.label} />
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-200/70">Legal</p>
            <ul className="mt-4 space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <FooterLink href={link.href} label={link.label} />
                </li>
              ))}
              <li>
                <FooterLink href="/contact" label="Data requests" />
              </li>
            </ul>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5">
            <p className="text-sm font-semibold text-white">Get the Android app</p>
            <p className="mt-1.5 text-xs leading-5 text-brand-100/60">The Android test build is ready to install. Join the list for the Play Store release.</p>
            <Link
              href="/#download"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-brand-night transition hover:bg-brand-50"
            >
              <GooglePlayIcon className="h-4 w-4" />
              Join the launch list
            </Link>
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-brand-200/50">
              {site.app.platform} · {site.app.minAndroid}
            </p>
          </div>
        </div>

        <div className="border-t border-white/10 py-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5 text-xs text-brand-100/50">
              <p>
                © {site.copyrightYear} {site.name}. Made in Ethiopia.
              </p>
              <p className="max-w-md">
                Yene Verify helps businesses review payment receipts. It does not move, hold, or guarantee funds.
              </p>
            </div>

            <a
              href="https://kiyar.store/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-fit items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 transition hover:border-white/20 hover:bg-white/[0.08]"
              aria-label="Developed by Kiyar Tech"
            >
              <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-brand-200/50">Developed by</span>
              <span className="h-6 w-px bg-white/10" aria-hidden="true" />
              <Image src="/kiyar-tech-mark.svg" alt="" width={64} height={64} className="h-7 w-7" />
              <span className="text-[13px] font-bold uppercase leading-none tracking-[0.1em] text-white">
                Kiyar <span className="font-semibold text-brand-100/55">Tech</span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
