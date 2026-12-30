import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { FILM } from './config'

/**
 * The film script as the browser gets it: data.js and film.js in one file, minified while the site is built.
 * public/film/1/film.js stays the file to edit. The hash in the address changes with the code, so the long cache never serves an old script.
 */
let built: Promise<{ code: string; url: string }> | null = null
export const filmScript = () => (process.env.NODE_ENV === 'production' ? (built ??= build()) : build())

async function build() {
  const read = (f: string) => fs.readFileSync(path.join(process.cwd(), 'public', FILM, f), 'utf8')
  const film = read('film.js'), line = /^import \{[^}]+\} from '\.\/data\.js'$/m
  if (!line.test(film)) throw new Error('film.js no longer imports data.js in the way film-script.ts expects')
  let code = read('data.js').replace(/^export const /gm, 'const ') + '\n' + film.replace(line, '')
  if (process.env.NODE_ENV === 'production') {
    // Next ships terser; without it the script is served as written
    try {
      const at = 'next/dist/compiled/terser/bundle.min.js', terser = (await import(/* webpackIgnore: true */ at)).default
      code = (await terser.minify(code, { module: true, ecma: 2020, compress: { passes: 2 } })).code || code
    } catch (e) { console.warn('film script not minified:', e) }
  }
  return { code, url: `${FILM}/app.js?v=${createHash('sha256').update(code).digest('hex').slice(0, 10)}` }
}
