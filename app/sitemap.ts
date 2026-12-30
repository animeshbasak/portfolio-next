import type { MetadataRoute } from 'next'
import { SITE } from '../lib/site/config'
import { products, work } from '../lib/site/content'
import { getPublicPosts } from '../lib/portfolio/public-blog'
export const dynamic = 'force-static'
const UPDATED = '2026-12-30'
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...['', '/about', '/work', '/apps', '/blog', '/contact', ...work.map((w) => w.path), ...products.map((p) => p.path)].map((p) => ({ url: `${SITE}${p}`, lastModified: UPDATED })),
    ...getPublicPosts().map((p) => ({ url: `${SITE}/blog/${p.slug}`, lastModified: p.date })),
  ]
}
