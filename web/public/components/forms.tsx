'use client';

import { useId, useState, type FormEvent } from 'react';
import { postJson } from '@yene/web-shared';
import { ArrowRightIcon, CheckIcon, MailIcon, SendIcon } from '@/components/icons';
import { site } from '@/lib/site';

type FormState = 'idle' | 'submitting' | 'success' | 'error';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function WaitlistForm({
  source = 'website',
  tone = 'light',
  compact = false,
}: {
  source?: string;
  tone?: 'light' | 'dark';
  compact?: boolean;
}) {
  const id = useId();
  const [email, setEmail] = useState('');
  const [state, setState] = useState<FormState>('idle');
  const [message, setMessage] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = email.trim();

    if (!emailPattern.test(trimmed)) {
      setState('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    setState('submitting');
    setMessage('');

    const result = await postJson<{ ok: boolean }>('/waitlist', { email: trimmed, source });

    if (result.ok) {
      setState('success');
      setEmail('');
      return;
    }

    setState('error');
    setMessage(
      result.status === 429
        ? 'Too many attempts. Please try again in a little while.'
        : `We could not save that automatically. Email ${site.supportEmail} and we will add you.`,
    );
  }

  if (state === 'success') {
    return (
      <div
        className={`flex items-start gap-3 rounded-2xl border p-4 ${
          tone === 'dark' ? 'border-white/15 bg-white/10 text-white' : 'border-brand-200 bg-brand-50 text-brand-900'
        }`}
        role="status"
        aria-live="polite"
      >
        <span
          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
            tone === 'dark' ? 'bg-brand-lime/20 text-brand-100' : 'bg-brand-600 text-white'
          }`}
        >
          <CheckIcon className="h-4 w-4" strokeWidth={2.6} />
        </span>
        <div>
          <p className="text-sm font-semibold">You’re on the list.</p>
          <p className={`mt-1 text-xs leading-5 ${tone === 'dark' ? 'text-white/65' : 'text-brand-900/70'}`}>
            We’ll send one email when Yene Verify is ready to install. No noise in between.
          </p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="w-full" noValidate>
      <div className={`flex flex-col gap-2.5 ${compact ? '' : 'sm:flex-row'}`}>
        <div className="relative flex-1">
          <label htmlFor={id} className="sr-only">
            Email address
          </label>
          <MailIcon
            className={`pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 ${
              tone === 'dark' ? 'text-white/40' : 'text-ink-muted'
            }`}
          />
          <input
            id={id}
            type="email"
            name="email"
            inputMode="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (state === 'error') {
                setState('idle');
                setMessage('');
              }
            }}
            placeholder="you@business.com"
            aria-invalid={state === 'error'}
            aria-describedby={message ? `${id}-message` : `${id}-note`}
            className={`input pl-11 ${
              tone === 'dark'
                ? 'border-white/15 bg-white/10 text-white placeholder:text-white/35 focus:border-brand-300 focus:ring-brand-300/20'
                : ''
            }`}
            disabled={state === 'submitting'}
          />
        </div>
        <button type="submit" className={`btn ${tone === 'dark' ? 'btn-light' : 'btn-primary'} ${compact ? 'w-full' : ''}`} disabled={state === 'submitting'}>
          {state === 'submitting' ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
              Joining…
            </>
          ) : (
            <>
              Join the early-access list
              <ArrowRightIcon className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      <p
        id={`${id}-note`}
        className={`mt-2.5 text-[11px] leading-4 ${tone === 'dark' ? 'text-white/45' : 'text-ink-muted'}`}
      >
        One launch email. No spam, no sharing your address.
      </p>

      {message ? (
        <p
          id={`${id}-message`}
          role="alert"
          className={`mt-2 rounded-xl px-3 py-2 text-xs leading-5 ${
            tone === 'dark' ? 'bg-red-500/15 text-red-100' : 'bg-red-50 text-red-700'
          }`}
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}

export function ContactForm() {
  const [state, setState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [fallbackHref, setFallbackHref] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const business = String(data.get('business') ?? '').trim();
    const body = String(data.get('message') ?? '').trim();

    if (!emailPattern.test(email) || body.length < 5) {
      setState('error');
      setMessage('Add a valid email address and a slightly longer message.');
      return;
    }

    setState('submitting');
    setMessage('');

    const result = await postJson<{ ok: boolean }>('/contact', {
      name,
      email,
      business: business || undefined,
      message: body,
      source: 'contact-page',
    });

    if (result.ok) {
      form.reset();
      setState('success');
      return;
    }

    const subject = `Yene Verify enquiry from ${name || 'the website'}`;
    const mailBody = [
      `Name: ${name}`,
      `Email: ${email}`,
      business ? `Business: ${business}` : null,
      '',
      body,
    ]
      .filter(Boolean)
      .join('\n');

    setFallbackHref(
      `mailto:${site.supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(mailBody)}`,
    );
    setState('error');
    setMessage(
      result.status === 429
        ? 'Too many messages sent from this network. Please try again shortly, or email us directly.'
        : 'We could not send that automatically. Use the link below to email it instead.',
    );
  }

  if (state === 'success') {
    return (
      <div className="card p-6 sm:p-8" role="status" aria-live="polite">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
            <CheckIcon className="h-4 w-4" strokeWidth={2.6} />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">Message received.</p>
            <p className="mt-1 text-xs leading-5 text-ink-muted">
              We have your message and will reply to the email you gave us within one business day.
            </p>
            <button
              type="button"
              onClick={() => setState('idle')}
              className="btn btn-secondary btn-xs mt-4"
            >
              Send another message
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 sm:p-8" aria-label="Contact form" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block text-xs font-semibold text-ink">
            Your name
          </label>
          <input id="contact-name" name="name" required autoComplete="name" placeholder="Selam Tesfaye" className="input" />
        </div>
        <div>
          <label htmlFor="contact-email" className="mb-1.5 block text-xs font-semibold text-ink">
            Email address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@business.com"
            className="input"
          />
        </div>
      </div>

      <div className="mt-4">
        <label htmlFor="contact-business" className="mb-1.5 block text-xs font-semibold text-ink">
          Business <span className="font-normal text-ink-muted">(optional)</span>
        </label>
        <input id="contact-business" name="business" autoComplete="organization" placeholder="Yene Coffee · 2 branches" className="input" />
      </div>

      <div className="mt-4">
        <label htmlFor="contact-message" className="mb-1.5 block text-xs font-semibold text-ink">
          How can we help?
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          placeholder="Tell us about your business, the banks you use, and roughly how many payments you check each day."
          className="input resize-none"
        />
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] leading-4 text-ink-muted">
          We reply within one business day.
          <br />
          Prefer email? <a href={`mailto:${site.supportEmail}`} className="font-semibold text-brand-dark underline underline-offset-2">{site.supportEmail}</a>
        </p>
        <button type="submit" className="btn btn-primary shrink-0" disabled={state === 'submitting'}>
          {state === 'submitting' ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
              Sending…
            </>
          ) : (
            <>
              <SendIcon className="h-4 w-4" />
              Send message
            </>
          )}
        </button>
      </div>

      {state === 'error' ? (
        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">
          <p className="font-semibold">Message not sent.</p>
          <p className="mt-1 text-xs leading-5">
            {message}{' '}
            {fallbackHref ? (
              <a href={fallbackHref} className="font-semibold underline underline-offset-2">
                Open the email instead
              </a>
            ) : null}
          </p>
        </div>
      ) : null}
    </form>
  );
}
