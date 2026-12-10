import Image from 'next/image';
import { GoogleSignIn } from './google-signin';
import { PUBLIC_SITE_URL } from '@/lib/site';

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-50 via-brand-paper to-brand-paper" />
        <div className="line-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
        <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-brand-200/50 blur-3xl" />
        <div className="absolute -left-28 bottom-0 h-80 w-80 rounded-full bg-brand-lime/10 blur-3xl" />
      </div>

      <div className="w-full max-w-sm overflow-hidden rounded-[1.75rem] border border-line bg-white shadow-lift">
        <div className="tibeb h-1.5 w-full opacity-80" aria-hidden="true" />
        <div className="p-7 sm:p-8">
          <Image
            src="/logo-color.svg"
            alt="Yene Verify"
            width={923}
            height={890}
            priority
            className="h-14 w-auto"
          />
          <p className="eyebrow mt-4">
            <span className="h-1.5 w-1.5 rounded-full bg-current" />
            Admin console
          </p>
          <h1 className="mt-2 text-[1.4rem] font-semibold leading-tight tracking-[-0.03em] text-ink">
            Sign in with Google
          </h1>
          <p className="mt-2 text-sm leading-6 text-ink-soft">
            Only allowlisted admin accounts can open this console. Access is granted by email, not by
            phone or OTP.
          </p>

          <GoogleSignIn />

          <p className="mt-6 border-t border-line pt-4 text-[11px] leading-5 text-ink-muted">
            Unauthorized accounts are rejected and the attempt is recorded in the audit log.
          </p>
          <a
            href={PUBLIC_SITE_URL}
            className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-700 hover:text-brand-800"
          >
            ← Back to the public site
          </a>
        </div>
      </div>
    </main>
  );
}
