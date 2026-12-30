import type { Metadata } from 'next'
import { Schema } from '../../components/site/bits'
import { FILM, SITE, crumbs } from '../../lib/site/config'
import { products } from '../../lib/site/content'
export const metadata: Metadata = {
  title: 'Apps and AI products I build',
  description: 'Nine products by Animesh Basak: an open-source router for Claude Code, a Mac app that stays awake for AI agents, and apps for fitness, money and medical papers.',
  alternates: { canonical: '/apps' },
}
export default function Page() {
  return <>
    <h1>Apps and AI products I build</h1>
    <p className="lead">What I make after work. I own the idea, the architecture, the design, the testing and the release.</p>
    <ul className="cards" role="list">{products.map((p, i) => <li key={p.id}><a href={p.path}><img src={`${FILM}/media/${p.id}.webp`} alt="" width={1280} height={720} loading={i > 2 ? 'lazy' : undefined} decoding="async" /><b>{p.name}</b>{' '}<span>{p.kind}</span>{' '}<small>{p.status}</small></a></li>)}</ul>
    <Schema nodes={[crumbs(['Home', '/'], ['Apps', '/apps']), { '@type': 'ItemList', name: 'Apps by Animesh Basak', itemListElement: products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, url: SITE + p.path })) }]} />
  </>
}
