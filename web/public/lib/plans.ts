import packages from './packages.json';

export type Plan = {
  code: string;
  name: string;
  nameAm?: string;
  priceMinor: number | null;
  currency: string;
  creditsPerMonth: number | null;
  unlimited: boolean;
  custom: boolean;
  maxSubMerchants: number | null;
  features: string[];
  featuresAm?: string[];
  paymentRequired: boolean;
  isDefault?: boolean;
};

// Every package row carries an editorial `_comment`, so filter on the plan code
// itself rather than on the comment field (which would remove every plan).
export const plans = (packages as (Plan & { _comment?: string })[]).filter(
  (p) => typeof p.code === 'string' && p.code.length > 0,
);

export const mainPlans = plans.filter((p) => p.code !== 'API');
export const apiPlan = plans.find((p) => p.code === 'API');

export function formatPrice(plan: Plan): { amount: string; cadence: string } {
  if (plan.custom) return { amount: 'Custom', cadence: 'Talk to us' };
  if (plan.priceMinor === 0) return { amount: 'Free', cadence: 'forever' };
  const birr = (plan.priceMinor ?? 0) / 100;
  return { amount: `${birr.toLocaleString('en-US')} ETB`, cadence: 'per month' };
}

export function allowanceLabel(plan: Plan): string {
  if (plan.unlimited) return 'Unlimited verifications';
  if (plan.creditsPerMonth) return `${plan.creditsPerMonth.toLocaleString('en-US')} verifications / month`;
  return 'Custom volume';
}

export function subMerchantLabel(plan: Plan): string {
  if (plan.maxSubMerchants === null) return 'Unlimited sub-merchants';
  if (plan.maxSubMerchants === 1) return '1 sub-merchant';
  return `${plan.maxSubMerchants} sub-merchants`;
}

export const planBadges: Record<string, string | undefined> = {
  FREE: 'Start here',
  PREMIUM: 'Individuals',
  BUSINESS: 'Teams',
  BUSINESS_PRO: 'Multi-branch',
  API: 'Platforms',
};

export const planBlurbs: Record<string, string> = {
  FREE: 'Try the full verification flow on a small volume.',
  PREMIUM: 'Unlimited checks for a single shop or freelancer.',
  BUSINESS: 'More volume, branch accounts and analytics for growing teams.',
  BUSINESS_PRO: 'Unlimited verifications and sub-merchants for larger operations.',
  API: 'Embed payment verification into your own product.',
};
