import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Around, CaseStudy, List, Schema, Tags } from '../../../components/site/bits'
import { OG_HOME, crumbs } from '../../../lib/site/config'
import { work } from '../../../lib/site/content'
type P = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => work.map((w) => ({ slug: w.slug }))
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params, w = work.find((x) => x.slug === slug)
  return w ? { title: w.title, description: w.description, alternates: { canonical: w.path }, openGraph: { title: w.title, description: w.description, url: w.path, images: OG_HOME } } : {}
}
export default async function Page({ params }: P) {
  const { slug } = await params, i = work.findIndex((x) => x.slug === slug)
  if (i < 0) notFound()
  const w = work[i], at = (n: number) => work[(i + n + work.length) % work.length]
  return <>
    <h1>{w.h1}</h1>
    <p className="meta">{w.dates}</p>
    <p className="lead">{w.line}</p>
    <p style={{ marginTop: 18 }}>{w.text}</p>
    {w.cases ? <><h2>Selected work</h2>{w.cases.map((c) => <CaseStudy key={c.name} c={c} />)}</> : null}
    <h2>{w.cases ? 'Also at Airtel' : 'What I did there'}</h2>
    <List items={w.did} />
    <Tags items={w.tags} label="Used there" />
    <Around prev={at(-1)} next={at(1)} />
    <Schema nodes={[crumbs(['Home', '/'], ['Work', '/work'], [w.name, w.path])]} />
  </>
}
