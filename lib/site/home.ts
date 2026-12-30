import fs from 'node:fs'
import path from 'node:path'
import { FILM, HOME_DESCRIPTION, HOME_TITLE, NAME, SITE, WHATSAPP, EMAIL, graph, person, personRef, website } from './config'
import { products, work } from './content'
import { filmScript } from './film-script'
import { getPublicPosts } from '../portfolio/public-blog'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const years = (d: string) => d.replace(/[A-Z][a-z]{2} /g, '').replace('2021 to 2021', '2021')
const bar = (p: (typeof products)[number]) => (p.link ? p.link[1].replace(/^https:\/\/(www\.)?/, '') : p.status)
const row = (href: string, a: string, b: string) => `<li><a href="${href}"><b>${esc(a)}</b> <span>${esc(b)}</span></a></li>`

// the film gets longer with every product, the same sum as in film.js
const LONG = (42.4 + products.length * 0.9) / 42.4

/** The home page is plain HTML plus the film script. No framework code is sent to the browser. */
export async function homeHtml() {
  const image = `${SITE}${FILM}/og/home.jpg`
  const head = `<title>${esc(HOME_TITLE)}</title>
<meta name="description" content="${esc(HOME_DESCRIPTION)}">
<link rel="canonical" href="${SITE}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="author" content="${NAME}"><meta name="theme-color" content="#08090a">
<meta property="og:type" content="website"><meta property="og:site_name" content="${NAME}"><meta property="og:locale" content="en_IN"><meta property="og:url" content="${SITE}">
<meta property="og:title" content="${esc(HOME_TITLE)}"><meta property="og:description" content="${esc(HOME_DESCRIPTION)}">
<meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Animesh Basak, Lead Frontend Engineer, Delhi NCR">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:creator" content="@animeshsbasak">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-icon.png">
<script type="application/ld+json">${graph(person, website, { '@type': 'WebPage', '@id': `${SITE}/#page`, url: SITE, name: HOME_TITLE, description: HOME_DESCRIPTION, about: personRef, isPartOf: { '@id': `${SITE}/#website` }, primaryImageOfPage: image })}</script>`
  const cards = products.map((p) => `<a class="appcard" href="${p.path}" data-open="${p.id}"><b>${esc(p.name)}</b> <span>${esc(p.kind)}</span><i>${esc(bar(p))}</i><div><img data-src="${FILM}/media/${p.id}.webp" alt="" width="1280" height="720"></div></a>`).join('')
  const list = work.map((w) => `<a href="${w.path}" data-open="${w.id}"><b>${esc(w.name)}</b> <span>${years(w.dates)}</span></a>`).join('')
  const text = `
<h2 id="th">Lead Frontend Engineer and AI product builder in Delhi NCR</h2>
<p>I’m Animesh Basak. I lead a squad of 5 to 7 engineers at Airtel Digital in New Delhi, on the Airtel Thanks app. I have 8 years in web and mobile products. Today I work with React, TypeScript, Next.js and React Native, and I design the services behind the screens too. After work I build AI tools and apps of my own.</p>
<p>I am open to Lead, Staff and Senior Frontend roles in Delhi NCR. I also fit AI product and full-stack work. <a href="/about">More about me and where I fit</a>.</p>
<h3>Where I have worked</h3><ul role="list">${work.map((w) => row(w.path, w.name, w.line)).join('')}</ul>
<h3>Apps and AI products I build</h3><ul role="list">${products.map((p) => row(p.path, p.name, `${p.kind}. ${p.status}.`)).join('')}</ul>
<h3>Writing</h3><ul role="list">${getPublicPosts().map((p) => `<li><a style="display:block" href="/blog/${p.slug}"><b>${esc(p.title)}</b></a></li>`).join('')}</ul><p><a href="/blog">All writing</a></p>
<h3>Say hey</h3><p><a href="${WHATSAPP}">WhatsApp me</a>, write to <a href="mailto:${EMAIL}">${EMAIL}</a>, or <a href="/resume.pdf">open my résumé</a>.</p>
<p class="small">About the film: the figure of me, the rooms and the close-ups are AI-generated clips that I directed and edited. The glasses on their own are rendered in Blender. The app screens are real, with sample data. The gym logging screen is redrawn with my own numbers.</p>`
  const fill: Record<string, string> = { VH: String(3900 * LONG), LVH: String(4100 * LONG), SCRIPT: (await filmScript()).url, HEAD: head, WORK: list, CARDS: cards, TEXT: text, ANALYTICS: process.env.VERCEL ? '<script defer src="/_vercel/insights/script.js"></script>' : '' }
  return fs.readFileSync(path.join(process.cwd(), 'lib/site/film.html'), 'utf8').replace(/\{\{([A-Z]+)\}\}/g, (_, k) => fill[k] ?? '')
}
