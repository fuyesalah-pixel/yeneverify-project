import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Yene Verify — Ethiopian payment verification',
    short_name: 'Yene Verify',
    description: site.description,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#FBFCFB',
    theme_color: '#026932',
    lang: 'en',
    categories: ['finance', 'business', 'productivity'],
    icons: [
      { src: '/favicon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/app-icon-1024.png', sizes: '1024x1024', type: 'image/png', purpose: 'any' },
    ],
  };
}
