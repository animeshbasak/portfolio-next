import type { Metadata } from 'next'
import { Schema, day } from '../../components/site/bits'
import { SITE, author, crumbs } from '../../lib/site/config'
import { getPublicPosts } from '../../lib/portfolio/public-blog'
export const metadata: Metadata = {
  title: 'Writing on frontend, AI agents and engineering',
  description: 'Notes by Animesh Basak on production frontend work, Lighthouse and performance, AI coding agents, RAG, design documents and staff engineer interviews.',
  alternates: { canonical: '/blog' },
}
export default function Page() {
  const posts = getPublicPosts()
  return <>
    <h1>Writing</h1>
    <p className="lead">What I learned building at work and after it.</p>
    <ul className="rows" role="list">{posts.map((p) => <li key={p.slug}><a href={`/blog/${p.slug}`}><b>{p.title}</b>{' '}<span><time dateTime={p.date}>{day(p.date)}</time></span>{' '}<em>{p.excerpt}</em></a></li>)}</ul>
    <Schema nodes={[{ '@type': 'Blog', '@id': `${SITE}/blog#blog`, url: `${SITE}/blog`, name: 'Writing by Animesh Basak', author }, crumbs(['Home', '/'], ['Writing', '/blog'])]} />
  </>
}
