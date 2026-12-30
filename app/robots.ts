import type { MetadataRoute } from 'next'
export default function robots(): MetadataRoute.Robots {
  // Everyone is welcome, including the search crawlers of ChatGPT, Claude, Perplexity and Bing.
  return { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: 'https://animeshbasak.com/sitemap.xml' }
}
