import type { Metadata } from 'next'
import { Schema } from '../../components/site/bits'
import { OG_HOME, SITE, crumbs, person, personRef, website } from '../../lib/site/config'
import { skills, work } from '../../lib/site/content'
export const metadata: Metadata = {
  title: 'About: frontend lead who builds AI products, Delhi NCR',
  description: 'Who I am, what I work with and where I fit: lead and staff frontend, AI product engineering, full-stack and forward deployed work, from New Delhi.',
  alternates: { canonical: '/about' }, openGraph: { type: 'profile', url: '/about', images: OG_HOME },
}
export default function Page() {
  return <>
    <h1>I’m Animesh Basak, a frontend lead who builds AI products</h1>
    <p className="lead">I lead a squad of 5 to 7 engineers at Airtel Digital in New Delhi, on an app used by 150M+ people a month. After work I design and build products of my own, most of them around AI agents.</p>
    <div className="btns"><a className="btn" href="/resume.pdf">Open résumé</a><a className="btn o" href="/contact">Contact me</a></div>
    <h2>Where I fit</h2>
    <h3>Lead, Staff and Senior Frontend Engineer</h3>
    <p>This is my main work. React, Next.js, TypeScript and React Native, with the design documents, reviews and production checks that go with leading a team. See <a href="/work/airtel">my work at Airtel</a> and <a href="/work/makemytrip">MakeMyTrip</a>.</p>
    <h3>AI product engineer</h3>
    <p>I have not held this title at a company. It is what I do on my own products. I build tools for AI coding agents: <a href="/apps/paarth">PAARTH</a>, an open-source router and memory for Claude Code, and <a href="/apps/trinetra">Trinetra</a>, which keeps a Mac awake while agents work. I use MCP servers, model routing, retrieval and local models, and I write down <a href="/blog/shipping-alone-with-ai-agents">the checks I keep</a> before anything ships.</p>
    <h3>Full-stack engineer</h3>
    <p>I design the backend-for-frontend layer behind the screens I build, and I have shipped Spring Boot services for address update, order validation and cancellation.</p>
    <h3>Forward deployed engineer</h3>
    <p>I have not held this title. The work overlaps with mine: take a messy customer problem, design the fix, build it across the interface and the service, and stay until it works in production. The <a href="/work/airtel">Airtel address change</a> is one example.</p>
    <h2>What I work with</h2>
    {(skills as [string, string][]).map(([a, b]) => <section key={a}><h3>{a}</h3><p>{b}</p></section>)}
    <h2>How I build</h2>
    <p>I run each product as a full project: idea, requirements, architecture, design, build, test, release. The decisions at every stage are mine. AI is the tool I build with.</p>
    <h2>Where I have worked</h2>
    <ul className="rows" role="list">{work.map((w) => <li key={w.id}><a href={w.path}><b>{w.name}</b>{' '}<span>{w.dates}</span>{' '}<em>{w.role}</em></a></li>)}</ul>
    <h2>Education</h2>
    <p>B.Tech in Computer Science and Engineering, Inderprastha Engineering College, Delhi NCR, 2014 to 2018.</p>
    <Schema nodes={[person, website, { '@type': 'ProfilePage', '@id': `${SITE}/about#page`, url: `${SITE}/about`, name: 'About Animesh Basak', mainEntity: personRef, dateModified: '2026-12-30T00:00:00+05:30' }, crumbs(['Home', '/'], ['About', '/about'])]} />
  </>
}
