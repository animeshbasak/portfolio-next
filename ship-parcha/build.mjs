// Takes the site as it is live, checks that no picture or script differs from the last build, and puts the new word pages in.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'
const LIVE = 'https://parchapedia.animeshbasak.com/', sha = b => createHash('sha256').update(b).digest('hex'), dir = 'f-b2ddbf52c0'
const get = async n => { for (let t = 0; ; t++) { const r = await fetch(LIVE + n).catch(() => null); if (r?.ok) return Buffer.from(await r.arrayBuffer()); if (t > 3) throw Error(n + ' ' + r?.status); await new Promise(f => setTimeout(f, 800)) } }
const put = (n, b) => { fs.mkdirSync(path.dirname('out/' + n), { recursive: true }); fs.writeFileSync('out/' + n, b) }
const few = ['404.html', 'favicon.ico', 'logo.png', 'robots.txt', 'share.jpg', 'walk-c7997a33a3.js'], b = await Promise.all(few.map(get))
const sum = sha(few.map((n, i) => `${n} ${sha(b[i])}\n`).join('')); if (sum !== '2273927736bc73ad0199efffe3606dffac95831cd78a92c94d86c744ccb0dd0b') throw Error('the live site is not the last build: ' + sum)
const pics = ['tall', 'wide'].flatMap(k => Array.from({ length: 288 }, (_, i) => `${dir}/${k}-${String(i * 2 + 1).padStart(4, '0')}.webp`)), got = []
for (let i = 0; i < pics.length; i += 24) got.push(...await Promise.all(pics.slice(i, i + 24).map(get)))
if (sha(Buffer.concat(got)).slice(0, 10) !== dir.slice(2)) throw Error('a picture differs')
pics.forEach((n, i) => put(n, got[i])); few.forEach((n, i) => put(n, b[i]))
for (const n of ['index.html', 'about/index.html', 'hi/index.html', 'privacy/index.html', 'hi/privacy/index.html', 'sitemap.xml', 'llms.txt']) put(n, fs.readFileSync(n))
console.log('ready', pics.length + few.length + 7)
