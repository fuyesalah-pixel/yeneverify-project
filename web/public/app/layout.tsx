import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import './globals.css';
import { BackToTop, ScrollProgress } from '@/components/motion';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { generalFaqs } from '@/lib/content';
import { site } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: 'Yene Verify — Verify Ethiopian bank payments in seconds',
    template: '%s | Yene Verify',
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: 'Yene Verify', url: site.url }],
  creator: 'Yene Verify',
  publisher: 'Yene Verify',
  category: 'finance',
  keywords: [
    'Ethiopian payment verification',
    'verify CBE receipt',
    'Telebirr verification',
    'fake receipt Ethiopia',
    'duplicate payment detection',
    'Yene Verify',
    'ETB payments',
    'bank receipt checker',
  ],
  alternates: { canonical: '/' },
  manifest: '/manifest.webmanifest',
  openGraph: {
    title: 'Yene Verify — Verify Ethiopian bank payments in seconds',
    description: site.description,
    url: site.url,
    siteName: site.name,
    locale: 'en_ET',
    type: 'website',
    images: [{ url: '/app-icon-1024.png', width: 1024, height: 1024, alt: 'Yene Verify app icon' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Yene Verify — Verify Ethiopian bank payments in seconds',
    description: site.description,
    images: ['/app-icon-1024.png'],
  },
  icons: {
    icon: [
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/app-icon-1024.png',
  },
  appleWebApp: {
    capable: true,
    title: site.name,
    statusBarStyle: 'default',
  },
  formatDetection: { telephone: false, address: false, email: false },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#026932',
  colorScheme: 'light',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${site.url}/#organization`,
      name: site.name,
      url: site.url,
      logo: `${site.url}/app-icon-1024.png`,
      email: site.supportEmail,
      description: site.description,
      foundingLocation: { '@type': 'Place', name: 'Addis Ababa, Ethiopia' },
      areaServed: { '@type': 'Country', name: 'Ethiopia' },
    },
    {
      '@type': 'WebSite',
      '@id': `${site.url}/#website`,
      url: site.url,
      name: site.name,
      description: site.description,
      publisher: { '@id': `${site.url}/#organization` },
      inLanguage: 'en',
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${site.url}/#app`,
      name: site.name,
      operatingSystem: 'Android 8.0+',
      applicationCategory: 'FinanceApplication',
      description:
        'Yene Verify checks Ethiopian bank and wallet payment receipts against official records and returns a Verified, Fake, Duplicate or Needs Review verdict.',
      url: site.url,
      softwareVersion: site.app.version,
      offers: {
        '@type': 'AggregateOffer',
        lowPrice: '0',
        highPrice: '1999',
        priceCurrency: 'ETB',
        offerCount: 4,
      },
      featureList: [
        'Verify CBE, Telebirr, Awash, Dashen, Abyssinia, M-Pesa and Zemen payments',
        'Duplicate receipt detection',
        'Branch and staff management',
        'Verification analytics',
        'Exportable audit trail',
        'Needs Review fallback when a bank record is ambiguous',
      ],
    },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Ethiopic:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important;transition:none!important}`}</style>
        </noscript>
      </head>
      <body className="min-h-screen overflow-x-hidden bg-brand-paper text-ink">
        <Link href="#content" className="skip-link">
          Skip to content
        </Link>
        <ScrollProgress />
        <SiteHeader />
        <main id="content" className="animate-page-in">
          {children}
        </main>
        <SiteFooter />
        <BackToTop />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
