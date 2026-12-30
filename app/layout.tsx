import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { HOME_DESCRIPTION, HOME_TITLE, NAME, OG_HOME, SITE } from '../lib/site/config'
import './site.css'

const geist = localFont({ src: './_fonts/geist.woff2', weight: '100 900', variable: '--geist', display: 'swap' })
export const viewport: Viewport = { themeColor: '#08090a', colorScheme: 'dark' }
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: HOME_TITLE, template: `%s | ${NAME}` },
  description: HOME_DESCRIPTION,
  authors: [{ name: NAME, url: SITE }],
  creator: NAME,
  openGraph: { siteName: NAME, locale: 'en_IN', type: 'website', images: OG_HOME },
  twitter: { card: 'summary_large_image', creator: '@animeshsbasak' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.variable}>
      <body>
        {children}
        {/* the film adds panel addresses to the history: going back to one of them from here must load that page */}
        <script dangerouslySetInnerHTML={{ __html: "(p=>addEventListener('popstate',()=>{if(location.pathname!==p)location.reload()}))(location.pathname)" }} />
        {process.env.VERCEL ? <script defer src="/_vercel/insights/script.js" /> : null}
      </body>
    </html>
  )
}
