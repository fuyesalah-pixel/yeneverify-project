export const site = {
  name: 'Yene Verify',
  legalName: 'Yene Verify',
  url: 'https://verify.togttrading.com',
  tagline: 'Verify any Ethiopian bank payment. In seconds.',
  description:
    'Verify CBE, Telebirr, Awash, Dashen, Abyssinia, M-Pesa, and Zemen payment receipts instantly. Detect duplicates and fake receipts for Ethiopian businesses.',
  supportEmail: 'support@mekatanker.shop',
  founderEmail: 'founder@yeneverify.com',
  location: 'Addis Ababa, Ethiopia',
  copyrightYear: 2026,
  app: {
    name: 'Yene Verify',
    version: '1.0.0',
    platform: 'Android',
    minAndroid: 'Android 7.0+ (API 24)',
    size: '~45 MB',
    languages: 'English & Amharic',
    playStoreUrl: null as string | null,
    appStoreUrl: null as string | null,
    earlyAccess: true,
    apk: {
      url: '/downloads/yene-verify-1.0.0-armeabi-v7a.apk?v=3',
      abi: 'armeabi-v7a (most compatible)',
      sizeLabel: '38 MB',
    },
    downloads: [
      {
        id: 'armeabi-v7a',
        label: 'Most compatible (recommended)',
        abi: 'armeabi-v7a',
        url: '/downloads/yene-verify-1.0.0-armeabi-v7a.apk?v=3',
        sizeLabel: '38 MB',
        recommended: true,
      },
      {
        id: 'arm64-v8a',
        label: 'Modern Android phones (64-bit, faster)',
        abi: 'arm64-v8a',
        url: '/downloads/yene-verify-1.0.0-arm64-v8a.apk?v=3',
        sizeLabel: '43 MB',
        recommended: false,
      },
      {
        id: 'x86_64',
        label: 'Chromebook / emulator (x86_64)',
        abi: 'x86_64',
        url: '/downloads/yene-verify-1.0.0-x86_64.apk?v=3',
        sizeLabel: '45 MB',
        recommended: false,
      },
    ],
  },
};

export const navLinks = [
  { href: '/how-it-works', label: 'How it works' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export const footerLinks = {
  product: [
    { href: '/how-it-works', label: 'How it works' },
    { href: '/pricing', label: 'Pricing' },
    { href: '/#download', label: 'Get the app' },
  ],
  company: [
    { href: '/about', label: 'About us' },
    { href: '/contact', label: 'Contact' },
    { href: '/contact', label: 'Partner with us' },
  ],
  legal: [
    { href: '/terms', label: 'Terms of service' },
    { href: '/privacy', label: 'Privacy policy' },
  ],
};
