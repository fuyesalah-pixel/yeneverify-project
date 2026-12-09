import type { Metadata } from 'next';
import Link from 'next/link';
import { FaqList } from '@/components/faq';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  CodeIcon,
  CopyIcon,
  FileTextIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from '@/components/icons';
import { Reveal } from '@/components/motion';
import { CheckList, IconTile, PageHero, SectionHeading } from '@/components/ui';
import {
  allowanceLabel,
  apiPlan,
  formatPrice,
  mainPlans,
  planBadges,
  planBlurbs,
  plans,
  subMerchantLabel,
  type Plan,
} from '@/lib/plans';
import { pricingFaqs } from '@/lib/content';
import { faqJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Pricing — ETB plans for Ethiopian businesses',
  description:
    'Simple ETB pricing for verifying Ethiopian bank payments. Free, Premium, Business, Business Pro, and custom API Integration. Compare plans and get started.',
  path: '/pricing',
  keywords: ['Yene Verify pricing', 'payment verification price Ethiopia', 'ETB pricing'],
});

const planOrder = plans;

function comparisonValue(plan: Plan, row: string): string {
  switch (row) {
    case 'price': {
      const price = formatPrice(plan);
      return plan.custom ? 'Custom' : price.amount === 'Free' ? 'Free' : `${price.amount} / mo`;
    }
    case 'checks':
      return allowanceLabel(plan);
    case 'banks':
      return plan.code === 'FREE' ? 'CBE + Telebirr' : 'All 7 banks & wallets';
    case 'subMerchants':
      return subMerchantLabel(plan);
    case 'history':
      return plan.code === 'FREE' ? 'Basic' : 'Full history';
    case 'exports':
      if (plan.features.some((f) => f.includes('CSV'))) return 'PDF + CSV';
      if (plan.features.some((f) => f.includes('PDF'))) return 'PDF';
      return '—';
    case 'analytics':
      return plan.features.some((f) => f.includes('Analytics')) ? 'Included' : '—';
    case 'support':
      if (plan.code === 'BUSINESS_PRO') return 'Dedicated';
      if (plan.code === 'BUSINESS') return 'Priority';
      if (plan.code === 'API') return 'Account manager';
      return 'Email support';
    default:
      return '';
  }
}

const comparisonRows: { key: string; label: string }[] = [
  { key: 'price', label: 'Monthly price' },
  { key: 'checks', label: 'Verifications' },
  { key: 'banks', label: 'Bank coverage' },
  { key: 'subMerchants', label: 'Sub-merchants' },
  { key: 'history', label: 'Transaction history' },
  { key: 'exports', label: 'Exports' },
  { key: 'analytics', label: 'Analytics' },
  { key: 'support', label: 'Support' },
];

const included = [
  { Icon: ShieldCheckIcon, title: 'Bank-record checks', body: 'Every reference matched against the bank, not just the image.' },
  { Icon: CopyIcon, title: 'Duplicate detection', body: 'Reused receipts flagged before goods leave the counter.' },
  { Icon: SparklesIcon, title: 'Four clear verdicts', body: 'Verified, Fake, Duplicate and Needs Review — always labelled.' },
  { Icon: FileTextIcon, title: 'Audit trail', body: 'Every result timestamped, attributed and exportable.' },
];

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title={
          <>
            Pricing that grows
            <br />
            <span className="text-gradient">with the till.</span>
          </>
        }
        description="Start with ten free checks a month. Move up when verification becomes part of your daily routine. All prices are in Ethiopian Birr, billed monthly."
      >
        <Link href="/#download" className="btn btn-primary group">
          Join the early-access list
          <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </Link>
        <Link href="/contact" className="btn btn-secondary">
          Talk to sales
        </Link>
      </PageHero>

      <section className="section bg-white">
        <div className="container-page">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {mainPlans.map((plan, index) => {
              const price = formatPrice(plan);
              const highlight = plan.code === 'BUSINESS';
              return (
                <Reveal key={plan.code} delay={index * 60} className="h-full">
                  <article
                    className={`relative flex h-full flex-col rounded-[1.75rem] border bg-white p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lift ${
                      highlight ? 'border-brand-500 shadow-glow ring-1 ring-brand-500/20' : 'border-line shadow-soft'
                    }`}
                  >
                    {highlight ? (
                      <span className="absolute -top-3 left-6 rounded-full bg-brand-600 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white shadow-sm">
                        Best for teams
                      </span>
                    ) : null}
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-base font-semibold text-ink">{plan.name}</h2>
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-brand-50 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-brand-700">
                        {planBadges[plan.code]}
                      </span>
                    </div>
                    <p className="mt-2 min-h-[40px] text-xs leading-5 text-ink-muted">{planBlurbs[plan.code]}</p>
                    <p className="mt-4 flex flex-wrap items-baseline gap-1.5">
                      <span className="text-3xl font-semibold tracking-tight text-ink">{price.amount}</span>
                      <span className="text-xs text-ink-muted">{price.cadence}</span>
                    </p>
                    <p className="mt-1 text-xs font-medium text-brand-dark">{allowanceLabel(plan)}</p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">{subMerchantLabel(plan)}</p>

                    <div className="mt-5 border-t border-line pt-4">
                      <CheckList items={plan.features} />
                    </div>

                    <div className="mt-auto pt-6">
                      <Link
                        href={plan.code === 'API' ? '/contact' : '/#download'}
                        className={`btn w-full ${highlight ? 'btn-primary' : 'btn-secondary'}`}
                      >
                        {plan.code === 'FREE' ? 'Start free' : plan.code === 'API' ? 'Contact sales' : 'Join the waitlist'}
                        <ArrowRightIcon className="h-4 w-4" />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {apiPlan ? (
            <Reveal delay={100}>
              <div className="relative mt-5 overflow-hidden rounded-[1.75rem] border border-line bg-brand-night p-6 text-white shadow-lift sm:p-8">
                <div className="tibeb-light absolute inset-0 opacity-20" aria-hidden="true" />
                <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-brand-200 ring-1 ring-white/10">
                      <CodeIcon className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-semibold text-white">{apiPlan.name}</h2>
                        <span className="rounded-full bg-brand-lime/20 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-brand-100">
                          {planBadges.API}
                        </span>
                      </div>
                      <p className="mt-1 max-w-2xl text-sm leading-6 text-brand-100/65">
                        Custom volume pricing, REST API access, webhooks, an SLA and a dedicated account manager. Built for
                        banks, fintechs and platforms that want verification inside their own product.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[10px] font-medium text-brand-100/55">
                        {apiPlan.features.map((feature) => (
                          <span key={feature} className="inline-flex items-center gap-1.5">
                            <CheckIcon className="h-3 w-3 text-brand-lime" strokeWidth={3} />
                            {feature}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Link href="/contact" className="btn btn-light shrink-0 group">
                    Talk to sales
                    <ArrowUpRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </div>
            </Reveal>
          ) : null}

          <Reveal delay={80}>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {included.map((item) => (
                <div key={item.title} className="flex gap-3 rounded-2xl border border-line bg-brand-paper/60 p-4">
                  <IconTile className="h-10 w-10 rounded-xl">
                    <item.Icon className="h-4 w-4" />
                  </IconTile>
                  <div>
                    <p className="text-xs font-semibold text-ink">{item.title}</p>
                    <p className="mt-1 text-[11px] leading-4 text-ink-muted">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section bg-brand-mist">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Compare"
              title="The full comparison."
              description="No hidden add-ons. Pick the volume and branch count that match the way you work."
            />
          </Reveal>

          <Reveal delay={100}>
            <div className="mt-10 overflow-hidden rounded-[1.75rem] border border-line bg-white shadow-soft">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[920px] border-collapse text-left">
                  <caption className="sr-only">Yene Verify plan comparison</caption>
                  <thead>
                    <tr className="border-b border-line bg-brand-paper/70">
                      <th scope="col" className="sticky left-0 z-10 bg-brand-paper/90 px-5 py-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                        Feature
                      </th>
                      {planOrder.map((plan) => (
                        <th key={plan.code} scope="col" className="px-5 py-4 text-center">
                          <span className="block text-sm font-semibold text-ink">{plan.name}</span>
                          <span className="mt-0.5 block text-[10px] font-medium text-ink-muted">{formatPrice(plan).amount}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {comparisonRows.map((row) => (
                      <tr key={row.key} className="transition hover:bg-brand-50/30">
                        <th scope="row" className="sticky left-0 z-10 bg-white px-5 py-3.5 text-xs font-semibold text-ink">
                          {row.label}
                        </th>
                        {planOrder.map((plan) => (
                          <td key={plan.code} className="px-5 py-3.5 text-center text-xs text-ink-soft">
                            {comparisonValue(plan, row.key)}
                          </td>
                        ))}
                      </tr>
                    ))}
                    <tr>
                      <th scope="row" className="sticky left-0 z-10 bg-white px-5 py-4" />
                      {planOrder.map((plan) => (
                        <td key={plan.code} className="px-3 py-4 text-center">
                          <Link
                            href={plan.code === 'API' ? '/contact' : '/#download'}
                            className={`btn w-full px-3 text-[11px] ${plan.code === 'BUSINESS' ? 'btn-primary' : 'btn-secondary'}`}
                          >
                            {plan.code === 'API' ? 'Contact' : plan.code === 'FREE' ? 'Start free' : 'Choose'}
                          </Link>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="border-t border-line bg-brand-paper/60 px-5 py-3 text-[11px] leading-5 text-ink-muted">
                Prices are in ETB. Paid plans renew monthly and can be changed or cancelled from the app. Unused monthly
                credits do not roll over.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <SectionHeading eyebrow="Pricing FAQ" title="Before you choose." description="The practical questions about plans, credits and branches." />
            <Link href="/contact" className="btn btn-secondary mt-6">
              Ask about a pilot
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </Reveal>
          <Reveal delay={100}>
            <FaqList items={pricingFaqs} />
          </Reveal>
        </div>
      </section>

      <section className="bg-white pb-20">
        <div className="container-page">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-800 to-brand-night px-6 py-10 text-center text-white shadow-lift sm:px-12 sm:py-14">
              <div className="tibeb-light absolute inset-0 opacity-20" aria-hidden="true" />
              <div className="relative">
                <p className="eyebrow-light justify-center">Free to start</p>
                <h2 className="display-2 mx-auto mt-4 max-w-2xl">Ten checks a month. No card required.</h2>
                <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-brand-100/70">
                  Join the early-access list and your free plan is ready when the Android app launches.
                </p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <Link href="/#download" className="btn btn-light group">
                    Get the app
                    <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </Link>
                  <Link href="/contact" className="btn border border-white/20 text-white hover:bg-white/10">
                    Talk to us
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(pricingFaqs)) }} />
    </>
  );
}
