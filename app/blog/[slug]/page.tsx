import type { Metadata } from 'next'
import type { ComponentProps, ReactNode } from 'react'
import { MDXRemote } from 'next-mdx-remote/rsc'
import { notFound } from 'next/navigation'
import { Around, Schema, day } from '../../../components/site/bits'
import { FILM, OG_HOME, SITE, crumbs, person, personRef } from '../../../lib/site/config'
import { getPublicPostBySlug, getPublicPosts } from '../../../lib/portfolio/public-blog'
type P = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => getPublicPosts().map((p) => ({ slug: p.slug }))
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const p = getPublicPostBySlug((await params).slug)
  return p ? { title: p.title, description: p.excerpt, alternates: { canonical: `/blog/${p.slug}` }, openGraph: { type: 'article', title: p.title, description: p.excerpt, url: `/blog/${p.slug}`, publishedTime: p.date, authors: [`${SITE}/about`], images: OG_HOME } } : {}
}
const parts = {
  a: ({ href = '', children }: ComponentProps<'a'>) => <a href={href}>{children}</a>,
  pre: (props: ComponentProps<'pre'>) => <pre tabIndex={0} role="group" aria-label="Code" {...props} />,
  Callout: ({ children }: { children: ReactNode }) => <aside>{children}</aside>,
  PullQuote: ({ children, attr }: { children: ReactNode; attr?: string }) => <blockquote>{children}{attr ? <cite>{attr}</cite> : null}</blockquote>,
}
export default async function Page({ params }: P) {
  const post = getPublicPostBySlug((await params).slug)
  if (!post) notFound()
  const all = getPublicPosts(), i = all.findIndex((p) => p.slug === post.slug), at = (n: number) => { const p = all[(i + n + all.length) % all.length]; return { path: `/blog/${p.slug}`, name: p.title } }
  return <article className="post">
    <h1>{post.title}</h1>
    <p className="meta">By <a href="/about">Animesh Basak</a>, <time dateTime={post.date}>{day(post.date)}</time>. {post.readTime} min read.</p>
    <p className="lead">{post.excerpt}</p>
    <div className="body"><MDXRemote source={post.content} components={parts} /></div>
    <Around prev={at(1)} next={at(-1)} />
    <Schema nodes={[person, { '@type': 'BlogPosting', headline: post.title, description: post.excerpt, datePublished: post.date, url: `${SITE}/blog/${post.slug}`, mainEntityOfPage: `${SITE}/blog/${post.slug}`, image: `${SITE}${FILM}/og/home.jpg`, author: personRef, publisher: personRef, keywords: post.tags?.join(', ') }, crumbs(['Home', '/'], ['Writing', '/blog'], [post.title, `/blog/${post.slug}`])]} />
  </article>
}
