// The film is a set of frame sequences drawn on one canvas. Scroll picks the frame, so it plays forwards and backwards.
import { work, products, skills, writing } from './data.js'
const B = '/film/1/'
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)]
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t
const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x) }, at = (a, b, x) => clamp((x - a) / (b - a))
const fixed = new URLSearchParams(location.search).has('test'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const cv = $('#c'), g = cv.getContext('2d', { alpha: false }), LEN = 40.2
let W = 1, H = 1, D = 1, tall = false
// the page is only touched when a value really changed, so a still picture costs no style or layout work
const css = (e, k, v) => { const s = e._css ||= {}; if (s[k] !== v) { s[k] = v; k[0] === '-' ? e.style.setProperty(k, v) : e.style[k] = v } }, put = (e, v) => { if (e._put !== v) e.textContent = e._put = v }
// ---------- colour: every clip gets the same grade, so the whole film is one tone ----------
const look = { bg: '#08090a', tint: '#7d8286' }
function grade(x) { const back = ss(31.2, 31.9, x) * (1 - ss(34.3, 34.8, x)) * .5; g.globalCompositeOperation = 'color'; g.globalAlpha = 1 - back; g.fillStyle = look.tint; g.fillRect(0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' }

// ---------- frames: compressed files stay in memory, only the ones near the current moment are decoded ----------
const SEQ = { open: 90, spin: 80, smoke: 96, glass: 120, lift: 84, dust: 84, sit: 64, hall: 84, walk: 150, wallin: 80, wall: 80, swipe: 60, tvout: 80, game: 72, turn: 84, throw: 112, hover: 73 }
// Browsers with a video decoder get every frame of the real clips; the others get the thinned pictures above.
const FULL_RATE = { open: 240, spin: 240, smoke: 240, glass: 120, lift: 240, dust: 238, sit: 191, hall: 240, walk: 240, wallin: 199, wall: 240, swipe: 60, tvout: 240, game: 240, turn: 238, throw: 240 }
const clips = new Map(), GOP = 12; let video = false, decoder = null, conf = '', job = null
const blobs = new Map(), bmp = new Map(), busy = new Set(); let onLoad = () => {}
const key = (n, i) => `${n}/${i}`, tag = (d, i) => String.fromCharCode(d[i], d[i + 1], d[i + 2], d[i + 3])
// a download that brings nothing for 8 seconds is given up, so the pictures (or the next try) can take over
async function load(url) { const stop = new AbortController(); let timer = 0; const still = () => { clearTimeout(timer); timer = setTimeout(() => stop.abort(), 8000) }; still()
  try { const r = await fetch(url, { signal: stop.signal }); if (!r.ok) throw Error(url); const rd = r.body.getReader()
    return { cancel: () => { clearTimeout(timer); rd.cancel().catch(() => {}) }, async read() { still(); try { const v = await rd.read(); clearTimeout(timer); return v } catch (e) { clearTimeout(timer); throw stop.signal.aborted ? Error('stalled') : e } } } }
  catch (e) { clearTimeout(timer); throw stop.signal.aborted ? Error('stalled') : e } }
async function pull(n) { // each scene is one animated WebP; take its frames apart as the bytes arrive
  const rd = await load(`${B}f/${n}.webp`); let d = new Uint8Array(4 << 20), len = 0, p = 12, i = 0
  for (;;) { const { done, value } = await rd.read(); if (done) break; if (len + value.length > d.length) { const e = new Uint8Array((len + value.length) * 2); e.set(d.subarray(0, len)); d = e } d.set(value, len); len += value.length
    while (p + 8 <= len) { const s = new DataView(d.buffer).getUint32(p + 4, true); if (p + 8 + s > len) break; if (tag(d, p) === 'ANMF') { const f = d.slice(p + 24, p + 8 + s), see = tag(f, 0) === 'ALPH', h = new Uint8Array(see ? 30 : 12); h.set([82, 73, 70, 70, 0, 0, 0, 0, 87, 69, 66, 80]); if (see) h.set([86, 80, 56, 88, 10, 0, 0, 0, 16, 0, 0, 0, 255, 4, 0, 207, 2, 0], 12); new DataView(h.buffer).setUint32(4, f.length + h.length - 8, true); blobs.set(key(n, i++), new Blob([h, f], { type: 'image/webp' })); onLoad() } p += 8 + s + (s & 1) } } }
const retry = async f => { for (let i = 0; i < 4; i++) try { return await f() } catch { await new Promise(r => setTimeout(r, 700 * (i + 1))) } }
// ---------- real video: the mp4 is read straight from the network, and the 12 frames around the current moment are decoded ----------
const u32 = (d, p) => (d[p] << 24 | d[p + 1] << 16 | d[p + 2] << 8 | d[p + 3]) >>> 0
function moov(d, p, end, out) { while (p + 8 <= end) { const s = u32(d, p), t = tag(d, p + 4), q = p + 8
    if (/moov|trak|mdia|minf|stbl/.test(t)) moov(d, q, p + s, out)
    else if (t === 'stsd') { const e = q + 8, c = tag(d, e + 4); let r = e + 86; while (r + 8 < e + u32(d, e)) { const n = u32(d, r), k = tag(d, r + 4); if (k === 'avcC') { out.desc = d.slice(r + 8, r + n); out.codec = 'avc1.' + [...out.desc.subarray(1, 4)].map(v => v.toString(16).padStart(2, '0')).join('') } else if (k === 'vpcC') out.codec = `vp09.${[d[r + 12], d[r + 13], d[r + 14] >> 4].map(v => String(v).padStart(2, '0')).join('.')}`; r += n } }
    else if (t === 'stsz') out.sizes = Array.from({ length: u32(d, q + 8) }, (_, i) => u32(d, q + 12 + i * 4))
    else if (t === 'stco') out.start = u32(d, q + 8)
    p += s } }
async function stream(n) { const rd = await load(`${B}v/${n}.mp4`), c = { chunks: [], count: FULL_RATE[n] }; let d = new Uint8Array(3 << 20), len = 0, pos = 0
  for (;;) { const { done, value } = await rd.read(); if (done) break; if (len + value.length > d.length) { const e = new Uint8Array((len + value.length) * 2); e.set(d.subarray(0, len)); d = e } d.set(value, len); len += value.length
    if (!c.sizes) { let p = 0; while (p + 8 <= len) { const s = u32(d, p); if (tag(d, p + 4) === 'moov') { if (p + s <= len) moov(d, p + 8, p + s, c); break } p += s } if (!c.sizes) continue; c.count = c.sizes.length; pos = c.start; if (!proved) { if (!await playable(c)) { video = false; rd.cancel(); throw Error('codec') } if (!proved) { proved = true; Object.assign(SEQ, FULL_RATE) } } clips.set(n, c) }
    while (c.chunks.length < c.count && pos + c.sizes[c.chunks.length] <= len) { const s = c.sizes[c.chunks.length]; c.chunks.push(d.slice(pos, pos + s)); pos += s } onLoad() }
  if (c.chunks.length < c.count) throw Error(n + ' stopped early') }
// the header of the first clip says which codec it is: a browser that cannot play it stops there and gets the pictures
let proved = false, strikes = 0
const playable = c => VideoDecoder.isConfigSupported({ codec: c.codec, codedWidth: 1280, codedHeight: 720, ...(c.desc ? { description: c.desc } : {}) }).then(r => r.supported, () => false)
// a decoder that says yes and then keeps failing would leave the film stuck, so after a few failures in a row the pictures take over
function broken() { conf = ''; job = null; try { decoder.close() } catch {} decoder = null; if (++strikes < 4 || !video) return
  video = false; window.mode = 'pictures'; clips.clear(); for (const b of bmp.values()) b.close(); bmp.clear(); Object.assign(SEQ, PICS); for (const n in FULL_RATE) { done.delete(n); left.add(n) } lanes() }
function readGop(n, a) { const c = clips.get(n), b = Math.min(a + GOP, c.count), id = c.codec + (c.desc || ''); job = { n, a, b, left: 0, t: performance.now() }
  if (!decoder || decoder.state === 'closed') { conf = ''; decoder = new VideoDecoder({ error: broken, output: f => { const j = job, i = f.timestamp; if (!j) return f.close(); j.left++; createImageBitmap(f).then(b => { const k = key(j.n, i); bmp.has(k) || !video ? b.close() : bmp.set(k, b) }).catch(() => {}).finally(() => { f.close(); if (!--j.left && j.flushed) end(j) }) } }) }
  if (conf !== id) { decoder.configure({ codec: c.codec, codedWidth: 1280, codedHeight: 720, optimizeForLatency: true, ...(c.desc ? { description: c.desc } : {}) }); conf = id }
  for (let i = a; i < b; i++) decoder.decode(new EncodedVideoChunk({ type: i === a ? 'key' : 'delta', timestamp: i, data: c.chunks[i] }))
  const j = job; decoder.flush().then(() => { strikes = 0; j.flushed = 1; if (!j.left) end(j) }).catch(() => { if (job === j) job = null }) }
const end = j => { if (job === j) job = null; decode() }
const HAND = Math.min(innerWidth, innerHeight) < 620, line = new Map(); { let o = 0; for (const n in SEQ) { line.set(n, o); o += 400 } }
let want = [], here = 0; const place = k => { const [n, i] = k.split('/'); return line.get(n) + +i }
function decode() {
  if (job && performance.now() - job.t > 5000) broken()
  if (!job) for (const k of want) { if (bmp.has(k)) continue; const [n, i] = k.split('/'), c = clips.get(n); if (!c || !(i in c.chunks)) continue; const a = i - i % GOP; if (c.chunks.length < Math.min(a + GOP, c.count)) continue; try { readGop(n, a) } catch { broken() } break }
  while (busy.size < 4) { const k = want.find(k => blobs.has(k) && !bmp.has(k) && !busy.has(k)); if (!k) break; busy.add(k)
    createImageBitmap(blobs.get(k)).then(b => bmp.set(k, b)).catch(() => {}).finally(() => { busy.delete(k); decode() }) }
  const CAP = (HAND ? 40 : 60) + (video ? 8 : 0); if (bmp.size > CAP) { const keep = new Set(want); for (const k of [...bmp.keys()].filter(k => !keep.has(k)).sort((a, b) => Math.abs(place(b) - here) - Math.abs(place(a) - here)).slice(0, bmp.size - CAP)) { bmp.get(k).close(); bmp.delete(k) } } }
const near = (n, i) => { for (let r = 0; r < SEQ[n]; r++) { const b = bmp.get(key(n, i + r)) || bmp.get(key(n, i - r)); if (b) return b } }
// a scene whose clip has not arrived yet shows one still from it, never a black screen
const stills = new Map(), packs = new Map(), done = new Set(), has = (n, i) => clips.has(n) ? i in clips.get(n).chunks : blobs.has(key(n, i))
// always one whole frame: mixing two frames leaves ghosts
let sharp = true // the exact frame is on screen, not a neighbour or a still
function frame(n, k, reach = 9) { const top = SEQ[n] - 1, i = Math.round(clamp(k) * top); if (reach > 6 && !bmp.has(key(n, i))) sharp = false; if (reach > 6) here = line.get(n) + i; for (let r = 0; r <= reach; r++) want.push(key(n, clamp(i + r, 0, top)), key(n, clamp(i - r, 0, top)))
  const a = near(n, i) || (!has(n, i) && stills.get(n)); return a && [a] }

// ---------- time ----------
const HOLD = 29.2, STEP = .9, U0 = HOLD + 2.2, EXTRA = products.length * STEP
const warp0 = u => u < 10.2 ? u : u < 15.6 ? 10.2 + (u - 10.2) * 3.2 / 5.4 : u - 2.2, warp = u => u < U0 ? warp0(u) : u < U0 + EXTRA ? HOLD : warp0(u - EXTRA)
const unwarp = x => (x < 10.2 ? x : x < 13.4 ? 10.2 + (x - 10.2) * 5.4 / 3.2 : x + 2.2) + (x > HOLD ? EXTRA : 0), FULL = 42.4 + EXTRA, turnAt = u => clamp((u - U0) / STEP, 0, products.length)
{ const f = $('#film').style, k = FULL / 42.4; f.height = 3900 * k + 'vh'; f.height = 4100 * k + 'lvh' }

// ---------- drawing ----------
// v: share of the picture's width that a tall phone shows; fx, fy: the point that stays centred
function pic(im, { a = 1, z = 1, v = .5, fx = .5, fy = .5, ox = 0, oy = 0, soft = 1, free = 0 } = {}) { if (!im || a <= .004) return null
  let w = tall ? W / v : W / H > 1.9 ? H * 16 / 9 * 1.02 : Math.max(W, H * 16 / 9), h = w * 9 / 16; const cx = W / 2 + ox, cy = (tall ? H * (h < H ? .4 : .5) : H / 2 + (W / H > 1.9 ? H * .055 : 0)) + oy; w *= z; h *= z
  const f = clamp((z - 1) * 2); let x = cx - w * lerp(.5, fx, f), y = cy - h * lerp(.5, fy, f); if (soft && !free) { if (w >= W * 1.04 && z >= 1.2) x = clamp(x, W - w, 0); if (h > H) y = clamp(y, H - h, 0) }
  g.globalAlpha = a; g.drawImage(im[0], x, y, w, h)
  g.globalAlpha = a; if (soft) { const e = h * .2, d = w * .24; if (y > -2 && h < H * 1.02 || y > 1) melt(0, y, 0, e); if (y + h < H + 2 && h < H * 1.02 || y + h < H - 1) melt(0, y + h, 0, -e); if (x > 1) melt(x, 0, d, 0); if (x + w < W - 1) melt(x + w, 0, -d, 0) }
  g.globalAlpha = 1; return { x, y, w, h } }
function melt(x, y, dx, dy) { const q = g.createLinearGradient(x, y, x + dx, y + dy); q.addColorStop(0, look.bg); q.addColorStop(.35, look.bg + 'b0'); q.addColorStop(1, look.bg + '00'); g.fillStyle = q; dx ? g.fillRect(Math.min(x, x + dx) - 2, 0, Math.abs(dx) + 4, H) : g.fillRect(0, Math.min(y, y + dy) - 2, W, Math.abs(dy) + 4) }
const spot = (r, x, y) => [r.x + x * r.w, r.y + y * r.h]
function glow(x, y, r, a, c = '255,255,255') { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(.18, `rgba(${c},${a * .42})`); q.addColorStop(1, `rgba(${c},0)`); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over' }
function iris(x, y, r, fn) { g.save(); g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.clip(); fn(); g.restore() }
const motes = Array.from({ length: 70 }, () => [Math.random(), Math.random(), .3 + Math.random(), Math.random() * 6])
function dust(t, x, a) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgb(226,230,236)'; for (const [u, v, s, f] of motes) { const px = ((u + t * .006 * s + Math.sin(t * .2 + f) * .01) % 1) * W, py = ((v - t * .009 * s - x * .05 * s) % 1 + 1) % 1 * H; g.globalAlpha = a * s * .34 * (.6 + .4 * Math.sin(t + f)); g.beginPath(); g.arc(px, py, s * 1.15 * D, 0, 7); g.fill() } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' }

const LED = [.591, .349]
// ---------- the whole film: one unbroken take. Every scene ends on the frame the next one starts with ----------
const REEL = { open: [[0, 0], [2.9, 1]], spin: [[3.85, 0], [6, 1]], smoke: [[6, 0], [7.3, 1]], glass: [[7.3, 0], [7.75, .2], [8.55, .617], [9.3, .697], [10.2, 1]], lift: [[13.3, 0], [13.65, .004], [15.9, 1]], dust: [[15.9, 0], [17.2, 1]], sit: [[17.2, 0], [20.4, 1]], hall: [[20.4, 0], [21.8, 1]], walk: [[21.8, 0], [22.6, .3], [24.6, .7], [25.4, 1]], wallin: [[25.4, 0], [26.8, 1]], wall: [[26.8, 0], [28.2, 96 / 239]], swipe: [[28.2, 0], [30.4, 1]], tvout: [[30.4, 0], [31.8, 1]], game: [[31.8, 0], [34.4, 1]], turn: [[34.4, 0], [35.8, 1]], throw: [[35.8, 0], [37.6, .367], [39, .85], [40.2, 1]] }
// camera: x, zoom, shift right, share of the picture a phone shows, shift down
const RIG = [[0, 1, .12, .34, .055], [.6, 1, .12, .36, .05], [1.5, 1, 0, .53, 0], [3.9, 1, 0, .46, 0], [4.5, 1.1, .15, .46, 0], [5.5, 1.08, .14, .46, 0], [6.4, 1, .03, .5, 0], [7.3, 1, .08, .62, 0], [8.3, .94, .14, .84, 0], [9.4, .94, .14, .84, 0], [10, 1, 0, .5, 0], [13.7, 1, 0, .56, 0], [14.2, 1, .12, .56, 0], [14.8, 1, .12, .56, 0], [15.9, 1, .04, .56, 0], [17.1, 1.04, .05, .5, 0], [18, 1.22, .17, .5, 0], [20, 1.22, .17, .5, 0], [20.9, 1, 0, .5, 0], [21.8, 1.02, .02, .45, 0], [22.7, 1.2, .17, .45, 0], [25, 1.24, .17, .45, 0], [26, 1, 0, .45, 0], [26.9, 1.04, .04, .45, 0], [27.6, 1.38, .19, .45, 0], [28.2, 1.38, .19, .45, 0], [28.64, 1, 0, .56, 0], [30.3, 1, 0, .56, 0], [30.9, 1, 0, .56, 0], [31.7, 1, .03, .6, 0], [32.5, 1, .11, .6, 0], [33.9, 1, .11, .6, 0], [34.7, 1, 0, .52, 0], [35.8, 1, 0, .46, 0], [37.6, 1, 0, .5, 0], [39.1, 1.08, .17, .46, -.04], [40.2, 1.08, .17, .46, -.04]]
// smooth curve through points that never overshoots, so speed changes are gentle
function curve(P, x, c = 1) { const n = P.length - 1; if (x <= P[0][0]) return P[0][c]; if (x >= P[n][0]) return P[n][c]; let i = 0; while (x > P[i + 1][0]) i++
  const D = j => (P[j + 1][c] - P[j][c]) / (P[j + 1][0] - P[j][0]), M = j => { if (j === 0) return D(0); if (j === n) return D(n - 1); const a = D(j - 1), b = D(j); return a * b <= 0 ? 0 : 2 * a * b / (a + b) }
  const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * P[i][c] + (t3 - 2 * t2 + t) * h * M(i) + (3 * t2 - 2 * t3) * P[i + 1][c] + (t3 - t2) * h * M(i + 1) }
const names = Object.keys(REEL); let px = 0, aim = 0, said = 1, moved = -1e4, lapse = 1 / 60
if (!calm) addEventListener('pointermove', e => { aim = e.clientX / innerWidth * 2 - 1; moved = performance.now() }, { passive: true })
// Nothing moves but the dust when the visitor stops: the finished picture is then kept once and only the dust is drawn over it.
const keep = document.createElement('canvas'), kg = keep.getContext('2d', { alpha: false }); let was = {}, kept = false
function scene(x, t) { want = []; sharp = true; let n = '', f = null
  names.forEach((m, j) => { const P = REEL[m], a = P[0][0], b = REEL[names[j + 1]]?.[0][0] ?? LEN + 1
    if (x < a || x >= b) { if (x > a - .9 && x < a) frame(m, 0, 6); return }
    n = m; f = frame(m, m === 'swipe' ? sweep(x) : curve(P, x)) })
  const wall = n === 'swipe' ? plate || stills.get('tvout') : null; if (n === 'swipe' && !wall) f = null
  let ink = 0; if (x > 9.9 && x < 13.3) ink = ss(10.1, 10.38, x)
  if (x > 15.9 && x < 17.2) ink = .52 * ss(16.05, 16.35, x) * (1 - ss(16.6, 17.05, x)) // the dust must not flash white
  if (!f && ink < 1) return false // nothing to show yet: the last picture stays, never a black screen
  const im = f && f[0], air = x > 36.8, same = !air && was.x === x && was.im === im && was.wall === wall && was.said === said && was.W === W && was.H === H
  if (same && kept) { if (calm) return true; g.drawImage(keep, 0, 0) } else { paint(x, t, n, f, wall, ink); was = { x, im, wall, said, W, H }; kept = same; if (same) { if (keep.width !== W || keep.height !== H) { keep.width = W; keep.height = H } kg.drawImage(cv, 0, 0) } }
  dust(calm ? 0 : t, x, 1); return true }
function paint(x, t, n, f, wall, ink) { manRect = null; const o = { z: curve(RIG, x, 1), ox: curve(RIG, x, 2) * (tall ? 0 : W), v: curve(RIG, x, 3), oy: tall ? (curve(RIG, x, 4) + .075 * (1 - said)) * H : ss(37.8, 39.1, x) * H * .06 }; if (tall) o.z = 1
  let r = null; const wipe = () => { g.fillStyle = look.bg; g.fillRect(0, 0, W, H) }; wipe()
  if (f && n === 'swipe') { const s = stand(x); r = pic([wall], { ...o, ...s, oy: o.oy * (1 - s.k) + s.oy }); if (r) { dimWall(s.k); manRect = { ...r, im: f[0] }; outline(f[0]); him(g, r) } }
  else if (f) { const kick = n === 'lift' ? Math.exp(-(((curve(REEL[n], x) - .585) / .035) ** 2)) * W * .006 : 0
    r = pic(f, { ...o, ox: o.ox + kick * Math.sin(x * 260), oy: o.oy + kick * Math.cos(x * 310), fx: .52, fy: .52 }) }
  if (ink) { g.globalAlpha = ink; wipe(); g.globalAlpha = 1 }
  if (r && x > 3 && x < 3.95) { const h = x - 3, on = (h > .12 && h < .24) || (h > .34 && h < .46) || h > .58 ? 1 - ss(.82, .95, h) : 0; if (on) { const [a, b] = spot(r, ...LED); glow(a, b, r.w * .035, on); glow(a, b, r.w * .12, .3 * on, '235,240,246'); g.save(); g.translate(a, b); g.scale(1, .035); glow(0, 0, r.w * .3, .8 * on, '235,240,246'); g.restore() } }
  if (x > 36.8) floating(x, t, o)
  grade(x) }
// ---------- the thrown glasses: they reach the lens, slow down, turn once and hang in the air ----------
function floating(x, t, o) { const s = calm ? 0 : t, k = at(37.58, 39.2, x), free = ss(39, 39.35, x); if (k <= 0) { frame('hover', 0, 8); return }
  px += (aim - px) * (1 - .95 ** (lapse * 60)); const turn = 52.2 + free * (Math.sin(s * .55) * 7 + (tall ? 0 : px * 11) + (tall ? 3 : 2)), f = free > 0 ? turn / 72 : k * 39 / 72, im = frame('hover', f, 10); if (!im) return
  const bob = free * H * .011, r = pic(im, { ...o, a: ss(0, .05, k), ox: o.ox + (tall ? 0 : W * (W / H < 1.5 ? -.03 : .05) * ss(.3, 1, k)), oy: o.oy + Math.sin(s * .9) * bob - (tall ? 0 : H * .06 * ss(.4, 1, k)), soft: 0 })
  if (!r || free <= 0) return; const yaw = -.52 + .84 * (turn - 40) / 32, on = free * (.72 + .28 * Math.sin(s * 2.1)), c = Math.cos(yaw), q = Math.sin(yaw), y1 = 2.0, z1 = -.16, d = 36 - (z1 * c + 6 * q), T = Math.tan(35 * Math.PI / 360) * 2 * d
  const [a, b] = spot(r, .5 + (-6 * c + z1 * q) / (T * 16 / 9), .5 - y1 / T); glow(a, b, r.w * .03, on); glow(a, b, r.w * .13, .34 * on, '235,240,246'); g.save(); g.translate(a, b); g.scale(1, .035); glow(0, 0, r.w * .2, .7 * on, '235,240,246'); g.restore() }

// ---------- the app carousel: he stands in front of the screen, his hand pushes the cards ----------
// one push, always the left hand: lift, out to the left, in to the right, down. P: share of the step, frame of the clip
const PUSH = [[0, 0], [.26, 17], [.36, 23], [.66, 45], [.74, 49], [1, 59]].map(([a, b]) => [a, b / 59]), half = t => t * t * (3 - 2 * t)
const FLY = [28.74, HOLD - .04]; let car = 0 // 0 = first product, 1.5 = halfway between the second and the third
const place2 = (c = car) => Math.min(products.length - 1, Math.floor(c) + half(at(.37, .67, c % 1))) // the cards move only while the hand crosses
const sweep = x => x !== HOLD || car >= products.length - 1 ? 0 : curve(PUSH, car % 1)
const title = $('#build'), count = $('#count'), tellBox = $('#tell'), deck = $('#deck'), me = $('#me'), mg = me.getContext('2d')
const cards = [...deck.children]
// where he stands: k goes from the film's own framing (0) to below the cards (1)
const stand = x => { const k = half(at(FLY[0], FLY[1], x)) * (1 - half(at(29.24, 29.62, x))); return { k, free: k > .001 ? 1 : 0, oy: k * H * (tall ? .21 : innerHeight < 480 ? .27 : .26), ...(tall && k ? { v: lerp(.56, .6, k) } : {}) } }
let plate = null, plating = false; const getPlate = () => { if (plating) return; plating = true; const i = new Image(); i.src = B + 's/wallplate.webp'; i.decode().then(() => { plate = i }).catch(() => { plating = false }) } // the same wall, without his left arm
function dimWall(k) { if (k <= 0) return; g.globalAlpha = .5 * k; g.fillStyle = look.bg; g.fillRect(0, 0, W, H); g.globalAlpha = 1 } // the code steps back a little so the cards lead
let playing = null, settle = 0
function quiet() { playing?.remove(); playing = null; settle = 0 }
// a screen reader hears the app in the middle once the carousel has rested on it, not on every step of the scroll
let telling = 0
function tell(i) { const s = i < 0 ? '' : `${i + 1} of ${products.length}. Tap a card to open it.`; if (count.textContent === s) return; count.textContent = s; clearTimeout(telling); tellBox.textContent = ''
  if (i >= 0) telling = setTimeout(() => { if (!deck.contains(document.activeElement)) tellBox.textContent = `${products[i].name}, ${i + 1} of ${products.length}` }, 900) }
function carousel(x, t) { const seen = ss(27.15, 27.5, x) * (1 - ss(29.3, 29.6, x)); if (x > 18 && cards[0].querySelector('[data-src]')) cards.forEach(c => { const i = c.querySelector('img'); i.src = i.dataset.src; delete i.dataset.src })
  css(deck, 'visibility', seen > .01 ? 'visible' : 'hidden'); css(deck, 'opacity', seen); if (seen <= .01) { if (playing) quiet(); css(me, 'visibility', 'hidden'); show(count, 0); tell(-1); if (me.width > 1 && (x < 26 || x > 31)) me.width = me.height = 1; return }
  const w = vw, h = innerHeight, low = h < 480, fly = calm ? +(x >= HOLD - .1) : half(at(FLY[0], FLY[1], x)) * (1 - half(at(29.24, 29.62, x))), at1 = calm ? Math.round(place2()) : place2()
  // thumbnail wall: three in a row, beside him on a computer, below him on a phone
  const rows = Math.ceil(products.length / 3), gx = tall ? 18 : clamp(w * .05, 18, 84), gap = tall ? 10 : low ? 12 : 16, cap = low ? 20 : 46, head = headH ||= title.offsetHeight, top0 = low ? 46 : 78, fit = ((h - (tall ? 0 : top0 + head + 14) - 14) / rows - cap - 6) * 16 / 9
  const cw = Math.min((tall ? w - 36 - gap * 2 : Math.min(720, w * .49) - gap * 2) / 3, tall ? 1e4 : fit), rowH = cw * 9 / 16 + cap + (low ? 2 : tall ? 8 : 12), gy = tall ? h - 14 - rowH * rows : top0 + head + 18; css(title, 'top', (tall ? gy - head - 14 : top0) + 'px')
  // carousel: one card in the middle of the screen, the others wait left and right
  const big = tall ? Math.min(w * .82, h * .46) : Math.min(w * .44, h * .76), cy = tall ? h * .185 : low ? 40 : h * .1, stride = big * (tall ? 1.02 : .98)
  cards.forEach((c, i) => { const o = at1 - i, d = Math.abs(o), near = clamp(1 - d), X = w / 2 + (o - Math.sign(o) * Math.max(0, d - 1) * .12) * stride - big / 2, Y = cy + Math.min(d, 2) ** 2 * big * .02
    const W1 = lerp(cw, big, fly), x1 = lerp(gx + (i % 3) * (cw + gap), X, fly), y1 = lerp(gy + (i / 3 | 0) * rowH, Y, fly) - Math.sin(fly * Math.PI) * h * .03 * (1 + i % 3)
    css(c, 'width', W1 + 'px'); css(c, 'transform', `translate3d(${x1}px,${y1}px,0) perspective(1400px) rotateY(${clamp(-o * 24, -34, 34) * fly}deg) scale(${1 - .14 * Math.min(d, 1) * fly})`); css(c, 'opacity', lerp(1, clamp(1.02 - .38 * d - Math.max(0, d - 1.6) * 2), fly)); css(c, 'zIndex', 20 - Math.round(d * 2)); css(c, '--n', fly * near); css(c, '--f', fly); css(c, 'visibility', fly > .9 && d > 2.6 ? 'hidden' : '') })
  // the card in the middle plays its film once the visitor stops on it
  const mid = Math.round(at1), on = fly > .98 && Math.abs(at1 - mid) < .04 && !calm && !net.saveData && !dlg.open ? mid : -1
  if (playing && playing.dataset.i != on) quiet(); if (on >= 0 && !playing) { settle ||= t; if (t - settle > .55) { const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, src: `${B}media/${products[on].id}.mp4` }); v.dataset.i = on; v.setAttribute('aria-hidden', 'true'); v.addEventListener('playing', () => v.classList.add('on')); cards[on].querySelector('img').after(v); v.play().catch(() => {}); playing = v } } else if (on < 0) settle = 0
  const seenCount = at(.9, 1, fly); show(count, seenCount); tell(seenCount > .02 ? mid : -1); front(x, fly) }
// he is drawn a second time above the cards: the same frame, with the bright screen made see-through
// the clip holds him on its left half and his outline on its right half
const cut = document.createElement('canvas'), src = document.createElement('canvas'), cx1 = src.getContext('2d', { willReadFrequently: true }), cx2 = cut.getContext('2d'), CW = HAND ? 960 : 1280, CH = CW * 9 / 16; src.width = CW; src.height = cut.height = CH; cut.width = CW / 2; let cutOf = null, manRect = null
// two small tables do the sums for each brightness once, then every pixel is one lookup
const TONE = new Uint32Array(256), HOLE = new Uint32Array(256), pair = new Uint8ClampedArray(3); for (let l = 0; l < 256; l++) { pair[0] = l - 3; pair[1] = l + 4; pair[2] = (l - 70) * 1.7; TONE[l] = pair[1] << 16 | l << 8 | pair[0]; HOLE[l] = pair[2] << 24 }
const skin = cx2.createImageData(CW / 2, CH), skin32 = new Uint32Array(skin.data.buffer)
function outline(im) { if (cutOf === im) return; cx1.drawImage(im, 0, 0, CW, CH); const h = CW / 2, d = new Uint32Array(cx1.getImageData(0, 0, CW, CH).data.buffer); for (let y = 0, i = 0; y < CH; y++) for (let p = y * CW, e = p + h; p < e; p++) skin32[i++] = TONE[d[p] >> 8 & 255] | HOLE[d[p + h] >> 8 & 255]; cx2.putImageData(skin, 0, 0); cutOf = im }
const him = (c, r) => c.drawImage(cut, r.x + r.w * 280 / 1280, r.y, r.w / 2, r.h)
function front(x, fly) { const on = manRect && fly > .02; css(me, 'visibility', on ? 'visible' : 'hidden'); if (!on) return; css(me, 'opacity', clamp(fly * 3)); if (me.rect === manRect && me.width === W && me.height === H) return; me.rect = manRect
  if (me.width !== W || me.height !== H) { me.width = W; me.height = H; mg.imageSmoothingQuality = 'high' } mg.clearRect(0, 0, W, H); const r = manRect; him(mg, r)
  const y0 = r.y + r.h * .6, q = mg.createLinearGradient(0, y0, 0, Math.min(H, r.y + r.h * .84)); q.addColorStop(0, '#0000'); q.addColorStop(1, '#000'); mg.globalCompositeOperation = 'destination-out'; mg.fillStyle = q; mg.fillRect(0, y0, W, H - y0); mg.globalCompositeOperation = 'source-over' }

// ---------- words, phone and stream that ride on the film ----------
const caps = $$('.sc').map(e => [e, ...e.dataset.in.split(',').map(Number)]), phone = $('#phone'), camBox = $('#cam'), cg = $('#cam canvas').getContext('2d'), sets = [160, 180, 200, 220]
const app = on => `<div class="in"><div class="top"><span>${on ? '4 of 4 sets' : 'Pull day'}</span><b>Finish</b></div><div class="card"><h3>Barbell deadlift</h3><em>Main: back, glutes, hamstrings</em><div class="pic"></div>${sets.map((k, i) => `<div class="set${on ? ' on' : ''}"><i>${i + 1}</i><i>${k} kg${k === 220 ? '<b>PR</b>' : ''}</i><i>✓</i></div>`).join('')}</div><div class="rest"><b${on ? '' : ' id="rest"'}>${on ? '220 kg' : '1:30'}</b><span${on ? '' : ' id="next"'}>${on ? 'Max PR' : 'Next: 160 kg'}</span></div></div>`
const show = (e, o) => { css(e, 'opacity', o); css(e, 'visibility', o > .02 ? 'visible' : 'hidden') }, shade = $('#shade'), hint = $('#hint'), darker = new Set(caps.filter(([e]) => e === title || e.querySelector('.list,.btn')).map(([e]) => e)); let sets4 = [], clock = null, nextUp = null
function words(x, t) { let dark = 0, any = 0
  for (const [e, a, b, c, d] of caps) { const o = a < 0 ? 1 - ss(c, d, x) : ss(a, b, x) * (1 - ss(c, d, x)); show(e, o); any = Math.max(any, o); css(e, 'transform', calm ? '' : `translateY(${(1 - o) * (x < (b + c) / 2 ? 26 : -26)}px)`); if (!e.classList.contains('mid')) dark = Math.max(dark, o * (a >= 0 && darker.has(e) ? 1 : .62)) }
  said = any; css(shade, 'opacity', dark); show(hint, 1 - ss(.1, .5, x)); if (!clock) return
  const p = ss(17.95, 18.4, x) * (1 - ss(19.6, 19.9, x)), go4 = at(18.35, 19.2, x) * 4.99, n = Math.floor(go4); show(phone, p); if (p) css(phone, 'transform', tall ? `translate(-50%,calc(-50% - 17vh + ${(1 - p) * 60}px))` : `translateY(calc(-50% + ${(1 - p) * 120}px)) rotate(${lerp(9, -2, p)}deg)`)
  sets4.forEach((e, i) => e.classList.toggle('on', i < n)); const s = Math.round(180 * (1 - go4 % 1)); put(clock, n > 3 ? '220 kg' : `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`); put(nextUp, n > 3 ? 'Max PR' : `Next: ${sets[n]} kg`)
  const c = ss(32.5, 32.8, x) * (1 - ss(33.8, 34.05, x)); show(camBox, c); if (c > 0) { const f = frame('spin', .04 + .04 * Math.sin(t * .7), 1); if (f) cg.drawImage(f[0], 256, 0, 768, 480, 0, 0, 320, 200) } }

// ---------- software: past his own app screens, then one screen comes apart into its layers and closes again ----------
const soft = $('#soft'), stack = $('#stack'), fly = $('#fly'), layers = $$('#stack .ui'), [lData, lCode, lComp, lUi] = layers
const PANES = [['web-hero', -.62, -.12, 2100, 1], ['moolu-today', .5, .1, 2700], ['parcha-papers', -.42, .2, 3300], ['fit-body', .62, -.16, 3900], ['web-lift', -.7, -.1, 4600, 1], ['moolu-progress', .44, .16, 5200], ['parcha-meds', -.46, -.12, 5800], ['fit-now', .56, .06, 6400]]
let panes = [], picAt = null
// the phone, the eight app screens and the four layers are built when the visitor starts to scroll: nobody on the first screen needs them
function build() { if (clock) return; phone.innerHTML = app(false); sets4 = $$('#phone .set'); clock = $('#rest'); nextUp = $('#next')
fly.innerHTML = PANES.map(([n, , , , web]) => `<img src="${B}media/ui/${n}.webp" alt="" width="${web ? 1280 : 560}" height="${web ? 800 : /^moolu/.test(n) ? 1244 : 1216}" loading="lazy" decoding="async">`).join(''); panes = [...fly.children]
lUi.innerHTML = app(true); ;[['Data', lData], ['Code', lCode], ['Components', lComp]].forEach(([n, e]) => e.dataset.n = n)
lData.querySelector('pre').textContent = `{\n  "exercise": "deadlift",\n  "unit": "kg",\n  "sets": [\n    { "kg": 160, "done": true },\n    { "kg": 180, "done": true },\n    { "kg": 200, "done": true },\n    { "kg": 220, "done": true }\n  ],\n  "best": 220\n}`
lCode.querySelector('pre').textContent = `function SetRow({ set, tap }) {\n  const best = isBest(set)\n  return (\n    <li className="set">\n      <Kg value={set.kg} />\n      {best && <Badge>PR</Badge>}\n      <Check\n        on={set.done}\n        onTap={() => tap(set)}\n      />\n    </li>\n  )\n}`
lComp.innerHTML = [['Header', 22, 10], ['ExerciseCard', 35, 116], ['Clip', 62, 40], ['SetRow', 106, 9], ['SetRow', 117, 9], ['SetRow', 128, 9], ['SetRow', 139, 9], ['RestTimer', 154, 18]].map(([n, y, k], i) => `<i style="top:${y}cqw;height:${k}cqw${i > 1 && i < 7 ? ';left:10cqw;right:10cqw;padding-block:1.6cqw' : ''}">${n}</i>`).join('') }
function software(at0) { const x = at0 - 1.3, vis = !!clock && x > 8.6 && x < 12.4; css(soft, 'visibility', vis ? 'visible' : 'hidden'); if (!vis) { panes.forEach(e => css(e, 'visibility', 'hidden')); return }
  const w = vw, h = vh, cam = (calm ? 1 : at(8.62, 10.25, x)) ** 1.05 * 6900 - 500, side = tall ? .46 * w : Math.min(.4 * w, .62 * h)
  panes.forEach((e, i) => { const [, px, py, d, web] = PANES[i], z = cam - d, pw = web ? (tall ? w * .95 : Math.min(620, w * .5)) : tall ? w * .42 : Math.min(230, h * .36), o = ss(-2700, -1500, z) * (1 - ss(420, 820, z)) * (1 - ss(10.1, 10.35, x)); css(e, 'width', pw + 'px'); css(e, 'height', 'auto'); css(e, 'opacity', o); css(e, 'visibility', o > .01 ? 'visible' : 'hidden'); if (o > .01) css(e, 'transform', `translate(-50%,-50%) translate3d(${px * side * 1.7}px,${py * h * .8}px,${z}px) rotateY(${px * -22}deg)`) })
  // the stack: arrive, open, hold, close, then move into the picture on the screen
  const pw = tall ? Math.min(w * .37, h * .2) : Math.min(h * .33, w * .2), ph = pw * 2.08, k = calm ? 1 : ss(10.35, 10.75, x) * (1 - ss(11.35, 11.65, x)), arrive = ss(9.75, 10.35, x), zoom = calm ? 0 : ss(11.62, 12.06, x) ** 1.5
  css(stack, '--pw', pw + 'px'); const mid = tall ? w * .5 : w * lerp(.5, .67, ss(10.2, 10.6, x) * (1 - ss(11.35, 11.65, x))), top = tall ? h * .37 : h * .53, gap = pw * (tall ? .8 : 1.02)
  // where the picture sits inside the screen, and where the film draws the same picture
  if (!picAt) { const e = lUi.querySelector('.pic'); picAt = { x: e.offsetLeft + e.offsetWidth / 2, y: e.offsetTop + e.offsetHeight / 2, w: e.offsetWidth } }
  const pic = picAt, fw = tall ? w / .56 : w / h > 1.9 ? h * 16 / 9 * 1.02 : Math.max(w, h * 16 / 9), S = Math.exp(zoom * Math.log(Math.max(1, fw / pic.w))), cy = tall ? h * (fw * 9 / 16 < h ? .4 : .5) : h * (w / h > 1.9 ? .51 : .5)
  const ax = lerp(mid - pw / 2, w / 2 - pic.x, zoom), ay = lerp(top - ph / 2, cy - pic.y, zoom)
  layers.forEach((e, i) => { const n = [-2.25, -.72, .5, 1.5][i], front = i === 3; css(e, 'opacity', front ? arrive * (1 - ss(12.04, 12.16, x)) : arrive * ss(.02, .2, k)); css(e, 'transformOrigin', front ? `${pic.x}px ${pic.y}px` : '50% 50%')
    css(e, 'transform', `translate3d(${ax}px,${ay}px,${lerp(-1500, 0, arrive)}px) rotateX(${5 * k}deg) scale(${1 - (tall ? .02 : .06) * k}) rotateY(${-52 * k}deg) translateZ(${(front ? 1.5 : n) * gap * k}px) ${front && zoom ? `scale(${S})` : ''}`) }) }

// ---------- panels ----------
const homeTitle = document.title, dlg = $('#dlg'), box = $('#d'), head = (n, m) => `<header role="none"><div><h2 id="dt" tabindex="-1">${n}</h2></div><button id="x" aria-label="Close" autofocus>×</button></header>${m ? `<p class="meta">${m}</p>` : ''}`
const li = a => `<ul>${a.map(s => `<li>${s}</li>`).join('')}</ul>`, tags = a => `<div class="tags">${a.map(s => `<span>${s}</span>`).join('')}</div>`
// addresses: each panel has the address of the full page with the same content, so a shared or reloaded link opens that page
const SLUG = { mmt: 'makemytrip', glass: 'lumen', lakshya: 'lakshya-hub' }, addr = id => '/' + (work.some(w => w.id === id) ? 'work/' : products.some(p => p.id === id) ? 'apps/' : '') + (SLUG[id] || id)
function visit(id, swap) { const d = history.state?.d || 0; history[swap && d ? 'replaceState' : 'pushState']({ p: id, d: swap && d ? d : d + 1 }, '', addr(id)); open(id) }
addEventListener('popstate', () => { const p = history.state?.p; p ? open(p) : dlg.open && dlg.close() })
function route() { const h = location.hash, x = { '#work': 23.7, '#apps': 27.7, '#contact': LEN }[h]; if (x) go(x); else if (/^#(apps|work|about)\b/.test(h)) location.replace(h.slice(1).replace(/^/, '/')) }
const flow = f => f ? `<ol class="flow" role="list" aria-label="${f.name}">${f.steps.map(s => `<li>${s}</li>`).join('')}<li class="ends">${f.ends.map((e, i) => `<span>${i ? '' : '<i class="vh">Then one of these: </i>'}${e}${i < f.ends.length - 1 ? '<i class="vh">, or </i>' : ''}</span>`).join('')}</li></ol>` : ''
const cases = w => w.cases ? `<h3>Selected work</h3>${w.cases.map(c => `<article class="case"><h4>${c.name}</h4><p class="meta">${c.status}</p><p>${c.why}</p>${flow(c.flow)}${c.did ? li(c.did) : ''}<p>${c.now}</p></article>`).join('')}` : ''
function open(id) { const w = work.find(w => w.id === id), p = products.find(p => p.id === id), set = w ? work : products, i = set.indexOf(w || p);
  if (w) box.innerHTML = head(w.name, `${w.role}, ${w.dates}`) + `<p class="lead">${w.line}</p><p>${w.text}</p>${cases(w)}<h3>${w.cases ? 'Also' : 'What I did there'}</h3>${li(w.did)}${tags(w.tags)}`
  else if (p) box.innerHTML = head(p.name, p.status) + `<p class="lead">${p.text}</p>` + (`<video src="${B}media/${id}.mp4" poster="${B}media/${id}.webp" ${p.size ? `width="${p.size[0]}" height="${p.size[1]}"` : ''} muted loop playsinline controls ${calm || still ? '' : 'autoplay'} aria-label="${p.name} demo, no sound"></video>`) + `<h3>What it does</h3>${li(p.did)}${tags(p.tags)}` + (p.link ? `<a class="btn" href="${p.link[1]}">${p.link[0]}</a>` : '')
  else box.innerHTML = head('Everything about me') + `<p class="lead">Lead Engineer at Airtel Digital, frontend first, building AI products of my own. Based in New Delhi, in engineering since 2018.</p><a class="btn" href="/resume.pdf">Open résumé</a><a class="btn o" href="https://www.linkedin.com/in/animeshbasak">LinkedIn</a><h3>Work</h3>${work.map(w => `<button class="go" data-open="${w.id}">${w.name}<span>${w.role}, ${w.dates}</span></button>`).join('')}<h3>Products</h3>${products.map(p => `<button class="go" data-open="${p.id}">${p.name}<span>${p.kind}. ${p.status}</span></button>`).join('')}<h3>How I build my products</h3><p>I run each one as a full project: idea, requirements, architecture, design, build, test, release. The decisions at every stage are mine. AI is the tool I build with.</p><h3>What I work with</h3>${skills.map(([a, b]) => `<p style="margin:8px 0"><b>${a}</b><br>${b}</p>`).join('')}<h3>Writing</h3>${writing.map(([a, b]) => `<a class="go" href="/blog/${b}">${a}</a>`).join('')}<h3>Education</h3><p>B.Tech in Computer Science and Engineering, Inderprastha Engineering College, Delhi NCR, 2014 to 2018.</p><h3>Elsewhere</h3><a class="go" href="https://github.com/animeshbasak">GitHub</a><a class="go" href="https://x.com/animeshsbasak">X</a><a class="go" href="https://www.youtube.com/@animeshbasak">YouTube</a><p>animeshsbasak@gmail.com</p><p class="meta" style="margin-top:26px;font-size:15px">About this film: the figure of me, the rooms and the close-ups are AI-generated clips. Every shot of the glasses on their own is rendered in Blender. The app screens are real, with sample data. The logging screen is redrawn with my own deadlift numbers.</p>`
  if (w || p) { const near = (n, a, z, say) => { const o = set[(i + n + set.length) % set.length]; return `<button data-swap data-open="${o.id}" aria-label="${say}: ${o.name}">${a}${o.name}${z}</button>` }; box.innerHTML += `<div class="pn">${near(-1, '← ', '', 'Previous')}${near(1, '', ' →', 'Next')}</div>` }
  document.title = `${(w || p)?.name || 'Everything about me'} | Animesh Basak`
  if (dlg.open) $('#dt').focus({ preventScroll: true }); else dlg.showModal(); dlg.scrollTop = 0; document.documentElement.style.overflow = 'hidden' }
dlg.addEventListener('close', () => { if (dlg.open) return; document.title = homeTitle; document.documentElement.style.overflow = ''; box.innerHTML = ''; const d = history.state?.d; if (d) history.go(-d) })
document.addEventListener('click', e => { const b = e.target.closest('[data-open],[data-go],#x'); if (e.target === dlg || b?.id === 'x') return dlg.close(); if (!b || e.metaKey || e.ctrlKey || e.shiftKey || b.dataset.go && plain.matches) return; e.preventDefault(); if (b.dataset.open) visit(b.dataset.open, 'swap' in b.dataset)
  else { go({ work: 23.7, build: 27.7, contact: LEN }[b.dataset.go]); requestAnimationFrame(() => requestAnimationFrame(() => $(`#${b.dataset.go} h2`).focus({ preventScroll: true }))) } }) // the next Tab goes into the scene, and a screen reader says where it is

// ---------- scroll ----------
const film = $('#film'), pin = $('#pin'), run = () => filmH - vh; let vw = 1, vh = 1, filmH = 1, filmTop = 0, headH = 0, fresh = true, seenX = -1, seenCar = -1, goal = 0, now = 0, last = 0, live = 0
const plain = matchMedia('(max-width:540px) and (max-height:330px), (min-height:2800px)') // film.html shows only the words: zoomed in very far, or a search engine's very tall window
const read = () => { goal = plain.matches ? 0 : clamp((scrollY - filmTop) / run()) * FULL }, STOPS = [0, 3.7, 5, 9, 12.2, 14.6, 19.1, 23.7, 27.7, HOLD, 33.3, LEN]
function go(x) { scrollTo({ top: filmTop + run() * unwarp(x) / FULL + 1, behavior: 'instant' }); read(); now = goal }
// The clips are 1280 wide, so a canvas sharper than this shows nothing more and only costs time. All sizes are read here, once, not in every frame.
const MOST = HAND ? 1.3e6 : 3.7e6
function size() { vw = pin.clientWidth; vh = pin.clientHeight; filmH = film.offsetHeight; filmTop = film.offsetTop; headH = 0; picAt = null; fresh = true
  D = fixed ? 1 : Math.min(devicePixelRatio || 1, 2, Math.max(1, Math.sqrt(MOST / (vw * vh)))); const w = Math.round(vw * D), h = Math.round(vh * D); if (w === W && h === H) return // a phone's address bar sliding away is not a new size
  W = cv.width = w; H = cv.height = h; tall = W / H < 1; g.imageSmoothingQuality = 'high'; kept = false; was = {} }
size(); read(); now = goal; let wide = innerWidth; const past = () => document.documentElement.classList.toggle('past', scrollY > filmTop + filmH - 70)
addEventListener('resize', () => { const u = goal, was = filmH, in_ = scrollY < filmTop + filmH - vh + 2; wide = innerWidth; size(); if (in_ && filmH !== was && live) scrollTo({ top: filmTop + run() * u / FULL, behavior: 'instant' }); read(); past() })
addEventListener('scroll', () => { if (innerWidth === wide) read(); past() }, { passive: true }); past()
// Back from another page returns to the same moment
history.scrollRestoration = 'manual'; addEventListener('hashchange', () => { if (!fixed) requestAnimationFrame(route) }); addEventListener('load', () => { if (location.hash && !fixed) requestAnimationFrame(route) }); /* the browser's own jump to the #address comes last and lands a little off */ const SPOT = 'film-y'; addEventListener('pagehide', () => { try { sessionStorage.setItem(SPOT, scrollY) } catch {} })
;(() => { try { const y = +sessionStorage.getItem(SPOT), how = performance.getEntriesByType('navigation')[0]?.type; if (y > 4 && !location.hash && !fixed && how !== 'navigate') { scrollTo({ top: y, behavior: 'instant' }); read(); now = goal } } catch {} })(); document.fonts?.ready.then(() => { headH = 0; picAt = null; fresh = true })
// everything that moves without scrolling runs on this clock, so one button (and reduced motion) can stop it
let still = false, stillAt = 0, lost = 0; const time = ms => calm ? 3 : still ? stillAt : ms / 1000 - lost, stillBtn = $('#still')
stillBtn.addEventListener('click', () => { const s = performance.now() / 1000; still ? lost = s - stillAt : stillAt = s - lost; still = !still; document.documentElement.classList.toggle('still', still); stillBtn.title = still ? 'Play motion' : 'Pause motion'; stillBtn.setAttribute('aria-label', stillBtn.title); still ? playing?.pause() : playing?.play().catch(() => {}); fresh = true })
function tick(ms) { requestAnimationFrame(tick); if (document.hidden || plain.matches || scrollY > filmTop + filmH) return
  // at rest: dust at 30 frames a second. Behind an open panel, or with reduced motion: nothing, unless a sharper picture is still on its way
  if (!fresh && live && now === goal && !(playing && dlg.open) && performance.now() - moved > (now > unwarp(37.5) ? 900 : 0) && ms - last < (dlg.open || calm || still ? sharp ? 1e9 : 250 : sharp ? 31 : 0)) return
  const dt = lapse = Math.min(.05, (ms - last) / 1000); last = ms; now = Math.abs(goal - now) < .0004 ? goal : now + (goal - now) * (1 - Math.exp(-dt * 6.6)); car = turnAt(calm ? goal : now); const at0 = warp(goal), x = calm ? STOPS.reduce((a, b) => Math.abs(b - at0) < Math.abs(a - at0) ? b : a) : warp(now), t = time(ms), go = fresh || x !== seenX || car !== seenCar; fresh = false; seenX = x; seenCar = car
  const drew = scene(x, t); if (go || (x > 32.4 && x < 34.1)) words(x, t); if (go) software(x); if (go || (x > 27 && x < 29.8)) carousel(x, t); decode(); if (!live && drew) { live = 1; document.documentElement.classList.add('live'); onLoad = () => {}; window.awake = true; stillBtn.hidden = calm } }

// ---------- moving through the apps without scrolling: arrow keys, a sideways swipe, or Tab ----------
const inDeck = () => { const x = warp(goal); return x === HOLD && !dlg.open }, toCard = (i, smooth = true) => scrollTo({ top: filmTop + run() * (U0 + clamp(i, 0, products.length - 1) * STEP + .01) / FULL, behavior: smooth && !calm ? 'smooth' : 'instant' }), nowCard = () => Math.round(place2(turnAt(goal)))
addEventListener('keydown', e => { if (!inDeck() || !/^Arrow(Left|Right)$/.test(e.key) || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); const i = clamp(nowCard() + (e.key === 'ArrowRight' ? 1 : -1), 0, products.length - 1); deck.contains(document.activeElement) ? cards[i].focus({ preventScroll: true }) : toCard(i) })
// never stop half way: when scrolling ends between two cards, finish the push
let rest = 0, held = false, way = 1, wasY = scrollY; addEventListener('touchstart', () => { held = true; clearTimeout(rest) }, { passive: true }); addEventListener('touchend', () => { held = false; settleSoon() }, { passive: true }); addEventListener('scroll', () => { way = scrollY - wasY; wasY = scrollY; settleSoon() }, { passive: true })
function settleSoon() { clearTimeout(rest); rest = setTimeout(() => { const c = turnAt(goal), f = c % 1; if (!held && !fixed && inDeck() && c < products.length - 1 && f > .04 && f < .97) toCard(way > 0 ? Math.ceil(c) : Math.floor(c)) }, 240) }
let tx = 0, ty = 0
pin.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY }, { passive: true })
pin.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; if (inDeck() && Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.6) toCard(nowCard() + (dx > 0 ? 1 : -1)) }, { passive: true })
deck.addEventListener('focusin', e => { const i = cards.indexOf(e.target.closest('.appcard')), x = warp(goal); if (i < 0 || !e.target.matches(':focus-visible')) return; if (x > 28.4) toCard(i, false); else if (x < 27.5) go(27.7) })
// a link reached with Tab while its scene is only passing by or fading: go to the middle of that scene, so focus is never on something faint or about to go
for (const [e, a, b, c] of [...caps, [camBox, 0, 32.8, 33.8]]) e.addEventListener('focusin', v => { const x = warp(goal); if (v.target.matches(':focus-visible') && (x < b || x > c)) go(a < 0 ? 0 : Math.min(LEN, (b + c) / 2)) })

// ---------- waking up ----------
onLoad = () => { $('#pct').textContent = Math.round(Math.min(1, (clips.get('open')?.chunks.length || blobs.size) / SEQ.open) * 100) + '%' }
// clips load by distance from where the visitor is, so a tap on Contact does not wait for the whole film, and someone who stays on the first screen does not pay for all of it
const net = navigator.connection || {}, AHEAD = net.saveData || /2g|3g/.test(net.effectiveType || '') ? 4 : 9
const left = new Set([...names.slice(1), 'hover']), far = n => { const p = warp(goal), a = n === 'hover' ? 36.8 : REEL[n][0][0], b = n === 'hover' ? LEN + 1 : REEL[names[names.indexOf(n) + 1]]?.[0][0] ?? LEN + 1; return p < a ? a - p : p >= b ? (p - b) * 1.5 + 1 : 0 }
const nearest = s => [...s].reduce((a, b) => far(b) < far(a) ? b : a), wait = ms => new Promise(r => setTimeout(r, ms))
async function lane(reach) { while (left.size) { const n = nearest(left); if (!fixed && far(n) > reach) { await wait(200); continue } left.delete(n); await retry(() => get(n)); done.add(n) } }
const lanes = () => Promise.all([lane(AHEAD), lane(AHEAD), lane(.5)])
// the stills are small files; only the ones close by, whose clip is not here yet, are unpacked
const opening = new Set()
function tend() { if (far('swipe') < AHEAD || fixed) getPlate()
  for (const [n, b] of packs) { const need = far(n) < 4 && (!done.has(n) || n === 'tvout' && !plate); if (need && !stills.has(n) && !opening.has(n)) { opening.add(n); createImageBitmap(b).then(i => stills.set(n, i)).catch(() => {}).finally(() => opening.delete(n)) } else if (!need && (done.has(n) || far(n) > 6) && stills.has(n)) { stills.get(n).close(); stills.delete(n) } } }
async function getStills() { const s = new Set(names.slice(1)); await Promise.all([0, 1, 2, 3].map(async () => { while (s.size) { const n = nearest(s); s.delete(n); await fetch(`${B}s/${n}.webp`).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { packs.set(n, b); tend() }).catch(() => {}) } })) }
const PICS = { ...SEQ }, get = async n => { if (video && n in FULL_RATE) for (let i = 0; i < 2 && video; i++) try { await stream(n); if (clips.has(n)) return } catch (e) { clips.delete(n); if (e.message === 'stalled') break; if (video) await wait(600) }
  SEQ[n] = PICS[n]; for (const k of [...bmp.keys()]) if (k.startsWith(n + '/')) { bmp.get(k).close(); bmp.delete(k) } return pull(n) } // a clip that fails still has its pictures
// 1. After the first paint, in a quiet moment: the first clip only. 2. When the visitor starts to move: the rest, nearest first.
let woken = null, begun = null
const wake = () => woken ||= (async () => { video = 'VideoDecoder' in window && new URLSearchParams(location.search).get('frames') !== 'pictures'; requestAnimationFrame(tick); await retry(() => get('open')); done.add('open'); window.mode = video ? 'video' : 'pictures' })()
const begin = () => begun ||= (async () => { const make = () => { build(); fresh = true }; fixed ? make() : setTimeout(make, 60); const w = wake(), s = getStills(); setInterval(tend, 250); route(); await Promise.all([w, s, lanes()]); window.ready = true })()
if (fixed || scrollY > 4 || location.hash) begin(); else { addEventListener('scroll', begin, { once: true, passive: true })
  const soon = () => (window.requestIdleCallback || (f => setTimeout(f, 150)))(wake, { timeout: 1500 }); document.readyState === 'complete' ? soon() : addEventListener('load', soon, { once: true }) }
if (fixed) window.renderAt = async (x, c = 0) => { goal = now = unwarp(x) + (x === HOLD ? c * STEP : 0); car = turnAt(now); for (let i = 0; i < 40; i++) { scene(x, 3); words(x, 3); software(x); carousel(x, 3); decode(); if (!busy.size && !job && want.every(k => bmp.has(k) || !(blobs.has(k) || clips.has(k.split('/')[0])))) break; await new Promise(r => setTimeout(r, 60)) } goal = now = unwarp(x) + (x === HOLD ? c * STEP : 0); car = turnAt(now); scene(x, 3); words(x, 3); software(x); carousel(x, 3) }
