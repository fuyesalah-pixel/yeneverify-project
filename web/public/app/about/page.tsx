import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRightIcon,
  BuildingIcon,
  CheckIcon,
  GlobeIcon,
  MapPinIcon,
  MessageIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
  SparklesIcon,
} from '@/components/icons';
import { Reveal } from '@/components/motion';
import { PageHero, SectionHeading } from '@/components/ui';
import { useCases, values } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'About — Ethiopian payment verification, built in Addis',
  description:
    'Yene Verify helps Ethiopian businesses confirm bank and wallet payments, reduce fake receipts, and keep trusted records. Built in Ethiopia, for Ethiopia.',
  path: '/about',
  keywords: ['Yene Verify about', 'Ethiopian fintech', 'payment verification Addis Ababa'],
});

const valueIcons = [SparklesIcon, ShieldCheckIcon, MapPinIcon];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Yene Verify"
        title={
          <>
            Trust, built
            <br />
            <span className="text-gradient">in Addis.</span>
          </>
        }
        description="Yene Verify exists for a simple reason: Ethiopian businesses should not have to choose between trusting a screenshot and slowing down the till."
      >
        <Link href="/#download" className="btn btn-primary group">
          Get the app
          <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </Link>
        <Link href="/contact" className="btn btn-secondary">
          Talk to us
        </Link>
      </PageHero>

      <section className="section bg-white">
        <div className="container-page grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <Reveal>
            <SectionHeading
              eyebrow="Why we built this"
              title="The gap between “looks paid” and “is paid.”"
              description="Ethiopia runs on bank transfers and mobile wallets. That speed is a strength — until a screenshot is all you have to go on."
            />
            <div className="mt-8 flex items-center gap-3 rounded-2xl border border-line bg-brand-paper/60 p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <MapPinIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-ink">Made in {site.location}</p>
                <p className="text-[11px] text-ink-muted">Designed around Ethiopian banks, wallets and ETB pricing.</p>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="space-y-5 text-base leading-8 text-ink-soft">
              <p>
                At a busy counter, a customer holds up a confirmation. It looks right. The amount is right. The reference
                looks like a reference. Staff have seconds to decide whether to hand over the goods — and no easy way to
                check the bank’s record.
              </p>
              <p>
                That gap is expensive. Fake screenshots get through. Real receipts get reused. When a payment is
                questioned later, the evidence is scattered across phones, chats and memory. The business absorbs the loss,
                and the team loses confidence in the next check.
              </p>
              <p>
                Yene Verify closes that gap. One capture, one check against official bank records, one clear verdict — with
                the reference, the amount, the staff member and the time kept together. It is built to be fast at the till
                and trustworthy in a dispute.
              </p>
              <p className="border-l-2 border-brand-500 pl-5 text-lg font-medium leading-8 text-ink">
                We are not trying to change how Ethiopia pays. We are making the proof as fast as the payment.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="relative overflow-hidden bg-brand-night section text-white">
        <div className="tibeb-light absolute inset-0 opacity-20" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-24 top-0 h-96 w-96 rounded-full bg-brand-500/10 blur-3xl" aria-hidden="true" />
        <div className="container-page relative">
          <Reveal>
            <div className="mx-auto max-w-4xl text-center">
              <p className="eyebrow-light justify-center">Our mission</p>
              <p className="mt-6 text-2xl font-semibold leading-[1.3] tracking-tight sm:text-4xl">
                Give every Ethiopian business the confidence to say:
                <span className="text-gradient-light"> “The payment is verified.”</span>
              </p>
              <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-brand-100/65 sm:text-base">
                Fast enough for the counter. Honest enough for the moments when the answer is not certain. Local enough to
                understand the way payments actually move here.
              </p>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {[
              { Icon: SmartphoneIcon, title: 'Designed for Android', body: 'Built for the everyday phones merchants already carry.' },
              { Icon: BuildingIcon, title: 'Made for teams', body: 'Owners, staff and branches with the right access.' },
              { Icon: GlobeIcon, title: 'Local by design', body: 'Ethiopian banks, wallets, references and ETB pricing.' },
            ].map((item, index) => (
              <Reveal key={item.title} delay={index * 70}>
                <div className="h-full rounded-2xl border border-white/10 bg-white/[0.04] p-5 text-center">
                  <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-brand-200 ring-1 ring-white/10">
                    <item.Icon className="h-5 w-5" />
                  </span>
                  <p className="mt-4 text-sm font-semibold text-white">{item.title}</p>
                  <p className="mt-1.5 text-xs leading-5 text-brand-100/60">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-brand-mist">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="What we believe"
              title="Three things we refuse to trade away."
              description="They shape the product, the copy and the way we handle the moments when a payment is not clear."
            />
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {values.map((value, index) => {
              const Icon = valueIcons[index] ?? SparklesIcon;
              return (
                <Reveal key={value.title} delay={index * 80}>
                  <article className="card card-hover h-full p-6 sm:p-7">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight text-ink">{value.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-ink-soft">{value.body}</p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <Reveal>
            <SectionHeading
              eyebrow="The founder"
              title="Built in Addis, with a deliberately narrow focus."
              description="Yene Verify is an independent product built in Addis Ababa. The focus is narrow on purpose: make payment verification fast, honest and useful for Ethiopian businesses."
            />
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={`mailto:${site.founderEmail}`} className="btn btn-secondary">
                <MessageIcon className="h-4 w-4" />
                {site.founderEmail}
              </a>
              <Link href="/contact" className="btn btn-ghost">
                Contact the team
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div className="relative overflow-hidden rounded-[2rem] border border-line bg-brand-paper p-6 shadow-soft sm:p-8">
              <div className="tibeb absolute inset-x-0 top-0 h-2 opacity-50" aria-hidden="true" />
              <div className="flex items-center gap-4">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-700 to-brand-400 text-2xl font-bold text-white shadow-glow">
                  F
                </span>
                <div>
                  <p className="text-lg font-semibold tracking-tight text-ink">Fuad</p>
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-brand-700">Founder</p>
                </div>
              </div>
              <div className="mt-6 space-y-3 rounded-2xl border border-line bg-white p-4 text-sm leading-6 text-ink-soft shadow-sm">
                <p>
                  The focus is simple: a fast, clear answer that a cashier can trust — and a record that an owner can stand
                  behind later.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {['Addis Ababa', 'Android', 'ETB pricing', 'English · አማርኛ'].map((tag) => (
                  <span key={tag} className="chip">
                    <CheckIcon className="h-3 w-3 text-brand-600" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section bg-brand-paper">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Who it’s for"
              title="Built for businesses that take payments every day."
              description="If your team handles bank transfers or wallet confirmations at a counter, in a shop or on the road, Yene Verify fits the way you already work."
            />
          </Reveal>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {useCases.map((useCase, index) => (
              <Reveal key={useCase.title} delay={index * 60}>
                <div className="flex h-full items-start gap-3 rounded-2xl border border-line bg-white p-4 shadow-sm">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                    <CheckIcon className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">{useCase.title}</p>
                    <p className="mt-1 text-[11px] leading-4 text-ink-muted">{useCase.description}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={100}>
            <div className="relative mt-10 flex flex-col items-start justify-between gap-5 overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-brand-800 to-brand-night p-6 text-white shadow-lift sm:flex-row sm:items-center sm:p-8">
              <div className="tibeb-light absolute inset-0 opacity-20" aria-hidden="true" />
              <div className="relative">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-200/70">Start with ten free checks</p>
                <p className="mt-2 text-xl font-semibold tracking-tight">See the difference on your own receipts.</p>
              </div>
              <Link href="/#download" className="btn btn-light relative shrink-0 group">
                Get the app
                <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
