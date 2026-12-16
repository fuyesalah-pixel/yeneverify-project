// Navigation model for the admin console. Kept plain so both the client shell
// and server components can read it.

export type NavItem = { href: string; label: string; icon: string };
export type NavGroup = { group: string; items: NavItem[] };

export const NAV: NavGroup[] = [
  {
    group: 'Overview',
    items: [{ href: '/dashboard', label: 'Dashboard', icon: 'grid' }],
  },
  {
    group: 'Operations',
    items: [
      { href: '/review-queue', label: 'Review queue', icon: 'check' },
      { href: '/manual-verify', label: 'Manual verify', icon: 'edit' },
      { href: '/fraud', label: 'Fraud & duplicates', icon: 'shield' },
      { href: '/users', label: 'Users', icon: 'users' },
      { href: '/agents', label: 'Agents', icon: 'users' },
    ],
  },
  {
    group: 'Money',
    items: [
      { href: '/subscriptions', label: 'Subscriptions', icon: 'repeat' },
      { href: '/payments-control', label: 'Payment control', icon: 'creditCard' },
      { href: '/reports', label: 'Reports & credits', icon: 'chart' },
      { href: '/credits/adjust', label: 'Adjust credits', icon: 'wallet' },
    ],
  },
  {
    group: 'Public website',
    items: [
      { href: '/messages', label: 'Messages', icon: 'mail' },
      { href: '/website', label: 'Launch leads', icon: 'globe' },
      { href: '/notifications', label: 'Notifications', icon: 'bell' },
    ],
  },
  {
    group: 'System',
    items: [
      { href: '/audit', label: 'Audit log', icon: 'list' },
      { href: '/health', label: 'System health', icon: 'pulse' },
      { href: '/settings', label: 'Platform config', icon: 'settings' },
    ],
  },
];

/** Human label for the section that owns the current URL. */
export function sectionForPath(pathname: string): string {
  for (const group of NAV) {
    for (const item of group.items) {
      if (pathname === item.href || pathname.startsWith(`${item.href}/`)) return item.label;
    }
  }
  return 'Console';
}

export function groupForPath(pathname: string): string {
  for (const group of NAV) {
    for (const item of group.items) {
      if (pathname === item.href || pathname.startsWith(`${item.href}/`)) return group.group;
    }
  }
  return 'Overview';
}
