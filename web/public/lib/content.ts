export type Bank = {
  code: string;
  name: string;
  short: string;
  initials: string;
  color: string;
  note: string;
  example: string;
  status: 'instant' | 'review';
};

/**
 * Canonical bank list mirrored from shared/contracts/bank-codes.json.
 * `review` reflects adapters that can fall back to a human-friendly
 * NEEDS_REVIEW verdict rather than an automatic confirmation.
 */
export const banks: Bank[] = [
  {
    code: 'CBE',
    name: 'Commercial Bank of Ethiopia',
    short: 'CBE',
    initials: 'CB',
    color: '#7A2E8E',
    note: 'Reference checked against the official CBE receipt record.',
    example: 'FT24305983477',
    status: 'instant',
  },
  {
    code: 'TELEBIRR',
    name: 'Telebirr',
    short: 'Telebirr',
    initials: 'TB',
    color: '#00A0E1',
    note: 'Verified through the official Telebirr transaction record.',
    example: 'DEV1234567',
    status: 'instant',
  },
  {
    code: 'AWASH',
    name: 'Awash Bank',
    short: 'Awash',
    initials: 'AW',
    color: '#F5A623',
    note: 'Reference matched against the Awash receipt page.',
    example: '2KEX10DJ7F-575JQI',
    status: 'instant',
  },
  {
    code: 'DASHEN',
    name: 'Dashen Bank',
    short: 'Dashen',
    initials: 'DS',
    color: '#1E3A8A',
    note: 'Checked when the record is available, otherwise sent to review.',
    example: 'Varies by receipt',
    status: 'review',
  },
  {
    code: 'ABYSSINIA',
    name: 'Bank of Abyssinia',
    short: 'Abyssinia',
    initials: 'AB',
    color: '#8B0000',
    note: 'Cross-checks the reference and the receipt account digits.',
    example: 'FT243059834AB',
    status: 'review',
  },
  {
    code: 'MPESA',
    name: 'M-Pesa Ethiopia',
    short: 'M-Pesa',
    initials: 'MP',
    color: '#E60000',
    note: 'Safaricom record and receipt PDF matched automatically.',
    example: 'SBC12345XY',
    status: 'instant',
  },
  {
    code: 'ZEMEN',
    name: 'Zemen Bank',
    short: 'Zemen',
    initials: 'ZM',
    color: '#006B54',
    note: 'Reference and PDF record checked against Zemen’s receipt.',
    example: '108IBET252931385',
    status: 'instant',
  },
];

export type Faq = { q: string; a: string };

export const generalFaqs: Faq[] = [
  {
    q: 'How does Yene Verify actually work?',
    a: 'You photograph the customer’s payment confirmation or upload it from your gallery. Yene Verify reads the bank, amount, date and reference with OCR, then checks that reference against the bank’s official record. You get one clear verdict: Verified, Fake, Duplicate or Needs Review.',
  },
  {
    q: 'Which banks and wallets are supported?',
    a: 'CBE, Telebirr, Awash, Dashen, Bank of Abyssinia, M-Pesa and Zemen. Coverage is checked against each bank’s public receipt record. When a record cannot be confirmed automatically, the result is Needs Review instead of a guess.',
  },
  {
    q: 'Can it catch fake screenshots?',
    a: 'Yes — a receipt that looks perfect but has no matching bank record is flagged as Fake. Yene Verify also checks that the amount, sender details and reference agree with the bank record, not just the picture.',
  },
  {
    q: 'How does duplicate detection work?',
    a: 'Every verified reference is stored against your account. If the same receipt is presented again — by another customer or at another branch — it is flagged as Duplicate before the order leaves the counter.',
  },
  {
    q: 'Do my staff need training?',
    a: 'No. If someone can take a photo, they can verify a payment. The app shows a large, labelled verdict and the bank details behind it, so staff know exactly what to do next.',
  },
  {
    q: 'Is my business data safe?',
    a: 'Receipt data is encrypted in transit. Access is role-based, so owners decide who can verify, view history and export records. Yene Verify does not store card numbers or PINs. Read the Privacy Policy for the full picture.',
  },
  {
    q: 'How much does it cost?',
    a: 'There is a free plan with 10 verifications a month. Premium is 199 ETB/month for unlimited checks, Business is 999 ETB/month for teams, and Business Pro is 1,999 ETB/month for unlimited branches. See Pricing for the full comparison.',
  },
  {
    q: 'When can I download the app?',
    a: 'The Android app is available now as a direct install — use the download button in the Get the app section (Android 8.0+). Google Play and iOS are still in the works; join the early-access list and we will email you when they land.',
  },
];

export const pricingFaqs: Faq[] = [
  {
    q: 'Are prices in Ethiopian Birr?',
    a: 'Yes. Every plan is priced in ETB and billed monthly. There are no setup fees and no long-term contract.',
  },
  {
    q: 'What happens if I run out of verifications?',
    a: 'You can keep your history and analytics, but new verifications pause until your monthly credits reset or you move to a higher plan. We will warn you before you reach the limit.',
  },
  {
    q: 'Can I change plans later?',
    a: 'Yes. Upgrade or downgrade at any time. Upgrades take effect immediately and the new monthly allowance is applied to your account.',
  },
  {
    q: 'How do sub-merchants count?',
    a: 'A sub-merchant is a branch, staff account or separate till that shares your subscription. Free and Premium include 1, Business includes 10, and Business Pro includes unlimited sub-merchants.',
  },
  {
    q: 'Do you offer annual or volume pricing?',
    a: 'For high-volume teams, banks and fintechs, our API Integration plan includes custom volume pricing, webhook support and an SLA. Contact us and we will scope it with you.',
  },
  {
    q: 'Is there a free trial for paid plans?',
    a: 'The Free plan lets you test the complete verification flow with 10 checks every month. If you need a short team pilot, contact us and we will set one up.',
  },
];

export const howFaqs: Faq[] = [
  {
    q: 'What exactly is checked?',
    a: 'The bank, amount, date, sender/receiver details and transaction reference are read from the receipt. The reference is then matched against the bank’s official record, and the duplicate ledger is checked before a verdict is returned.',
  },
  {
    q: 'What does Needs Review mean?',
    a: 'It means the bank record was ambiguous or temporarily unavailable. Instead of guessing, Yene Verify shows you the reference and the details it could read so your team can finish the check manually.',
  },
  {
    q: 'How fast is a typical verification?',
    a: 'Most checks finish in under 10 seconds once the receipt is captured. A slow bank response can add a few seconds; the app always shows what it is doing.',
  },
  {
    q: 'Does the app work on a normal phone?',
    a: 'Yes. The Android app is built for everyday phones and does not need special hardware. You only need an internet connection for the bank check.',
  },
  {
    q: 'Can I verify a receipt from the gallery?',
    a: 'Yes. Take a photo at the till or upload a screenshot from the gallery. The camera and gallery are the only two capture options — deliberately simple.',
  },
];

export const contactFaqs: Faq[] = [
  {
    q: 'How quickly will I hear back?',
    a: 'We reply to most messages within one business day. Support is handled by email so there is a written record for you and for us.',
  },
  {
    q: 'I think a verification result is wrong. What should I do?',
    a: 'Email the reference number and a screenshot of the result to support. We will review the bank response and the duplicate ledger with you.',
  },
  {
    q: 'Can my business join a pilot?',
    a: 'Yes. Tell us your business type, number of branches and monthly verification volume. We are onboarding a small number of early teams.',
  },
  {
    q: 'I want to integrate Yene Verify into my own product.',
    a: 'Our API Integration plan includes REST API access, webhooks, volume pricing and an SLA. Send us a short note about your product and expected volume.',
  },
];

export type Verdict = {
  name: string;
  tone: 'success' | 'danger' | 'warning' | 'info';
  description: string;
  next: string;
};

export const verdicts: Verdict[] = [
  {
    name: 'Verified',
    tone: 'success',
    description: 'The reference exists and the receipt details match the bank record.',
    next: 'Serve the customer with confidence.',
  },
  {
    name: 'Fake',
    tone: 'danger',
    description: 'No matching record was found, or the amount and details do not add up.',
    next: 'Ask for another form of payment.',
  },
  {
    name: 'Duplicate',
    tone: 'warning',
    description: 'This exact receipt has already been verified against your account.',
    next: 'Check the original transaction before releasing goods.',
  },
  {
    name: 'Needs review',
    tone: 'info',
    description: 'The bank record is unclear or temporarily unavailable.',
    next: 'We hand you the details instead of guessing.',
  },
];

export type UseCase = {
  title: string;
  description: string;
  icon: 'coffee' | 'utensils' | 'bag' | 'truck';
  example: string;
};

export const useCases: UseCase[] = [
  {
    title: 'Coffee shops & cafés',
    description: 'Busy counters, quick handoffs, no time to call a bank.',
    icon: 'coffee',
    example: 'Check a Telebirr transfer before the next order is taken.',
  },
  {
    title: 'Restaurants',
    description: 'Table-side payments and large bills need a clean answer.',
    icon: 'utensils',
    example: 'Verify a CBE transfer while the guest is still at the table.',
  },
  {
    title: 'Retail & shops',
    description: 'Protect stock from reused screenshots and edited receipts.',
    icon: 'bag',
    example: 'Flag a duplicate receipt before goods leave the shop.',
  },
  {
    title: 'Delivery & freelancers',
    description: 'Confirm payments remotely without chasing screenshots.',
    icon: 'truck',
    example: 'Check an M-Pesa or Awash payment before dispatch.',
  },
];

export const values = [
  {
    title: 'Clarity over cleverness',
    body: 'A verdict should be obvious at a glance. We choose clear labels and plain language over technical noise.',
  },
  {
    title: 'Trust before growth',
    body: 'Real money is involved. We would rather return Needs Review than pretend a payment is confirmed.',
  },
  {
    title: 'Local by design',
    body: 'Ethiopian banks, Ethiopian payment habits, ETB pricing. Built in Addis for the businesses around us.',
  },
];

export const securityPoints = [
  {
    title: 'Checked at the source',
    body: 'References are matched against official bank records — OCR is only the first step, never the final answer.',
    icon: 'search',
  },
  {
    title: 'Nothing extra stored',
    body: 'No card numbers, no PINs, no bank credentials. Only the receipt details needed to verify and keep a record.',
    icon: 'lock',
  },
  {
    title: 'Role-based access',
    body: 'Owners decide who can verify, who can view history and who can export. Branch access stays scoped.',
    icon: 'users',
  },
  {
    title: 'Audit-ready by default',
    body: 'Every result is timestamped and tied to the staff member who ran it, so disputes have evidence.',
    icon: 'file',
  },
];
