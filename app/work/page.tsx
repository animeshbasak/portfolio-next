import type { Metadata } from 'next'
import { Schema } from '../../components/site/bits'
import { crumbs } from '../../lib/site/config'
import { work } from '../../lib/site/content'
export const metadata: Metadata = {
  title: 'Work: Airtel, MakeMyTrip, Paytm, Sparklin and Infosys',
  description: 'Eight years in engineering in India, from banking and merchant tools to travel and telecom: Airtel Digital, MakeMyTrip, Paytm, Sparklin and Infosys.',
  alternates: { canonical: '/work' },
}
export default function Page() {
  return <>
    <h1>Eight years, five companies</h1>
    <p className="lead">From banking and merchant tools to travel and telecom, my focus has stayed the same: clear, dependable interfaces.</p>
    <ul className="rows" role="list">{work.map((w) => <li key={w.id}><a href={w.path}><b>{w.name}</b>{' '}<span>{w.dates}</span>{' '}<em>{w.role}. {w.line}</em></a></li>)}</ul>
    <div className="btns"><a className="btn" href="/resume.pdf">Open résumé</a><a className="btn o" href="/apps">Apps I build after work</a></div>
    <Schema nodes={[crumbs(['Home', '/'], ['Work', '/work'])]} />
  </>
}
