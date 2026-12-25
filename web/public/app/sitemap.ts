import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url;
  const routes = ['', '/how-it-works', '/pricing', '/about', '/contact', '/terms', '/privacy'];
  return routes.map((r) => ({ url: `${base}${r}/`, lastModified: new Date() }));
}
