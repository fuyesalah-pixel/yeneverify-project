'use client';

import { useId, useState } from 'react';
import { MinusIcon, PlusIcon } from '@/components/icons';
import type { Faq } from '@/lib/content';

export function FaqList({ items, tone = 'light', defaultOpen = 0 }: { items: Faq[]; tone?: 'light' | 'dark'; defaultOpen?: number }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const baseId = useId();

  return (
    <div className={`divide-y ${tone === 'dark' ? 'divide-white/10' : 'divide-line'}`}>
      {items.map((item, index) => {
        const isOpen = open === index;
        const buttonId = `${baseId}-button-${index}`;
        const panelId = `${baseId}-panel-${index}`;
        return (
          <div key={item.q}>
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? null : index)}
                className={`flex w-full items-center justify-between gap-4 py-5 text-left transition ${
                  tone === 'dark' ? 'text-white hover:text-brand-100' : 'text-ink hover:text-brand-dark'
                }`}
              >
                <span className="text-[15px] font-semibold leading-6 sm:text-base">{item.q}</span>
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
                    tone === 'dark'
                      ? 'bg-white/10 text-brand-100'
                      : isOpen
                        ? 'bg-brand-600 text-white'
                        : 'bg-brand-50 text-brand-700'
                  }`}
                >
                  {isOpen ? <MinusIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
                </span>
              </button>
            </h3>
            <div id={panelId} role="region" aria-labelledby={buttonId} className="accordion-panel" data-open={isOpen}>
              <div>
                <p className={`pb-5 pr-12 text-sm leading-7 ${tone === 'dark' ? 'text-brand-100/65' : 'text-ink-soft'}`}>
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
