import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Around, List, Schema, Tags } from '../../../components/site/bits'
import { FILM, SITE, author, crumbs } from '../../../lib/site/config'
import { products } from '../../../lib/site/content'
import { getPublicPosts } from '../../../lib/portfolio/public-blog'
type P = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }))
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params, p = products.find((x) => x.slug === slug)
  return p ? { title: p.title, description: p.description, alternates: { canonical: p.path }, openGraph: { title: p.title, description: p.description, url: p.path, images: [{ url: `${FILM}/og/${p.id}.jpg`, width: 1280, height: 720, alt: `${p.name}: ${p.kind}` }] } } : {}
}
export default async function Page({ params }: P) {
  const { slug } = await params, i = products.findIndex((x) => x.slug === slug)
  if (i < 0) notFound()
  const p = products[i], at = (n: number) => products[(i + n + products.length) % products.length]
  const posts = getPublicPosts().filter((x) => p.posts?.includes(x.slug))
  return <>
    <h1>{p.h1}</h1>
    <p className="meta">{p.status}</p>
    <p className="lead">{p.text}</p>
    {p.link || p.repo ? <div className="btns">{p.link ? <a className="btn" href={p.link[1]}>{p.link[0]}</a> : null}{p.repo && p.repo !== p.link?.[1] ? <a className="btn o" href={p.repo}>Source on GitHub</a> : null}</div> : null}
    <video className="film" src={`${FILM}/media/${p.id}.mp4`} poster={`${FILM}/media/${p.id}.webp`} width={1280} height={720} muted loop playsInline controls preload="none" aria-label={`${p.name} demo, no sound`} />
    <details className="shows"><summary>What the film shows, in words</summary><p>{p.shows}</p></details>
    <h2>What it does</h2>
    <List items={p.did} />
    {p.more?.map((m) => <section key={m.h}><h2>{m.h}</h2>{m.p ? <p>{m.p}</p> : null}{m.list ? <List items={m.list} /> : null}{m.code ? <pre tabIndex={0} role="group" aria-label="Command"><code>{m.code}</code></pre> : null}</section>)}
    {p.faq ? <><h2>Questions</h2>{p.faq.map(([q, a]) => <section key={q}><h3>{q}</h3><p>{a}</p></section>)}</> : null}
    {posts.length ? <><h2>I wrote about it</h2><ul>{posts.map((x) => <li key={x.slug}><a href={`/blog/${x.slug}`}>{x.title}</a></li>)}</ul></> : null}
    <Tags items={p.tags} label="Built with" />
    <Around prev={at(-1)} next={at(1)} />
    <Schema nodes={[
      { '@type': 'SoftwareApplication', '@id': `${SITE}${p.path}#app`, name: p.name, description: p.description, url: SITE + p.path, applicationCategory: p.category, operatingSystem: p.os, author, image: `${SITE}${FILM}/og/${p.id}.jpg`, ...(p.repo ? { sameAs: [p.repo], isAccessibleForFree: true } : {}) },
      { '@type': 'VideoObject', name: `${p.name} demo`, description: p.description, thumbnailUrl: `${SITE}${FILM}/og/${p.id}.jpg`, uploadDate: '2026-12-30T00:00:00+05:30', duration: `PT${p.seconds}S`, contentUrl: `${SITE}${FILM}/media/${p.id}.mp4` },
      crumbs(['Home', '/'], ['Apps', '/apps'], [p.name, p.path]),
    ]} />
  </>
}
