import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { FILM, HOME_DESCRIPTION, HOME_TITLE, NAME, SITE } from '../lib/site/config'
import './site.css'

const geist = localFont({ src: './_fonts/geist.woff2', weight: '100 900', variable: '--geist', display: 'swap' })
export const viewport: Viewport = { themeColor: '#08090a', colorScheme: 'dark' }
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: HOME_TITLE, template: `%s | ${NAME}` },
  description: HOME_DESCRIPTION,
  authors: [{ name: NAME, url: SITE }],
  creator: NAME,
  openGraph: { siteName: NAME, locale: 'en_IN', type: 'website', images: [{ url: `${FILM}/og/home.jpg`, width: 1200, height: 630, alt: 'Animesh Basak, Lead Frontend Engineer, Delhi NCR' }] },
  twitter: { card: 'summary_large_image', creator: '@animeshsbasak' },
}
const NAV = [['/work', 'Work'], ['/apps', 'Apps'], ['/blog', 'Writing'], ['/about', 'About'], ['/contact', 'Contact']] as const

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {/* plain links: the home page is a film without React, so every step is a normal page load */}
        <header className="bar">
          <a className="home" href="/">Animesh<span>&nbsp;Basak</span></a>
          <nav aria-label="Main">{NAV.map(([href, label]) => <a key={href} href={href}>{label}</a>)}</nav>
        </header>
        <main id="main">{children}</main>
        <footer><div><p>Animesh Basak, Lead Frontend Engineer, New Delhi.</p><a href="https://www.linkedin.com/in/animeshbasak">LinkedIn</a><a href="https://github.com/animeshbasak">GitHub</a><a href="/resume.pdf">Résumé</a><a href="/">Watch the film</a></div></footer>
        {process.env.VERCEL ? <script defer src="/_vercel/insights/script.js" /> : null}
      </body>
    </html>
  )
}
