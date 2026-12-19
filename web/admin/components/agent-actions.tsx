'use client';

import * as React from 'react';
import { updateAgent, toggleAgentActive } from '@/lib/actions';
import type { Agent } from '@/lib/types';

const INPUT = 'h-9 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand';

export function AgentActions({ agent, returnTo }: { agent: Agent; returnTo: string }) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="rounded-md border border-line px-2 py-1 text-xs font-medium text-ink hover:bg-brand-mist"
        >
          {open ? 'Close' : 'Edit'}
        </button>
        <form action={toggleAgentActive}>
          <input type="hidden" name="agentId" value={agent.id} />
          <input type="hidden" name="returnTo" value={returnTo} />
          <input type="hidden" name="next" value={agent.isActive ? 'false' : 'true'} />
          <button
            type="submit"
            className={`rounded-md border px-2 py-1 text-xs font-medium ${agent.isActive ? 'border-rose-200 text-rose-700 hover:bg-rose-50' : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'}`}
          >
            {agent.isActive ? 'Deactivate' : 'Activate'}
          </button>
        </form>
      </div>

      {open ? (
        <form action={updateAgent} className="grid gap-2 rounded-lg border border-line bg-brand-mist/30 p-3 sm:grid-cols-2 lg:min-w-[520px]">
          <input type="hidden" name="agentId" value={agent.id} />
          <input type="hidden" name="returnTo" value={returnTo} />
          <input type="hidden" name="isActive" value={agent.isActive ? 'true' : 'false'} />
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-ink-soft">Name</span>
            <input name="name" defaultValue={agent.name} required className={INPUT} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-ink-soft">Code</span>
            <input name="code" defaultValue={agent.code} required className={`${INPUT} font-mono uppercase`} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-ink-soft">Phone</span>
            <input name="phone" defaultValue={agent.phone ?? ''} className={INPUT} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-medium text-ink-soft">Email</span>
            <input name="email" type="email" defaultValue={agent.email ?? ''} className={INPUT} />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-[11px] font-medium text-ink-soft">Notes</span>
            <input name="notes" defaultValue={agent.notes ?? ''} className={INPUT} />
          </label>
          <div className="sm:col-span-2 flex gap-2">
            <button type="submit" className="h-9 rounded-lg bg-brand px-3 text-sm font-medium text-white hover:bg-brand-dark transition">
              Save changes
            </button>
            <button type="button" onClick={() => setOpen(false)} className="h-9 rounded-lg border border-line px-3 text-sm text-ink-soft hover:bg-white">
              Cancel
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}
