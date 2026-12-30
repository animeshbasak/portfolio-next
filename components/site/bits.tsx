import type { Case } from '../../lib/site/content'
import { graph } from '../../lib/site/config'
export const Schema = ({ nodes }: { nodes: object[] }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph(...nodes) }} />
export const Tags = ({ items, label }: { items: string[]; label: string }) => <ul className="tags" role="list" aria-label={label}>{items.map((t) => <li key={t}>{t}</li>)}</ul>
export const List = ({ items }: { items: string[] }) => <ul>{items.map((t) => <li key={t}>{t}</li>)}</ul>
export const CaseStudy = ({ c }: { c: Case }) => (
  <section>
    <h3>{c.name}</h3>
    <p className="meta">{c.status}</p>
    <p>{c.why}</p>
    {c.flow ? <ol className="flow" role="list" aria-label={c.flow.name}>{c.flow.steps.map((s) => <li key={s}>{s}</li>)}<li className="ends">{c.flow.ends.map((e, i, all) => <span key={e}>{i ? null : <i className="vh">Then one of these: </i>}{e}{i < all.length - 1 ? <i className="vh">, or </i> : null}</span>)}</li></ol> : null}
    {c.did ? <List items={c.did} /> : null}
    <p>{c.now}</p>
  </section>
)
export const Around = ({ prev, next }: { prev: { path: string; name: string }; next: { path: string; name: string } }) => (
  <nav className="pn" aria-label="More"><a href={prev.path} aria-label={`Previous: ${prev.name}`}>← {prev.name}</a><a href={next.path} aria-label={`Next: ${next.name}`}>{next.name} →</a></nav>
)
export const day = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
