import type { NextConfig } from 'next'

const move = (from: string, to: string) => ({ source: from, destination: to, permanent: true })
const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  poweredByHeader: false,
  distDir: process.env.PORTFOLIO_DEV === '1' ? '.next-dev' : '.next',
  async headers() {
    return [
      // the folder name is the version: a changed film goes into /film/2
      { source: '/film/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/:path*', headers: [{ key: 'X-Content-Type-Options', value: 'nosniff' }, { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' }] },
    ]
  },
  async redirects() {
    return [
      ...['/legacy', '/v6', '/v6/:path*', '/world', '/design-system', '/design-system/:path*', '/studio'].map((s) => move(s, '/')),
      ...['lakshya-7-source-unified-search', 'lakshya-v2-job-search-os', 'friday-phase-4-arena', 'insanemesh-ai-automation-architecture'].map((s) => move(`/blog/${s}`, '/blog')),
      // short addresses to the products' own sites, temporary so they can change
      ...['moolu', 'parchapedia'].map((p) => ({ source: `/${p}`, destination: `https://${p}.animeshbasak.com`, permanent: false })),
      move('/services', '/contact'), move('/profile', '/about'), move('/resume-public.pdf', '/resume.pdf'), move('/Animesh_Basak_Resume_2026.pdf', '/resume.pdf'),
      move('/work/paarth', '/apps/paarth'), move('/work/trinetra', '/apps/trinetra'), move('/work/lakshya', '/apps/lakshya-hub'), move('/work/trader', '/apps/paarth-trader'),
      ...['friday', 'insanemesh', 'tools'].map((s) => move(`/work/${s}`, '/apps')),
    ]
  },
}

export default nextConfig
