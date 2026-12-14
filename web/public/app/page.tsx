import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import type { ComponentType } from 'react';
import { BankMarquee } from '@/components/bank-marquee';
import { FaqList } from '@/components/faq';
import { WaitlistForm } from '@/components/forms';
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  BagIcon,
  BankIcon,
  CheckCircleIcon,
  CheckIcon,
  ClockIcon,
  CodeIcon,
  CoffeeIcon,
  CopyIcon,
  DownloadIcon,
  EyeIcon,
  FileTextIcon,
  GooglePlayIcon,
  LockIcon,
  PlayIcon,
  ScanIcon,
  SearchIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
  SparklesIcon,
  TruckIcon,
  UsersIcon,
  UtensilsIcon,
  XCircleIcon,
  ZapIcon,
  type IconProps,
} from '@/components/icons';
import { CountUp, Reveal } from '@/components/motion';
import { HomeScreen } from '@/components/app-screens';
import { BankBadge, CheckList, IconTile, SectionHeading } from '@/components/ui';
import { VerificationDemo } from '@/components/verification-demo';
import { banks, generalFaqs, securityPoints, useCases, verdicts } from '@/lib/content';
import { allowanceLabel, formatPrice, mainPlans, planBadges, planBlurbs } from '@/lib/plans';
import { faqJsonLd, pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Yene Verify — Verify Ethiopian bank payments in seconds',
  description: site.description,
  path: '/',
  absoluteTitle: true,
});

const securityIcons: Record<string, ComponentType<IconProps>> = {
  search: SearchIcon,
  lock: LockIcon,
  users: UsersIcon,
  file: FileTextIcon,
};

const useCaseIcons: Record<string, ComponentType<IconProps>> = {
  coffee: CoffeeIcon,
  utensils: UtensilsIcon,
  bag: BagIcon,
  truck: TruckIcon,
};

const verdictStyles = {
  success: {
    wrap: 'border-brand-200 bg-brand-50/70',
    icon: 'bg-brand-600 text-white',
    title: 'text-brand-900',
    accent: 'text-brand-700',
    Icon: CheckCircleIcon,
  },
  danger: {
    wrap: 'border-red-200 bg-red-50/70',
    icon: 'bg-red-500 text-white',
    title: 'text-red-950',
    accent: 'text-red-600',
    Icon: XCircleIcon,
  },
  warning: {
    wrap: 'border-amber-200 bg-amber-50/70',
    icon: 'bg-amber-500 text-white',
    title: 'text-amber-950',
    accent: 'text-amber-700',
    Icon: CopyIcon,
  },
  info: {
    wrap: 'border-blue-200 bg-blue-50/70',
    icon: 'bg-blue-600 text-white',
    title: 'text-blue-950',
    accent: 'text-blue-700',
    Icon: EyeIcon,
  },
} as const;

const stats = [
  { value: <><CountUp to={10} prefix="<" suffix="s" /></>, label: 'Typical verdict once captured', sub: 'Most checks finish in seconds' },
  { value: <CountUp to={7} />, label: 'Banks & wallets covered', sub: 'One app, one habit' },
  { value: <CountUp to={4} />, label: 'Clear verdict types', sub: 'Label + icon, never colour alone' },
  { value: '24/7', label: 'Audit trail', sub: 'Every check dated and attributed' },
];

export default function HomePage() {
  return (
    <>
      {/* ---------------------------------------------------------------
          HERO
      --------------------------------------------------------------- */}
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute inset-0 bg-gradient-to-b from-brand-50 via-brand-paper to-brand-paper" />
          <div className="line-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
          <div className="absolute -right-32 -top-40 h-[34rem] w-[34rem] rounded-full bg-brand-200/55 blur-3xl" />
          <div className="absolute -left-40 top-40 h-96 w-96 rounded-full bg-brand-lime/10 blur-3xl" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-brand-paper to-transparent" />
        </div>

        <div className="container-page grid gap-16 pb-16 pt-14 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-10 lg:pb-24 lg:pt-20">
          <div className="relative z-10">
            <Reveal>
              <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-brand-200 bg-white/70 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-800 shadow-sm backdrop-blur sm:px-3.5 sm:text-[11px] sm:tracking-[0.16em]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-500 opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
                </span>
                <span className="sm:hidden">Verify Ethiopian payments</span>
                <span className="hidden sm:inline">Payment verification for Ethiopian businesses</span>
              </p>
            </Reveal>

            <Reveal delay={80}>
              <h1 className="display-1 mt-5 text-ink">
                Verify any Ethiopian bank payment.{' '}
                <span className="text-gradient">In seconds.</span>
              </h1>
            </Reveal>

            <Reveal delay={160}>
              <p className="lede mt-6 max-w-xl">
                Snap the customer’s receipt. Yene Verify checks it against official CBE, Telebirr, Awash, Dashen,
                Abyssinia, M-Pesa and Zemen records — then gives you a clear verdict and a permanent audit trail.
              </p>
            </Reveal>

            <Reveal delay={240}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="#download" className="btn btn-primary group">
                  Get the app
                  <ArrowRightIcon className="h-4 w-4 transition duration-300 group-hover:translate-x-0.5" />
                </Link>
                <Link href="/how-it-works" className="btn btn-secondary group">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                    <PlayIcon className="ml-0.5 h-3 w-3" />
                  </span>
                  See how it works
                </Link>
              </div>
            </Reveal>

            <Reveal delay={320}>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-xs font-medium text-ink-soft">
                {['Free plan to start', '7 banks & wallets', 'Android early access'].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <CheckIcon className="h-3.5 w-3.5 text-brand-600" strokeWidth={2.6} />
                    {item}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal delay={180} className="relative">
            <div className="relative mx-auto w-full max-w-[490px]">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute left-1/2 top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand-200/70" />
                <div className="absolute left-1/2 top-1/2 h-[22rem] w-[22rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-brand-200/70" />
                <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-200/30 blur-2xl" />
              </div>

              <VerificationDemo />

              <div className="absolute -left-3 top-[16%] z-20 hidden animate-float items-center gap-2.5 rounded-2xl border border-line bg-white/95 p-3 shadow-lift backdrop-blur sm:flex sm:-left-10 lg:-left-14">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
                  <CopyIcon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold leading-tight text-ink">Duplicate blocked</p>
                  <p className="mt-0.5 text-[10px] leading-tight text-ink-muted">Same receipt, second use</p>
                </div>
              </div>

              <div className="absolute -right-3 top-[55%] z-20 hidden animate-float-soft items-center gap-2.5 rounded-2xl border border-line bg-white/95 p-3 shadow-lift backdrop-blur sm:flex sm:-right-10 lg:-right-14">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                  <ShieldCheckIcon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold leading-tight text-ink">Audit log saved</p>
                  <p className="mt-0.5 text-[10px] leading-tight text-ink-muted">Staff · branch · time</p>
                </div>
              </div>

              <div className="absolute -bottom-16 left-1/2 z-20 hidden -translate-x-1/2 animate-float items-center gap-2.5 rounded-2xl border border-brand-800/20 bg-brand-800 p-3 text-white shadow-lift sm:flex">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-brand-lime ring-1 ring-white/15">
                  <ZapIcon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-semibold leading-tight">Verified in 8.4s</p>
                  <p className="mt-0.5 text-[10px] leading-tight text-brand-100/60">Matched at the bank</p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          BANK MARQUEE
      --------------------------------------------------------------- */}
      <section className="border-y border-line bg-white/80 py-7 backdrop-blur">
        <div className="container-page flex flex-col gap-5 lg:flex-row lg:items-center">
          <p className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-muted lg:w-44">
            Works with Ethiopian banks & wallets
          </p>
          <div className="min-w-0 flex-1">
            <BankMarquee />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          STATS
      --------------------------------------------------------------- */}
      <section className="bg-brand-paper pt-14 sm:pt-16">
        <div className="container-page">
          <Reveal>
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[1.75rem] border border-line bg-line shadow-soft lg:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label} className="bg-white p-5 sm:p-7">
                  <p className="text-3xl font-semibold tracking-tight text-ink tabular sm:text-4xl">{stat.value}</p>
                  <p className="mt-2 text-sm font-semibold text-ink">{stat.label}</p>
                  <p className="mt-1 text-xs text-ink-muted">{stat.sub}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          PROBLEM
      --------------------------------------------------------------- */}
      <section className="section bg-brand-mist">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="The problem"
              title={
                <>
                  A screenshot can look perfect.
                  <br />
                  <span className="text-ink-muted">And still be worthless.</span>
                </>
              }
              description="Fake and reused receipts are the quiet leak in Ethiopian retail. By the time anyone notices, the customer is gone and the stock has left the shelf."
            />
          </Reveal>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              {
                n: '01',
                Icon: AlertTriangleIcon,
                title: 'Fakes that look real',
                body: 'Edited screenshots and forwarded confirmations slip past busy staff — especially at rush hour.',
              },
              {
                n: '02',
                Icon: ClockIcon,
                title: 'Slow manual checks',
                body: 'Calling the bank or scrolling through apps costs minutes per customer, and still leaves room for doubt.',
              },
              {
                n: '03',
                Icon: FileTextIcon,
                title: 'No trail for disputes',
                body: 'When a payment is questioned later, the evidence is buried in someone’s gallery or chat history.',
              },
            ].map((item, index) => (
              <Reveal key={item.title} delay={index * 80}>
                <article className="card card-hover h-full p-6 sm:p-7">
                  <div className="flex items-center justify-between">
                    <IconTile tone={index === 0 ? 'red' : index === 1 ? 'amber' : 'blue'}>
                      <item.Icon className="h-5 w-5" />
                    </IconTile>
                    <span className="text-xs font-semibold tracking-[0.18em] text-ink-muted/60">{item.n}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-ink-soft">{item.body}</p>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal delay={120}>
            <div className="relative mt-8 overflow-hidden rounded-[1.75rem] bg-brand-night px-6 py-8 text-white sm:px-10">
              <div className="tibeb-light absolute inset-0 opacity-20" aria-hidden="true" />
              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-200/70">The gap</p>
                  <p className="mt-2 max-w-2xl text-lg font-semibold leading-7 tracking-tight sm:text-xl">
                    Yene Verify closes the space between “it looks paid” and “it is paid.”
                  </p>
                </div>
                <Link href="/how-it-works" className="btn btn-light shrink-0">
                  See the flow
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          FEATURE BENTO
      --------------------------------------------------------------- */}
      <section className="section bg-white">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="The product"
              title={
                <>
                  Built for the till,
                  <br />
                  <span className="text-gradient">not the back office.</span>
                </>
              }
              description="Every feature exists to answer one question fast: can I hand over the goods? Capture, check, decide — with the proof kept for later."
            />
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-4 lg:grid-cols-6">
            {/* Under 10 seconds */}
            <Reveal className="lg:col-span-3">
              <article className="card card-hover group relative h-full overflow-hidden p-6 sm:p-8">
                <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-100/70 blur-2xl transition group-hover:bg-brand-200/70" aria-hidden="true" />
                <div className="relative">
                  <div className="flex items-center gap-3">
                    <IconTile>
                      <ZapIcon className="h-5 w-5" />
                    </IconTile>
                    <span className="chip">Under 10 seconds</span>
                  </div>
                  <h3 className="mt-5 text-xl font-semibold tracking-tight text-ink">A verdict before the customer stops waiting</h3>
                  <p className="mt-2 max-w-md text-sm leading-6 text-ink-soft">
                    Point, shoot, decide. Yene Verify reads the receipt, extracts the reference and checks it against
                    bank records while the customer is still at the counter.
                  </p>

                  <div className="mt-7 rounded-2xl border border-line bg-brand-paper/80 p-4">
                    <div className="flex items-center justify-between">
                      {[
                        ['Capture', '0s'],
                        ['Read', '2s'],
                        ['Check', '6s'],
                        ['Verdict', '8.4s'],
                      ].map(([label, time], index) => (
                        <div key={label} className="flex flex-1 flex-col items-center gap-2 text-center last:flex-none">
                          <span
                            className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold ${
                              index < 3 ? 'bg-brand-600 text-white' : 'bg-brand-lime text-brand-900'
                            }`}
                          >
                            {index < 3 ? <CheckIcon className="h-3.5 w-3.5" strokeWidth={3} /> : <SparklesIcon className="h-3.5 w-3.5" />}
                          </span>
                          <span className="text-[10px] font-semibold text-ink">{label}</span>
                          <span className="text-[9px] text-ink-muted tabular">{time}</span>
                          {index < 3 ? (
                            <span className="absolute mt-3.5 hidden h-[2px] w-full translate-x-1/2 bg-gradient-to-r from-brand-500 to-brand-200 sm:block" aria-hidden="true" />
                          ) : null}
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-brand-100">
                      <div className="h-full w-[84%] rounded-full bg-gradient-to-r from-brand-700 via-brand-500 to-brand-lime transition-all duration-700 group-hover:w-full" />
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* Duplicate */}
            <Reveal delay={80} className="lg:col-span-3">
              <article className="card card-hover group relative h-full overflow-hidden p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <IconTile tone="amber">
                    <CopyIcon className="h-5 w-5" />
                  </IconTile>
                  <span className="chip">Duplicate detection</span>
                </div>
                <h3 className="mt-5 text-xl font-semibold tracking-tight text-ink">The same receipt can’t be used twice</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-ink-soft">
                  Every verified reference is stored against your account. Reused receipts are flagged automatically —
                  across tills and branches.
                </p>

                <div className="relative mt-6 h-[136px]">
                  <div className="absolute left-3 top-2 w-44 rotate-[-5deg] rounded-xl border border-line bg-white p-3 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-semibold text-ink">CBE · 1,250.00 ETB</span>
                      <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[7px] font-bold text-brand-700">VERIFIED</span>
                    </div>
                    <div className="mt-2 space-y-1">
                      <div className="h-1 w-3/4 rounded bg-ink/10" />
                      <div className="h-1 w-1/2 rounded bg-ink/10" />
                    </div>
                    <p className="mt-2 font-mono text-[7px] text-ink-muted">FT24305983477</p>
                  </div>
                  <div className="absolute right-0 top-10 w-48 rotate-[4deg] rounded-xl border border-amber-200 bg-amber-50/70 p-3 shadow-lift">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-semibold text-ink">CBE · 1,250.00 ETB</span>
                      <span className="rounded bg-amber-500 px-1.5 py-0.5 text-[7px] font-bold text-white">DUPLICATE</span>
                    </div>
                    <div className="mt-2 space-y-1">
                      <div className="h-1 w-3/4 rounded bg-ink/10" />
                      <div className="h-1 w-1/2 rounded bg-ink/10" />
                    </div>
                    <p className="mt-2 font-mono text-[7px] text-amber-800/70">FT24305983477 · used before</p>
                  </div>
                  <span className="absolute bottom-1 left-6 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[9px] font-semibold text-amber-700 shadow-sm">
                    <AlertTriangleIcon className="h-3 w-3" />
                    Caught before handover
                  </span>
                </div>
              </article>
            </Reveal>

            {/* Team */}
            <Reveal className="lg:col-span-2">
              <article className="card card-hover h-full p-6">
                <IconTile>
                  <UsersIcon className="h-5 w-5" />
                </IconTile>
                <h3 className="mt-4 text-base font-semibold text-ink">Branches & staff</h3>
                <p className="mt-2 text-sm leading-6 text-ink-soft">Invite staff, set roles, and keep each branch’s checks separate but visible.</p>
                <div className="mt-5 space-y-2">
                  {[
                    ['Selam · Main', 'Owner', 'bg-brand-600'],
                    ['Dawit · Bole', 'Staff', 'bg-brand-400'],
                    ['Marta · Piassa', 'Staff', 'bg-amber-400'],
                  ].map(([name, role, color]) => (
                    <div key={name} className="flex items-center justify-between rounded-xl border border-line bg-brand-paper/70 px-2.5 py-2">
                      <span className="flex items-center gap-2 text-[10px] font-medium text-ink">
                        <span className={`h-5 w-5 rounded-full ${color} text-center text-[8px] font-bold leading-5 text-white`}>
                          {name.charAt(0)}
                        </span>
                        {name}
                      </span>
                      <span className="rounded-full bg-white px-2 py-0.5 text-[8px] font-semibold text-ink-muted shadow-sm">{role}</span>
                    </div>
                  ))}
                </div>
              </article>
            </Reveal>

            {/* Analytics */}
            <Reveal delay={80} className="lg:col-span-2">
              <article className="card card-hover group h-full p-6">
                <IconTile>
                  <span className="text-base font-semibold">↗</span>
                </IconTile>
                <h3 className="mt-4 text-base font-semibold text-ink">Analytics that mean something</h3>
                <p className="mt-2 text-sm leading-6 text-ink-soft">Verification volume, verdict mix and trends by day, branch and bank.</p>
                <div className="mt-5 flex h-24 items-end gap-1.5 rounded-xl border border-line bg-brand-paper/60 p-3">
                  {[38, 52, 44, 68, 58, 82, 74, 92, 70].map((height, index) => (
                    <span
                      key={index}
                      className={`flex-1 rounded-t-sm transition-all duration-500 group-hover:opacity-90 ${
                        index === 7 ? 'bg-brand-600' : 'bg-brand-200'
                      }`}
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
                <p className="mt-2 text-[9px] font-medium text-ink-muted">Last 9 days · main branch</p>
              </article>
            </Reveal>

            {/* Audit */}
            <Reveal delay={160} className="lg:col-span-2">
              <article className="card card-hover h-full p-6">
                <IconTile>
                  <FileTextIcon className="h-5 w-5" />
                </IconTile>
                <h3 className="mt-4 text-base font-semibold text-ink">Evidence, ready to export</h3>
                <p className="mt-2 text-sm leading-6 text-ink-soft">Every check is dated and attributed. Download PDF or CSV when you need to prove it.</p>
                <div className="mt-5 rounded-xl border border-line bg-white p-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-semibold text-ink">Verification log</span>
                    <span className="flex gap-1">
                      <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[7px] font-bold text-brand-700">PDF</span>
                      <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[7px] font-bold text-brand-700">CSV</span>
                    </span>
                  </div>
                  <div className="mt-2 space-y-1.5">
                    {[0, 1, 2].map((row) => (
                      <div key={row} className="flex items-center justify-between text-[8px]">
                        <span className="h-1.5 w-24 rounded bg-ink/10" />
                        <span className="h-1.5 w-10 rounded bg-brand-100" />
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>

            {/* Needs review */}
            <Reveal className="lg:col-span-3">
              <article className="card card-hover h-full p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <IconTile tone="blue">
                    <EyeIcon className="h-5 w-5" />
                  </IconTile>
                  <span className="chip">No guesswork</span>
                </div>
                <h3 className="mt-5 text-xl font-semibold tracking-tight text-ink">When the bank record is unclear, we say so</h3>
                <p className="mt-2 text-sm leading-6 text-ink-soft">
                  A slow or missing bank response never becomes a fake “Verified.” Yene Verify returns Needs Review with
                  the reference and details your team needs to finish the check.
                </p>
                <div className="mt-5 flex items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50/70 p-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-white">
                    <EyeIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-blue-950">Needs review · Dashen Bank</p>
                    <p className="truncate text-[10px] text-blue-900/60">Reference found, amount could not be confirmed automatically.</p>
                  </div>
                  <ArrowRightIcon className="ml-auto h-4 w-4 shrink-0 text-blue-700" />
                </div>
              </article>
            </Reveal>

            {/* Bank coverage */}
            <Reveal delay={80} className="lg:col-span-3">
              <article className="card card-hover h-full p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <IconTile tone="ink">
                    <BankIcon className="h-5 w-5" />
                  </IconTile>
                  <span className="chip">Coverage</span>
                </div>
                <h3 className="mt-5 text-xl font-semibold tracking-tight text-ink">Every major Ethiopian bank, one habit</h3>
                <p className="mt-2 text-sm leading-6 text-ink-soft">
                  Your staff learn one flow. Yene Verify handles the different receipt formats and reference rules for
                  each bank behind the scenes.
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {banks.map((bank) => (
                    <span key={bank.code} className="rounded-xl border border-line bg-brand-paper/70 px-3 py-2">
                      <BankBadge bank={bank} size="sm" />
                    </span>
                  ))}
                </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          HOW IT WORKS
      --------------------------------------------------------------- */}
      <section className="relative overflow-hidden bg-brand-mist section">
        <div className="dot-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" aria-hidden="true" />
        <div className="container-page relative">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <Reveal>
              <SectionHeading
                eyebrow="How it works"
                title="Three steps to a verdict."
                description="No new hardware. No training day. If your team can take a photo, they can verify a payment."
              />
            </Reveal>
            <Reveal delay={120}>
              <Link href="/how-it-works" className="btn btn-secondary shrink-0 group">
                Walk through the full flow
                <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              {
                step: '01',
                Icon: ScanIcon,
                title: 'Capture',
                body: 'Photograph the customer’s payment confirmation or upload it from your gallery.',
              },
              {
                step: '02',
                Icon: SearchIcon,
                title: 'Check',
                body: 'We read the amount, bank and reference, then match them against official bank records.',
              },
              {
                step: '03',
                Icon: ShieldCheckIcon,
                title: 'Decide',
                body: 'Get Verified, Fake, Duplicate or Needs Review — with the proof attached and logged.',
              },
            ].map((item, index) => (
              <Reveal key={item.step} delay={index * 90}>
                <article className="relative h-full rounded-[1.75rem] border border-white bg-white/80 p-6 shadow-soft backdrop-blur transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-lift sm:p-7">
                  <div className="flex items-center justify-between">
                    <IconTile>
                      <item.Icon className="h-5 w-5" />
                    </IconTile>
                    <span className="text-4xl font-semibold leading-none tracking-tighter text-brand-100">{item.step}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-ink-soft">{item.body}</p>
                  {index < 2 ? (
                    <span className="absolute -right-3 top-1/2 hidden h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-white text-brand-600 shadow-sm md:flex" aria-hidden="true">
                      <ArrowRightIcon className="h-3 w-3" />
                    </span>
                  ) : null}
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          VERDICTS
      --------------------------------------------------------------- */}
      <section className="section bg-white">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="The verdict"
              title="A verdict you can act on."
              description="Large labels, clear icons and a plain-language next step. Never colour alone, never a guess."
            />
          </Reveal>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {verdicts.map((verdict, index) => {
              const style = verdictStyles[verdict.tone];
              const Icon = style.Icon;
              return (
                <Reveal key={verdict.name} delay={index * 70}>
                  <article className={`h-full rounded-[1.5rem] border p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift ${style.wrap}`}>
                    <div className="flex items-center justify-between">
                      <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${style.icon}`}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className={`text-[10px] font-bold uppercase tracking-[0.18em] ${style.accent}`}>Verdict {index + 1}</span>
                    </div>
                    <h3 className={`mt-5 text-lg font-semibold tracking-tight ${style.title}`}>{verdict.name}</h3>
                    <p className={`mt-2 text-sm leading-6 ${style.accent}`}>{verdict.description}</p>
                    <div className="mt-4 border-t border-current/10 pt-3">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">Next step</p>
                      <p className="mt-1 text-xs leading-5 text-ink-soft">{verdict.next}</p>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          USE CASES (dark band)
      --------------------------------------------------------------- */}
      <section className="relative overflow-hidden bg-brand-night section text-white">
        <div className="tibeb-light absolute inset-0 opacity-20" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-brand-lime/10 blur-3xl" aria-hidden="true" />
        <div className="container-page relative">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <Reveal>
              <SectionHeading
                tone="dark"
                eyebrow="Who it’s for"
                title={
                  <>
                    For Ethiopian businesses that take payments.
                    <span className="text-gradient-light"> Every day.</span>
                  </>
                }
                description="If a customer says “I already paid,” Yene Verify gives your team a fast, consistent answer."
              />
            </Reveal>
            <Reveal delay={120}>
              <div className="grid gap-3 sm:grid-cols-2">
                {useCases.map((useCase) => {
                  const Icon = useCaseIcons[useCase.icon];
                  return (
                    <article key={useCase.title} className="group rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition duration-300 hover:-translate-y-1 hover:border-brand-400/30 hover:bg-white/[0.07]">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-brand-200 ring-1 ring-white/10">
                          <Icon className="h-4 w-4" />
                        </span>
                        <h3 className="text-sm font-semibold text-white">{useCase.title}</h3>
                      </div>
                      <p className="mt-2.5 text-xs leading-5 text-brand-100/60">{useCase.description}</p>
                      <p className="mt-2.5 text-[10px] leading-4 text-brand-200/70">{useCase.example}</p>
                    </article>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          SECURITY
      --------------------------------------------------------------- */}
      <section className="section bg-brand-paper">
        <div className="container-page grid gap-12 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <Reveal>
            <SectionHeading
              eyebrow="Security & trust"
              title={
                <>
                  Trust is the product.
                  <br />
                  <span className="text-gradient">We treat it that way.</span>
                </>
              }
              description="Yene Verify handles the evidence behind a payment, not the money. The design keeps access tight, records clear and results honest."
            />
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {securityPoints.map((point) => {
                const Icon = securityIcons[point.icon] ?? ShieldCheckIcon;
                return (
                  <div key={point.title} className="flex gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 shadow-sm ring-1 ring-line">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-ink">{point.title}</h3>
                      <p className="mt-1 text-xs leading-5 text-ink-soft">{point.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-7 rounded-2xl border border-line bg-white px-4 py-3 text-xs leading-5 text-ink-muted shadow-sm">
              <strong className="font-semibold text-ink">A clear boundary:</strong> Yene Verify reviews receipts. It does
              not move, hold or guarantee funds.
            </p>
          </Reveal>

          <Reveal delay={120}>
            <div className="relative overflow-hidden rounded-[2rem] bg-brand-night p-6 text-white shadow-lift sm:p-8">
              <div className="tibeb-light absolute inset-0 opacity-20" aria-hidden="true" />
              <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/15 blur-2xl" aria-hidden="true" />

              <div className="relative flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-brand-100">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-lime" />
                  Protected by design
                </span>
                <LockIcon className="h-4 w-4 text-brand-200/60" />
              </div>

              <div className="relative mx-auto mt-8 flex h-52 w-52 items-center justify-center">
                <span className="absolute inset-0 rounded-full border border-white/10" />
                <span className="absolute inset-6 rounded-full border border-dashed border-white/10 animate-spin-slow" />
                <span className="absolute inset-12 rounded-full border border-white/10" />
                <span className="absolute inset-12 animate-pulse-ring rounded-full bg-brand-400/10" />
                <span className="relative flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-600 to-brand-400 text-white shadow-[0_20px_50px_-16px_rgba(34,197,94,0.7)]">
                  <ShieldCheckIcon className="h-9 w-9" />
                </span>
                <span className="absolute left-1 top-8 rounded-full border border-white/10 bg-brand-night/80 px-2 py-1 text-[8px] font-semibold text-brand-100">Encrypted in transit</span>
                <span className="absolute bottom-6 right-0 rounded-full border border-white/10 bg-brand-night/80 px-2 py-1 text-[8px] font-semibold text-brand-100">Role-based access</span>
                <span className="absolute bottom-1 left-5 rounded-full border border-white/10 bg-brand-night/80 px-2 py-1 text-[8px] font-semibold text-brand-100">Timestamped logs</span>
              </div>

              <div className="relative mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-semibold text-white">Audit trail</p>
                  <span className="text-[9px] text-brand-200/60">Live</span>
                </div>
                <div className="mt-2 space-y-1.5">
                  {[
                    ['CBE · FT2430…', 'Verified', 'bg-brand-400'],
                    ['Telebirr · DEV…', 'Verified', 'bg-brand-400'],
                    ['CBE · FT2430…', 'Duplicate', 'bg-amber-400'],
                  ].map(([ref, state, dot]) => (
                    <div key={ref + state} className="flex items-center justify-between rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-[9px]">
                      <span className="flex items-center gap-1.5 font-mono text-brand-100/70">
                        <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                        {ref}
                      </span>
                      <span className="font-semibold text-white/80">{state}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          PRICING TEASER
      --------------------------------------------------------------- */}
      <section className="section bg-brand-mist">
        <div className="container-page">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <Reveal>
              <SectionHeading
                eyebrow="Pricing"
                title="Simple plans. ETB pricing."
                description="Start free. Upgrade when verification becomes part of your daily routine. No setup fee, no long contract."
              />
            </Reveal>
            <Reveal delay={120}>
              <Link href="/pricing" className="btn btn-secondary shrink-0 group">
                Compare all plans
                <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {mainPlans.slice(0, 3).map((plan, index) => {
              const price = formatPrice(plan);
              const highlight = plan.code === 'PREMIUM';
              return (
                <Reveal key={plan.code} delay={index * 80} className="h-full">
                  <article
                    className={`relative flex h-full flex-col rounded-[1.75rem] border bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-7 ${
                      highlight ? 'border-brand-500 shadow-glow ring-1 ring-brand-500/20' : 'border-line shadow-soft'
                    }`}
                  >
                    {highlight ? (
                      <span className="absolute -top-3 left-6 rounded-full bg-brand-600 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white shadow-sm">
                        Most popular
                      </span>
                    ) : null}
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-semibold text-ink">{plan.name}</h3>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted">{planBadges[plan.code]}</span>
                    </div>
                    <p className="mt-2 min-h-[40px] text-xs leading-5 text-ink-muted">{planBlurbs[plan.code]}</p>
                    <p className="mt-4 flex items-baseline gap-1.5">
                      <span className="text-3xl font-semibold tracking-tight text-ink">{price.amount}</span>
                      <span className="text-xs text-ink-muted">{price.cadence}</span>
                    </p>
                    <p className="mt-1 text-xs font-medium text-brand-dark">{allowanceLabel(plan)}</p>
                    <div className="mt-5 border-t border-line pt-4">
                      <CheckList items={plan.features.slice(0, 3)} />
                    </div>
                    <div className="mt-auto pt-6">
                      <Link href={plan.code === 'API' ? '/contact' : '#download'} className={`btn w-full ${highlight ? 'btn-primary' : 'btn-secondary'}`}>
                        {plan.code === 'FREE' ? 'Start free' : 'Get early access'}
                        <ArrowRightIcon className="h-4 w-4" />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={100}>
            <div className="mt-5 flex flex-col items-start justify-between gap-4 rounded-2xl border border-line bg-white p-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <CodeIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Building a platform?</p>
                  <p className="text-xs text-ink-muted">Add payment verification to your product with our API.</p>
                </div>
              </div>
              <Link href="/contact" className="btn btn-secondary group">
                Talk to us
                <ArrowUpRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          DOWNLOAD
      --------------------------------------------------------------- */}
      <section id="download" className="section scroll-mt-24 bg-brand-paper">
        <div className="container-page">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.25rem] bg-gradient-to-br from-brand-900 via-brand-800 to-brand-night px-6 py-10 text-white shadow-lift sm:px-10 sm:py-14 lg:grid lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-8 lg:px-14">
              <div className="tibeb-light absolute inset-0 opacity-20" aria-hidden="true" />
              <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-brand-400/15 blur-3xl" aria-hidden="true" />
              <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-brand-lime/10 blur-3xl" aria-hidden="true" />

              <div className="relative max-w-xl">
                <p className="eyebrow-light">
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  Get the app
                </p>
                <h2 className="display-2 mt-4 text-white">
                  Download Yene Verify.
                  <br />
                  <span className="text-gradient-light">Trust the payment, not the screenshot.</span>
                </h2>
                <p className="mt-5 text-sm leading-7 text-brand-100/70 sm:text-base">
                  The Android app is ready for early testers. Install the build straight from this page — no Play Store
                  needed. Join the early-access list too and we will email you when the store release lands.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-[11px] font-semibold text-white">
                    <GooglePlayIcon className="h-4 w-4" />
                    Google Play
                    <span className="rounded-full bg-brand-lime/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-brand-100">Coming soon</span>
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-[11px] font-medium text-brand-100/60">
                    <SmartphoneIcon className="h-4 w-4" />
                    iOS · planned
                  </span>
                </div>

                <div className="mt-6">
                  <a
                    href={site.app.apk.url}
                    download
                    className="btn btn-light group w-full justify-center sm:w-auto"
                  >
                    <DownloadIcon className="h-4 w-4" />
                    Download for Android
                  </a>
                  <p className="mt-2.5 text-[11px] leading-5 text-brand-100/60">
                    Direct APK · {site.app.apk.sizeLabel} · v{site.app.version} · {site.app.apk.abi}. Android may ask
                    you to allow installs from your browser the first time. If updating, uninstall the old Yene Verify app first (old builds used a different signature).
                  </p>
                </div>

                <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-200/70">Get the Play Store release first</p>
                  <div className="mt-3">
                    <WaitlistForm source="home-download" tone="dark" />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[10px] font-medium text-brand-100/55">
                  {[site.app.minAndroid, site.app.size, site.app.languages, `v${site.app.version}`].map((fact) => (
                    <span key={fact} className="inline-flex items-center gap-1.5">
                      <CheckIcon className="h-3 w-3 text-brand-lime" strokeWidth={3} />
                      {fact}
                    </span>
                  ))}
                </div>
              </div>

              <div className="relative mt-10 hidden justify-center lg:mt-0 lg:flex">
                <div className="relative">
                  <div className="absolute -inset-8 rounded-full bg-brand-400/10 blur-3xl" aria-hidden="true" />
                  <HomeScreen />
                  <div className="absolute -bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-brand-night/80 px-3.5 py-2 shadow-lift backdrop-blur-md">
                    <Image src="/mark-color.svg" alt="" width={620} height={620} className="h-5 w-5" />
                    <p className="whitespace-nowrap text-[10px] font-semibold text-white">
                      Yene Verify · v{site.app.version}
                    </p>
                    <span className="h-1 w-1 rounded-full bg-brand-lime" aria-hidden="true" />
                    <p className="whitespace-nowrap text-[10px] text-brand-100/70">Free plan · 10 checks</p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          FAQ
      --------------------------------------------------------------- */}
      <section className="section bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <div className="lg:sticky lg:top-28">
              <SectionHeading
                eyebrow="FAQ"
                title={
                  <>
                    Questions,
                    <br />
                    answered.
                  </>
                }
                description="Everything merchants ask before they trust a new verification tool with the till."
              />
              <div className="mt-6 rounded-2xl border border-line bg-brand-paper/70 p-4">
                <p className="text-sm font-semibold text-ink">Still curious?</p>
                <p className="mt-1 text-xs leading-5 text-ink-muted">Talk to a human. We reply to most messages within one business day.</p>
                <Link href="/contact" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark hover:underline">
                  Contact support
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <FaqList items={generalFaqs} />
          </Reveal>
        </div>
      </section>

      {/* ---------------------------------------------------------------
          FINAL CTA
      --------------------------------------------------------------- */}
      <section className="bg-white pb-20">
        <div className="container-page">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border border-line bg-brand-paper px-6 py-10 text-center shadow-soft sm:px-12 sm:py-14">
              <div className="tibeb absolute inset-x-0 top-0 h-2 opacity-60" aria-hidden="true" />
              <div className="pointer-events-none absolute left-1/2 top-0 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-200/50 blur-3xl" aria-hidden="true" />
              <div className="relative">
                <p className="eyebrow justify-center">Ready when you are</p>
                <h2 className="display-2 mx-auto mt-4 max-w-2xl">Stop trusting screenshots. Start verifying payments.</h2>
                <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-ink-soft sm:text-base">
                  Join the early-access list or explore the product. Your first 10 verifications every month are free.
                </p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <Link href="#download" className="btn btn-primary group">
                    Get the app
                    <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </Link>
                  <Link href="/pricing" className="btn btn-secondary">
                    See pricing
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(generalFaqs)) }} />
    </>
  );
}
