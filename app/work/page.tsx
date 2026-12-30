import type { Metadata } from 'next'
import { Schema } from '../../components/site/bits'
import { crumbs } from '../../lib/site/config'
import { work } from '../../lib/site/content'
export const metadata: Metadata = {
  title: 'Work: Airtel, MakeMyTrip, Paytm, Sparklin and Infosys',
  description: 'Eight years in engineering in India: the Airtel Thanks app, MakeMyTrip hotels, Paytm merchants, ICICI Bank and ANZ Bank. What I built at each.',
  alternates: { canonical: '/work' },
}
export default function Page() {
  return <>
    <h1>Eight years, five companies</h1>
    <p className="lead">I started in banking software in 2018. Today I lead a squad on the Airtel Thanks app, used by 150M+ people a month.</p>
    <ul className="rows" role="list">{work.map((w) => <li key={w.id}><a href={w.path}><b>{w.name}</b>{' '}<span>{w.dates}</span>{' '}<em>{w.role}. {w.line}</em></a></li>)}</ul>
    <div className="btns"><a className="btn" href="/resume.pdf">Open résumé</a><a className="btn o" href="/apps">Apps I build after work</a></div>
    <Schema nodes={[crumbs(['Home', '/'], ['Work', '/work'])]} />
  </>
}
