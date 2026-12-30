export const SITE = 'https://animeshbasak.com'
export const FILM = '/film/1'
export const NAME = 'Animesh Basak'
export const EMAIL = 'animeshsbasak@gmail.com'
export const WHATSAPP = 'https://wa.me/919971340719'
export const PROFILES = {
  LinkedIn: 'https://www.linkedin.com/in/animeshbasak',
  GitHub: 'https://github.com/animeshbasak',
  X: 'https://x.com/animeshsbasak',
  YouTube: 'https://www.youtube.com/@animeshbasak',
} as const
export const HOME_TITLE = 'Animesh Basak | Lead Frontend Engineer in Delhi NCR'
export const HOME_DESCRIPTION =
  'Lead engineer for frontend at Airtel Digital, New Delhi. 8 years in web and mobile products, and maker of AI tools like Trinetra and PAARTH. Open to lead roles.'

const PERSON = `${SITE}/#person`
export const person = {
  '@type': 'Person',
  '@id': PERSON,
  name: NAME,
  givenName: 'Animesh',
  familyName: 'Basak',
  url: SITE,
  image: `${SITE}${FILM}/og/home.jpg`,
  jobTitle: 'Lead Frontend Engineer',
  description:
    'Lead Frontend Engineer at Airtel Digital in Delhi NCR, India. Builds React, Next.js, TypeScript and React Native products, the services behind them, and AI tools of his own.',
  disambiguatingDescription: 'Lead frontend engineer in New Delhi, India, who also builds AI products. Maker of Trinetra, PAARTH and insaneFit.',
  worksFor: { '@type': 'Organization', name: 'Airtel Digital' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Inderprastha Engineering College' },
  address: { '@type': 'PostalAddress', addressLocality: 'New Delhi', addressRegion: 'Delhi NCR', addressCountry: 'IN' },
  knowsAbout: ['React', 'Next.js', 'TypeScript', 'React Native', 'Frontend architecture', 'Web performance', 'Backend for frontend', 'AI product engineering', 'AI agents', 'Model Context Protocol', 'Claude Code'],
  sameAs: Object.values(PROFILES),
}
export const personRef = { '@id': PERSON }
// pages that do not describe the person in full still say who it is
export const author = { '@type': 'Person', '@id': PERSON, name: NAME, url: SITE }
export const OG_HOME = [{ url: `${FILM}/og/home.jpg`, width: 1200, height: 630, alt: 'Animesh Basak, Lead Frontend Engineer, Delhi NCR' }]
export const website = { '@type': 'WebSite', '@id': `${SITE}/#website`, url: SITE, name: NAME, inLanguage: 'en', author: personRef }
export const graph = (...nodes: object[]) => JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c')
export const crumbs = (...items: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
})
