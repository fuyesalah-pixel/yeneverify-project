import type { Metadata } from 'next';
import Link from 'next/link';
import { CameraScreen, CheckingScreen, ResultScreen } from '@/components/app-screens';
import { FaqList } from '@/components/faq';
import {
  AlertTriangleIcon,
  ArrowRightIcon,
  CameraIcon,
  CheckCircleIcon,
  CheckIcon,
  CopyIcon,
  EyeIcon,
  FileTextIcon,
  ScanIcon,
  SearchIcon,
  ShieldCheckIcon,
  XCircleIcon,
} from '@/components/icons';
import { Reveal } from '@/components/motion';
import { BankBadge, CheckList, IconTile, PageHero, SectionHeading } from '@/components/ui';
import { banks, howFaqs, verdicts } from '@/lib/content';
import { faqJsonLd, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'How it works — payment verification in 3 steps',
  description:
    'See exactly how Yene Verify checks a payment receipt against official Ethiopian bank records and returns a Verified, Fake, Duplicate or Needs Review verdict.',
  path: '/how-it-works',
  keywords: ['how payment verification works', 'CBE receipt check', 'Telebirr receipt verification'],
});

const steps = [
  {
    label: 'Step 1',
    icon: CameraIcon,
    title: 'Capture the receipt',
    body: 'Photograph the customer’s payment confirmation or upload a screenshot from the gallery. The app finds the receipt edges and keeps only what matters — no manual typing, no reference codes to copy.',
    points: ['Camera or gallery', 'Works with screenshots', 'No special hardware'],
    screen: <CameraScreen />,
    note: 'At the till, this is the only step your staff performs.',
  },
  {
    label: 'Step 2',
    icon: SearchIcon,
    title: 'We check official records',
    body: 'Yene Verify reads the bank, amount, date, sender and transaction reference with OCR, then matches that reference against the bank’s official receipt record. The duplicate ledger is checked at the same time.',
    points: ['OCR extracts the details', 'Reference matched at the bank', 'Duplicate history checked'],
    screen: <CheckingScreen />,
    note: 'Most checks finish in under 10 seconds.',
  },
  {
    label: 'Step 3',
    icon: ShieldCheckIcon,
    title: 'Get a clear verdict',
    body: 'The result is one of four labelled outcomes, with the bank details behind it and a timestamped audit entry. Your team knows exactly what to do next — even when the answer is “needs review.”',
    points: ['Verified · Fake · Duplicate · Needs Review', 'Proof attached to the result', 'Every check logged'],
    screen: <ResultScreen />,
    note: 'Never a colour-only signal. Every verdict has an icon and a label.',
  },
];

const verdictStyles = {
  success: { icon: 'bg-brand-600 text-white', wrap: 'border-brand-200 bg-brand-50/70', Icon: CheckCircleIcon },
  danger: { icon: 'bg-red-500 text-white', wrap: 'border-red-200 bg-red-50/70', Icon: XCircleIcon },
  warning: { icon: 'bg-amber-500 text-white', wrap: 'border-amber-200 bg-amber-50/70', Icon: CopyIcon },
  info: { icon: 'bg-blue-600 text-white', wrap: 'border-blue-200 bg-blue-50/70', Icon: EyeIcon },
} as const;

const tech = [
  { Icon: ScanIcon, title: 'Receipt OCR', body: 'Reads the bank, amount, date and reference from a photo or screenshot.' },
  { Icon: SearchIcon, title: 'Bank-side match', body: 'Checks the reference against the bank’s own record, not just the image.' },
  { Icon: CopyIcon, title: 'Duplicate ledger', body: 'Remembers verified references so the same receipt cannot be reused.' },
  { Icon: FileTextIcon, title: 'Audit record', body: 'Stores the verdict, bank details, staff member, branch and time.' },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="How it works"
        title={
          <>
            From receipt to verdict,
            <br />
            <span className="text-gradient">without the guesswork.</span>
          </>
        }
        description="A simple flow your staff can learn in one minute — backed by bank-record checks, duplicate detection and an audit trail that stays out of the way until you need it."
      >
        <Link href="/#download" className="btn btn-primary group">
          Get the app
          <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </Link>
        <Link href="/pricing" className="btn btn-secondary">
          See plans
        </Link>
      </PageHero>

      <section className="section bg-white">
        <div className="container-page space-y-20 lg:space-y-28">
          {steps.map((step, index) => (
            <div key={step.title} className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
              <Reveal className={index % 2 === 1 ? 'lg:order-2' : ''}>
                <div className="max-w-lg">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-800">
                      <step.icon className="h-3.5 w-3.5" />
                      {step.label}
                    </span>
                    <span className="text-xs font-medium text-ink-muted">of 3</span>
                  </div>
                  <h2 className="display-3 mt-4 text-ink">{step.title}</h2>
                  <p className="mt-4 text-base leading-7 text-ink-soft">{step.body}</p>
                  <div className="mt-5">
                    <CheckList items={step.points} />
                  </div>
                  <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-line bg-brand-paper/70 p-3.5">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                      <CheckIcon className="h-3.5 w-3.5" strokeWidth={2.6} />
                    </span>
                    <p className="text-xs leading-5 text-ink-soft">{step.note}</p>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={100} className={index % 2 === 1 ? 'lg:order-1' : ''}>
                <div className="relative flex justify-center">
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
                    <div className="h-80 w-80 rounded-full bg-brand-100/60 blur-3xl" />
                  </div>
                  {step.screen}
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </section>

      <section className="section bg-brand-mist">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="The verdicts"
              title="Four outcomes. No ambiguity."
              description="Yene Verify never turns a missing bank response into a fake “Verified.” Every outcome tells your team what it means and what to do next."
            />
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {verdicts.map((verdict, index) => {
              const style = verdictStyles[verdict.tone];
              const Icon = style.Icon;
              return (
                <Reveal key={verdict.name} delay={index * 60}>
                  <article className={`h-full rounded-2xl border p-5 ${style.wrap}`}>
                    <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${style.icon}`}>
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-base font-semibold text-ink">{verdict.name}</h3>
                    <p className="mt-2 text-xs leading-5 text-ink-soft">{verdict.description}</p>
                    <p className="mt-3 border-t border-black/5 pt-2.5 text-[11px] leading-4 text-ink-muted">{verdict.next}</p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              eyebrow="Bank coverage"
              title="One app. Seven ways to get paid."
              description="Each bank formats its receipts differently. Yene Verify hides that complexity behind one capture flow. When a record cannot be confirmed automatically, the result is Needs Review."
            />
          </Reveal>

          <Reveal delay={100}>
            <div className="mt-10 overflow-hidden rounded-[1.75rem] border border-line bg-white shadow-soft">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-line bg-brand-paper/70 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                      <th scope="col" className="px-5 py-4">Bank / wallet</th>
                      <th scope="col" className="px-5 py-4">Coverage</th>
                      <th scope="col" className="px-5 py-4">What we check</th>
                      <th scope="col" className="px-5 py-4">Reference example</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {banks.map((bank) => (
                      <tr key={bank.code} className="transition hover:bg-brand-50/40">
                        <td className="px-5 py-4">
                          <BankBadge bank={bank} />
                          <p className="mt-1 pl-[50px] text-[10px] text-ink-muted">{bank.name}</p>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                              bank.status === 'instant'
                                ? 'bg-brand-50 text-brand-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${bank.status === 'instant' ? 'bg-brand-500' : 'bg-amber-500'}`} />
                            {bank.status === 'instant' ? 'Instant check' : 'Review-supported'}
                          </span>
                        </td>
                        <td className="max-w-[280px] px-5 py-4 text-xs leading-5 text-ink-soft">{bank.note}</td>
                        <td className="px-5 py-4 font-mono text-[11px] text-ink-muted">
                          {bank.code === 'DASHEN' ? bank.example : `e.g. ${bank.example}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex items-start gap-2.5 border-t border-line bg-brand-paper/60 px-5 py-3.5">
                <AlertTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <p className="text-[11px] leading-5 text-ink-muted">
                  Coverage depends on the bank’s public receipt record. If a bank is slow, unavailable or ambiguous, Yene
                  Verify returns <strong className="font-semibold text-ink">Needs Review</strong> with the details your team
                  needs — it never guesses.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section bg-brand-night text-white">
        <div className="container-page">
          <Reveal>
            <SectionHeading
              tone="dark"
              align="center"
              eyebrow="Under the hood"
              title="The tech, without the jargon."
              description="Four things happen between the photo and the verdict. Each one exists to make the answer more trustworthy."
            />
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tech.map((item, index) => (
              <Reveal key={item.title} delay={index * 70}>
                <article className="h-full rounded-2xl border border-white/10 bg-white/[0.04] p-5 transition duration-300 hover:-translate-y-1 hover:border-brand-400/30 hover:bg-white/[0.07]">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-brand-200 ring-1 ring-white/10">
                    <item.Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-sm font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-xs leading-5 text-brand-100/60">{item.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <SectionHeading eyebrow="Verification FAQ" title="A few more details." description="The questions merchants ask while they watch the first check run." />
            <Link href="/contact" className="btn btn-secondary mt-6">
              Ask us anything
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </Reveal>
          <Reveal delay={100}>
            <FaqList items={howFaqs} />
          </Reveal>
        </div>
      </section>

      <section className="bg-white pb-20">
        <div className="container-page">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-800 to-brand-night px-6 py-10 text-center text-white shadow-lift sm:px-12 sm:py-14">
              <div className="tibeb-light absolute inset-0 opacity-20" aria-hidden="true" />
              <div className="relative">
                <p className="eyebrow-light justify-center">Try the flow</p>
                <h2 className="display-2 mx-auto mt-4 max-w-2xl">See a verdict with your own receipt.</h2>
                <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-brand-100/70">
                  Join the early-access list, then bring a real payment to your first check. Ten free verifications every
                  month.
                </p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <Link href="/#download" className="btn btn-light group">
                    Get the app
                    <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </Link>
                  <Link href="/pricing" className="btn border border-white/20 text-white hover:bg-white/10">
                    Compare plans
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(howFaqs)) }} />
    </>
  );
}
