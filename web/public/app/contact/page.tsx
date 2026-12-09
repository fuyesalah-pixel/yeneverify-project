import type { Metadata } from 'next';
import Link from 'next/link';
import { FaqList } from '@/components/faq';
import { WaitlistForm } from '@/components/forms';
import {
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  CodeIcon,
  FileTextIcon,
  MailIcon,
  MapPinIcon,
  MessageIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
} from '@/components/icons';
import { Reveal } from '@/components/motion';
import { PageHero, SectionHeading } from '@/components/ui';
import { contactFaqs } from '@/lib/content';
import { faqJsonLd, pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';

export const metadata: Metadata = pageMetadata({
  title: 'Contact — support@mekatanker.shop',
  description:
    'Get in touch with Yene Verify. Support: support@mekatanker.shop. Join the launch waitlist for the Ethiopian payment verification app.',
  path: '/contact',
  keywords: ['Yene Verify contact', 'payment verification support Ethiopia'],
});

const channels = [
  {
    Icon: MessageIcon,
    label: 'Support',
    email: site.supportEmail,
    body: 'Verification results, app issues, account and billing questions.',
  },
  {
    Icon: CodeIcon,
    label: 'Partnerships & API',
    email: site.founderEmail,
    body: 'Pilots, branch deployments, volume pricing and API integration.',
  },
  {
    Icon: ShieldCheckIcon,
    label: 'Privacy & data',
    email: site.supportEmail,
    body: 'Access, correction or deletion requests for your business data.',
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={
          <>
            Talk to a human.
            <br />
            <span className="text-gradient">Not a ticket queue.</span>
          </>
        }
        description="Questions about the app, a verification result, or bringing Yene Verify to your team? Send us a note and we will get back to you."
      >
        <a href={`mailto:${site.supportEmail}`} className="btn btn-primary group">
          <MailIcon className="h-4 w-4" />
          Email support
        </a>
        <Link href="/#download" className="btn btn-secondary">
          Join the launch list
        </Link>
      </PageHero>

      <section className="section bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <div className="space-y-4">
            <Reveal>
              <SectionHeading
                eyebrow="Get in touch"
                title="The right inbox, first time."
                description="We handle support by email so there is a written record for you and for us."
              />
            </Reveal>

            {channels.map((channel, index) => (
              <Reveal key={channel.label} delay={index * 70}>
                <a
                  href={`mailto:${channel.email}`}
                  className="card card-hover group flex items-start gap-4 p-5"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-brand-100">
                    <channel.Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-ink">{channel.label}</span>
                      <ArrowRightIcon className="h-4 w-4 text-ink-muted transition group-hover:translate-x-0.5 group-hover:text-brand-dark" />
                    </span>
                    <span className="mt-0.5 block truncate text-xs font-medium text-brand-dark">{channel.email}</span>
                    <span className="mt-1 block text-[11px] leading-4 text-ink-muted">{channel.body}</span>
                  </span>
                </a>
              </Reveal>
            ))}

            <Reveal delay={220}>
              <div className="grid gap-3 rounded-2xl border border-line bg-brand-paper/60 p-5 sm:grid-cols-2">
                <div className="flex gap-3">
                  <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                  <div>
                    <p className="text-xs font-semibold text-ink">{site.location}</p>
                    <p className="text-[11px] text-ink-muted">Support by email</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                  <div>
                    <p className="text-xs font-semibold text-ink">One business day</p>
                    <p className="text-[11px] text-ink-muted">Typical reply time</p>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={280}>
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5">
                <div className="flex items-center gap-2">
                  <FileTextIcon className="h-4 w-4 text-amber-700" />
                  <p className="text-xs font-semibold text-amber-950">Reporting a verification result</p>
                </div>
                <p className="mt-1.5 text-[11px] leading-5 text-amber-900/70">
                  Include the reference number, a screenshot of the result and the approximate check time. It helps us look
                  at the exact bank response.
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={100}>
            <div>
              <ContactFormWrapper />
              <p className="mt-4 flex items-start gap-2 text-[11px] leading-5 text-ink-muted">
                <ShieldCheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                Please do not send bank passwords, PINs or full card numbers. We never need them to help you.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section bg-brand-mist">
        <div className="container-page">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-900 via-brand-800 to-brand-night p-6 text-white shadow-lift sm:p-10">
              <div className="tibeb-light absolute inset-0 opacity-20" aria-hidden="true" />
              <div className="relative grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:items-center">
                <div>
                  <p className="eyebrow-light">
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                    Launch list
                  </p>
                  <h2 className="display-3 mt-3 text-white">Want the app first?</h2>
                  <p className="mt-3 max-w-xl text-sm leading-7 text-brand-100/65">
                    The Android test build is ready to install from our download section — or join the list and we will email you when the Play Store release lands.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2 text-[10px] font-medium text-brand-100/55">
                    {[site.app.minAndroid, site.app.size, site.app.languages].map((fact) => (
                      <span key={fact} className="inline-flex items-center gap-1.5">
                        <CheckIcon className="h-3 w-3 text-brand-lime" strokeWidth={3} />
                        {fact}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                  <WaitlistForm source="contact" tone="dark" />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <SectionHeading eyebrow="Contact FAQ" title="Quick answers." description="The things people usually ask before sending the first email." />
            <div className="mt-6 rounded-2xl border border-line bg-brand-paper/60 p-4">
              <p className="flex items-center gap-2 text-xs font-semibold text-ink">
                <SmartphoneIcon className="h-4 w-4 text-brand-700" />
                Prefer to see the product first?
              </p>
              <Link href="/how-it-works" className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-dark hover:underline">
                See how verification works
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <FaqList items={contactFaqs} />
          </Reveal>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(contactFaqs)) }} />
    </>
  );
}

function ContactFormWrapper() {
  return <ContactFormLazy />;
}

// Kept as a tiny wrapper so the page stays a server component.
import { ContactForm } from '@/components/forms';

function ContactFormLazy() {
  return <ContactForm />;
}
