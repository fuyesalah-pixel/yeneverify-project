'use client';

// One-click copy button used in the Review Queue detail view so an
// operator can copy the extracted reference number without selecting text.

import * as React from 'react';
import { Button } from '@/components/shadcn/button';

export function CopyButton({
  value,
  size = 'sm',
}: {
  /** Text to copy to the clipboard. */
  value: string;
  size?: 'sm' | 'default';
}) {
  const [copied, setCopied] = React.useState(false);

  async function handleCopy() {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked; the user can still select the text manually.
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size={size}
      onClick={handleCopy}
      aria-label={copied ? 'Copied' : 'Copy reference'}
      className="shrink-0"
    >
      {copied ? 'Copied' : 'Copy'}
    </Button>
  );
}
