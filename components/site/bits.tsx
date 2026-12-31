import { graph } from '../../lib/site/config'
export const Schema = ({ nodes }: { nodes: object[] }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: graph(...nodes) }} />
export const Tags = ({ items, label }: { items: string[]; label: string }) => <ul className="tags" role="list" aria-label={label}>{items.map((t) => <li key={t}>{t}</li>)}</ul>
export const List = ({ items }: { items: string[] }) => <ul>{items.map((t) => <li key={t}>{t}</li>)}</ul>
export const Around = ({ prev, next }: { prev: { path: string; name: string }; next: { path: string; name: string } }) => (
  <nav className="pn" aria-label="More"><a href={prev.path} aria-label={`Previous: ${prev.name}`}>← {prev.name}</a><a href={next.path} aria-label={`Next: ${next.name}`}>{next.name} →</a></nav>
)
export const day = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
