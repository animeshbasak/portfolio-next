import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'
import { work } from '../public/film/1/data.js'

const read = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8')
const career = JSON.parse(read('lib/portfolio/data.ts').match(/export const career = (\[[\s\S]*?\n\]) as const/)[1])
const same = (s) => s.toLowerCase().replace(/[’']/g, "'").replace(/[—,]\s*/g, ' ').replace(/\s+/g, ' ').trim()

test('every job uses the approved public wording', () => {
  assert.equal(work.length, career.length)
  work.forEach((w, i) => {
    assert.equal(same(w.text), same(career[i].narrative)); assert.equal(w.role, career[i].role)
    assert.equal(same(w.line).replace(' and', ''), same(career[i].theme).replace(' and', '')); assert.deepEqual(w.tags, career[i].focus)
    w.did.forEach((d, n) => assert.ok(same(career[i].responsibilities[n]).startsWith(same(d).replace(/ and schema-driven interfaces\.$/, '').replace(/\.$/, '')), d))
  })
})
test('no résumé figures, team size or employer project details on the pages', () => {
  const pages = ['app/about/page.tsx', 'app/work/page.tsx', 'app/work/[slug]/page.tsx', 'app/contact/page.tsx', 'lib/site/home.ts', 'lib/site/film.html', 'lib/site/config.ts', 'lib/site/content.ts', 'public/film/1/film.js'].map(read).join('\n') + JSON.stringify(work)
  assert.doesNotMatch(pages, /150M|\bsquad\b|[35]M\+|KYC|address change|1,000\+|Sentry errors|Soundbox|SPOC|10–15%|8–9|\b90%\b(?!.*Baaki)|ICICI|ANZ|Nirvana|FINACLE/)
})
