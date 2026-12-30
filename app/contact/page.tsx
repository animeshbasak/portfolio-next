import type { Metadata } from 'next'
import ContactForm from '../../components/site/ContactForm'
import { Schema } from '../../components/site/bits'
import { EMAIL, PROFILES, WHATSAPP, crumbs } from '../../lib/site/config'
export const metadata: Metadata = {
  title: 'Contact me about a frontend role or project', description: 'Write to Animesh Basak about Lead, Staff and Senior Frontend roles in Delhi NCR, or a part-time remote frontend project. Email, WhatsApp or LinkedIn.',
  alternates: { canonical: '/contact' },
}
export default function Page() {
  return <>
    <h1>Your turn. Say hey.</h1>
    <p className="lead">Open to Lead, Staff and Senior Frontend roles in Delhi NCR. Also available part-time for remote freelance projects, in India and abroad.</p>
    <div className="btns"><a className="btn" href={WHATSAPP}>WhatsApp me</a><a className="btn o" href={`mailto:${EMAIL}`}>{EMAIL}</a></div>
    <h2>Or write here</h2>
    <ContactForm />
    <h2>Elsewhere</h2>
    <ul>{Object.entries(PROFILES).map(([n, u]) => <li key={n}><a href={u}>{n}</a></li>)}<li><a href="/resume.pdf">Résumé, PDF</a></li></ul>
    <Schema nodes={[crumbs(['Home', '/'], ['Contact', '/contact'])]} />
  </>
}
