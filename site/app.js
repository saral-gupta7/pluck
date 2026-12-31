const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const calm = matchMedia('(prefers-reduced-motion: reduce)'), night = matchMedia('(prefers-color-scheme: dark)')
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), TAU = Math.PI * 2, N = 10
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), rgb = c => `rgb(${c.map(Math.round)})`, mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t)

// ── a petal ─────────────────────────────────────────────────────────────
// Two outlines with as many points, so that a petal can become a bar and a bar a petal: across, then along.
const PETAL = [[0, .1], [.3, .17], [.44, .27], [.62, .38], [.9, .55], [1.13, .7], [.98, .84], [.84, .96], [.42, 1], [0, 1]]
const bar = r => [[0, 0], [.55, 0], [1, r * .45], [1, r], [1, r + (1 - 2 * r) / 3], [1, 1 - r - (1 - 2 * r) / 3], [1, 1 - r], [1, 1 - r * .45], [.55, 1], [0, 1]]
function outline(L, w, k) {
  const b = bar(Math.min(.5, w / Math.max(L, .01))), p = PETAL.map(([x, y], i) => [(x + (b[i][0] - x) * k) * w, (y + (b[i][1] - y) * k) * L])
  return [...p, ...p.slice(0, -1).reverse().map(([x, y]) => [-x, y])]
}
function trace(c, L, w, k) {
  const p = outline(L, w, k)
  c.beginPath(); c.moveTo(p[0][1], p[0][0])
  for (let i = 1; i < p.length; i += 3) c.bezierCurveTo(p[i][1], p[i][0], p[i + 1][1], p[i + 1][0], p[i + 2][1], p[i + 2][0])
  c.closePath()
}
const path = (L, w) => { const p = outline(L, w, 0).map(q => `${q[1].toFixed(2)} ${q[0].toFixed(2)}`); let d = 'M' + p[0]; for (let i = 1; i < p.length; i += 3) d += `C${p[i]} ${p[i + 1]} ${p[i + 2]}`; return d + 'Z' }
const little = svg => { svg.innerHTML = [0, 2, 4, 6, 8, 1, 3, 5, 7, 9].map(i => `<g transform="rotate(${i * 36 - 90})"><path class="p" style="--i:${i}" data-i="${i}" d="${path(11, 2.5)}"/></g>`).join('') + '<circle class="m" r="2.6"/>'; return $$('.p', svg).sort((a, b) => a.dataset.i - b.dataset.i) }
const mark = little($('.name svg')), badge = little($('.load svg'))

// ── petals that have come off ───────────────────────────────────────────
// They fall through the page, and stay on what has an edge.
const loose = [], NS = 'http://www.w3.org/2000/svg'
let falling = false, before = 0, ledges = []
const measure = () => { ledges = $$('[data-ledge]').map(e => { const b = e.getBoundingClientRect(); return { e, l: b.left + scrollX, r: b.right + scrollX, y: b.top + scrollY } }) }
function let_go(o) {
  if (calm.matches) return
  const e = document.createElementNS(NS, 'svg'); e.setAttribute('class', 'petal'); e.setAttribute('aria-hidden', 'true')
  e.innerHTML = `<path d="${path(o.L, o.w)}" transform="translate(${-o.L / 2})" fill="${o.fill}" stroke="${o.edge}"/>`
  document.body.append(e)
  const q = { vx: 0, vy: 0, a: 0, va: (Math.random() - .5) * 3, t: Math.random() * 9, flip: 1, s: 1, to: o.L > 40 ? .36 : 1, rest: null, stays: Math.random() < .75, ...o, e }
  loose.push(q); if (loose.length > 46) wither(loose.find(x => x.rest) || loose[0])
  run(); return q
}
function wither(q) { const i = loose.indexOf(q); if (i >= 0) loose.splice(i, 1); q.e.animate([{ opacity: 1 }, { opacity: 0 }], 700).onfinish = () => q.e.remove() }
const place = q => { q.e.style.transform = `translate(${q.x}px,${q.y}px) rotate(${q.a}rad) scale(${q.s ?? 1},${(q.s ?? 1) * q.flip})` }
function run() { if (!falling) { falling = true; before = performance.now(); measure(); requestAnimationFrame(fall) } }
function fall(now) {
  const dt = Math.min(.033, (now - before) / 1000 || .016); before = now
  let moving = false; const floor = document.documentElement.scrollHeight - 8
  for (const q of [...loose]) {
    if (q.rest || q.held) { if (q.held) moving = true; continue }
    moving = true; q.t += dt
    // Far away things are small, and small ones hide no words.
    if (q.to) q.s += (q.to - q.s) * Math.min(1, dt * 1.9)
    q.vy += (210 - q.vy * 2.1) * dt; q.vx += (Math.sin(q.t * 3.6) * 170 + wind - q.vx * 1.5) * dt
    q.va += ((Math.cos(q.t * 3.6) * 1.5) - q.va * .9) * dt; q.a += q.va * dt; q.flip = .55 + .45 * Math.cos(q.t * 2.6)
    const y = q.y; q.x += q.vx * dt; q.y += q.vy * dt
    if (q.stays && q.vy > 0) for (const l of ledges) if (y <= l.y - 3 && q.y > l.y - 3 && q.x > l.l + 8 && q.x < l.r - 8) { q.y = l.y - 3; q.rest = l.e; q.a = Math.round(q.a / Math.PI) * Math.PI + (Math.random() - .5) * .5; q.flip = .5; if (q.to) q.s = q.to; q.e.style.transition = 'transform .35s cubic-bezier(.2,.8,.2,1)'; break }
    if (q.y > floor) { q.y = floor; q.rest = document.body; q.flip = .4; setTimeout(wither, 5000, q) }
    if (q.x < -40 || q.x > document.documentElement.clientWidth + 40) { wither(q); continue }
    place(q)
  }
  wind *= .96
  if (moving) requestAnimationFrame(fall); else falling = false
}
let wind = 0
const shake = (e, up = 150) => { for (const q of loose) if (q.rest === e) { q.rest = null; q.stays = Math.random() < .3; q.e.style.transition = ''; q.vy = -up * (.6 + Math.random() * .7); q.vx = (Math.random() - .5) * 190; q.va = (Math.random() - .5) * 9; q.y -= 4 } run() }
addEventListener('resize', () => { measure(); for (const q of loose) if (q.rest) { const l = ledges.find(l => l.e === q.rest); if (l) { q.x = clamp(q.x, l.l + 8, l.r - 8); q.y = l.y - 3; place(q) } } })
let sy = scrollY; addEventListener('scroll', () => { const d = scrollY - sy; sy = scrollY; if (Math.abs(d) > 60) wind = clamp(d, -200, 200) * .3 }, { passive: true })

// ── the flower ──────────────────────────────────────────────────────────
const TINT = { rest: '#f2a2b4', video: '#a0cff2', sound: '#f3b08a', words: '#c6b2f0', cover: '#a5d8a6', part: '#8fd6ca' }
const says = {
  video: 'At the size you choose, up to the best there is.',
  sound: 'Only the sound, as mp3 or m4a.',
  words: 'The subtitles, to read right there, with or without their times.',
  cover: 'The thumbnail, as jpg, png, heic or webp.',
  part: 'Pull the two ends, and get what is between them.',
}
const order = Object.keys(says), stage = $('.stage'), cv = $('canvas', stage), cx = cv.getContext('2d'), what = $('.what')
// base x and y, angle, length, half width, how much of a bar it is, how much there is of it
const K = 7, now = new Float64Array(N * K), vel = new Float64Array(N * K), goal = new Float64Array(K)
const heart = { x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 }, on = Array(N).fill(true)
let W = 0, H = 0, big = 1, R = 120, job = 'rest', since = 0, live = false, seen = true, last = 0, frameIn = 0, lineIn = 0
let tint = hex(TINT.rest), to = tint, mx = 0, my = 0, hover = 0, over = false, held = null, count = 0, start = 0
const beat = t => { const b = t * 2.1, i = Math.floor(b), f = b - i; const at = j => { const k = ((j % 18) + 18) % 18; return k < 10 ? k : 18 - k }; return [at(i) + (at(i + 1) - at(i)) * f, Math.sin(f * Math.PI)] }
const tall = (i, t) => 34 + 74 * Math.abs(Math.sin(i * 1.9 + t * 2.3) * Math.cos(i * .8 - t * 1.4)) + 26 * Math.sin((i + .5) / N * Math.PI)
const LINES = [[62, 96, 48], [104, 40, 70], [52, 118], [86, 58]], WORDS = []
LINES.forEach((l, r) => { let x = -115; for (const w of l) { WORDS.push([x, r, w]); x += w + 14 } })
const HILLS = [[-96, 92, 40], [-30, 128, 46], [52, 104, 44], [108, 80, 38], [-64, 74, 40], [14, 86, 42], [84, 62, 40], [-108, 48, 38], [-14, 52, 46], [58, 40, 44]]
const span = t => [2.5 + Math.sin(t * .9) * 1.5, 7 + Math.sin(t * .7 + 1) * 1.6]

function want(i, t) {
  const g = goal, s = W < 420 ? W / 420 : 1, a = i * TAU / N - TAU / 4
  if (job === 'rest') {
    const d = Math.atan2(my, mx), n = hover * Math.max(0, 1 - Math.hypot(mx, my) / 250)
    g[0] = 0; g[1] = 0; g[2] = a + Math.sin(t * 1.1 + i * 1.7) * .025 + Math.sin(d - a) * n * .3
    g[3] = R * (1 + Math.sin(t * .9 + i) * .012 + Math.cos(d - a) * n * .09); g[4] = R * .215; g[5] = 0
  }
  if (job === 'video') { const h = (150 * (1 - i / 10) + 10) * s; g[0] = (-62 + i * 14.5) * s; g[1] = h / 2 - 16; g[2] = -TAU / 4; g[3] = h; g[4] = 5.2 * s; g[5] = 1 }
  if (job === 'sound') { g[0] = (i - 4.5) * 25 * s; g[1] = 74; g[2] = -TAU / 4; g[3] = tall(i, t); g[4] = 7.5 * s; g[5] = 1 }
  if (job === 'words') { const [x, r, w] = WORDS[i]; g[0] = x * s; g[1] = -48 + r * 30; g[2] = 0; g[3] = w * s; g[4] = 5.5; g[5] = 1 }
  if (job === 'cover') { const [x, L, w] = HILLS[i]; g[0] = x * s; g[1] = 206; g[2] = -TAU / 4 + Math.sin(t * .7 + i) * .012; g[3] = L * .92 + 116; g[4] = w * 1.75 * s; g[5] = 0 }
  if (job === 'part') { const [p, q] = span(t), inn = clamp(i + 1 - p) * clamp(q - i); g[0] = (i - 4.5) * 32 * s; g[1] = 34 - inn * 9; g[2] = -TAU / 4; g[3] = 62 + inn * 10; g[4] = 13.5 * s; g[5] = .92 }
  g[6] = on[i] ? 1 : 0
  return g
}
function size() {
  const b = stage.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2)
  W = b.width - 40; H = b.height; R = Math.min(126, W * .33); big = d; cv.width = b.width * d; cv.height = (H + 80) * d
}
function draw(t) {
  const X = cv.width / 2, Y = cv.height / 2, dark = night.matches
  cx.setTransform(big, 0, 0, big, X, Y); cx.clearRect(-X, -Y, cv.width, cv.height)
  const ink = mix(tint, hex('#7a2440'), .3), s = W < 420 ? W / 420 : 1
  cx.lineJoin = 'round'
  if (frameIn > .01) {
    // The picture's frame closes in from outside.
    const f = frameIn, w = (300 + (1 - f) * 500) * s, h = 196 + (1 - f) * 400
    cx.save(); cx.beginPath(); cx.roundRect(-w / 2, 82 - 188 - (1 - f) * 200, w, h, 14); cx.fillStyle = rgb(mix(tint, dark ? hex('#191617') : [255, 255, 255], dark ? .78 : .74)); cx.globalAlpha = f; cx.fill(); cx.globalAlpha = 1; cx.clip()
    if (job === 'cover' || f > .5) sun(t)
  }
  const list = job === 'cover' ? [...Array(N).keys()] : [0, 2, 4, 6, 8, 1, 3, 5, 7, 9]
  for (const i of list) {
    const o = i * K, g = now[o + 6]; if (g < .02) continue
    const L = Math.max(1, now[o + 3] * g), w = Math.max(.8, now[o + 4] * g), k = clamp(now[o + 5])
    cx.save(); cx.translate(now[o], now[o + 1]); cx.rotate(now[o + 2])
    let dim = 1; if (lineIn > .02) { const [p, q] = span(t); dim = 1 - lineIn * .72 * (1 - clamp(i + 1 - p) * clamp(q - i)) }
    cx.globalAlpha = dim
    const deep = frameIn * (.06 + i * .035), body = mix(tint, hex('#2c5a4a'), deep), c = cx.createLinearGradient(0, 0, L, 0)
    c.addColorStop(0, rgb(mix(body, ink, .22 * (1 - k)))); c.addColorStop(1, rgb(mix(body, [255, 255, 255], .34 * (1 - k * .6))))
    trace(cx, L, w, k); cx.fillStyle = c; cx.fill(); cx.lineWidth = 1.4; cx.strokeStyle = rgb(mix(body, ink, .8)); cx.stroke()
    if (k < .6 && L > 40) {
      cx.globalAlpha = (1 - k / .6) * .4 * (1 - frameIn); cx.lineWidth = 1.2; cx.lineCap = 'round'
      for (const v of [-1, 0, 1]) { cx.beginPath(); cx.moveTo(L * .32, v * w * .24); cx.quadraticCurveTo(L * .5, v * w * .46, L * (v ? .66 : .76), v * w * .4); cx.stroke() }
    }
    cx.restore()
  }
  if (frameIn > .01) cx.restore()
  if (lineIn > .02) {
    const [p, q] = span(t), a = (p - 5) * 32 * s, b = (q - 5) * 32 * s
    cx.globalAlpha = lineIn; cx.lineCap = 'round'; cx.lineWidth = 2
    cx.strokeStyle = rgb(mix(tint, dark ? hex('#191617') : hex('#fbf8f5'), .72)); cx.beginPath(); cx.moveTo(-160 * s, 62); cx.lineTo(160 * s, 62); cx.stroke()
    cx.strokeStyle = rgb(ink); cx.beginPath(); cx.moveTo(a, 62); cx.lineTo(b, 62); cx.stroke()
    cx.fillStyle = rgb(mix(tint, ink, .3)); cx.beginPath(); cx.arc(b, 62, 7, 0, TAU); cx.fill(); cx.globalAlpha = 1
  }
  if (frameIn < .5) sun(t)
}
function sun(t) {
  const { x, y, r } = heart; if (r < .6) return
  cx.globalAlpha = job === 'words' ? (Math.sin(t * 5) > -.2 ? 1 : .15) : 1
  cx.beginPath(); cx.arc(x, y, r, 0, TAU); cx.fillStyle = '#f2b944'; cx.fill(); cx.lineWidth = Math.min(1.6, r * .16); cx.strokeStyle = '#b9772a'; cx.stroke()
  cx.beginPath(); cx.arc(x - r * .08, y - r * .1, r * .62, 0, TAU); cx.fillStyle = '#f8cf6c'; cx.fill()
  if (r > 14) { cx.fillStyle = '#c98524'; for (let i = 0; i < 13; i++) { const a = i * 2.399963, d = r * .22 * Math.sqrt(i + .4); cx.beginPath(); cx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * .07, 0, TAU); cx.fill() } }
  cx.globalAlpha = 1
}
function heartTo(t) {
  const s = W < 420 ? W / 420 : 1
  if (job === 'video') { const u = (t * .28) % 1; return [(-90 + 180 * u) * s, 96, 7] }
  if (job === 'sound') { const [i, h] = beat(t), a = Math.floor(i), f = i - a; return [(i - 4.5) * 25 * s, 74 - (tall(a, t) * (1 - f) + tall(Math.min(9, a + 1), t) * f) - 11 - h * 34, 9] }
  if (job === 'words') return [(-115 + 86 + 58 + 14 + 16) * s, 42, 5]
  if (job === 'cover') return [84 * s, -58 + Math.sin(t * .8) * 3, 19]
  if (job === 'part') return [(span(t)[0] - 5) * 32 * s, 62, 7]
  const left = on.filter(Boolean).length
  return [Math.sin(t * 30) * (left ? 0 : 1.5), 0, R * .215 * (left ? 1 : 1.18)]
}
function frame(ts) {
  if (!live) return
  const dt = Math.min(.032, (ts - last) / 1000 || .016), t = ts / 1000, gone = (ts - since) / 1000; last = ts
  hover += ((over && !held ? 1 : 0) - hover) * Math.min(1, dt * 7)
  frameIn += ((job === 'cover' ? 1 : 0) - frameIn) * Math.min(1, dt * 6); lineIn += ((job === 'part' ? 1 : 0) - lineIn) * Math.min(1, dt * 7)
  tint = mix(tint, to, Math.min(1, dt * 5))
  for (let n = 0; n < 2; n++) for (let i = 0; i < N; i++) {
    if (gone < i * .028) continue
    const g = want(i, t), o = i * K
    if (held && held.i === i && !held.off) { g[2] = held.a; g[3] = held.L; g[4] = R * .215 * Math.sqrt(R / Math.max(held.L, R * .6)) }
    // a full turn is no turn
    let turn = g[2] - now[o + 2]; turn -= Math.round(turn / TAU) * TAU; g[2] = now[o + 2] + turn
    for (let k = 0; k < K; k++) { const v = o + k, mine = held?.i === i, a = (g[k] - now[v]) * (mine ? 700 : k === 5 ? 110 : 165) - vel[v] * (mine ? 40 : k === 5 ? 20 : 15); vel[v] += a * dt / 2; now[v] += vel[v] * dt / 2 }
  }
  const [x, y, r] = heartTo(t), fast = job === 'video' && x < heart.x - 60
  for (const [k, g] of [['x', x], ['y', y], ['r', r]]) { const v = 'v' + k; if (fast && k === 'x') { heart.x = g; heart.vx = 0; continue } for (let n = 0; n < 2; n++) { heart[v] += ((g - heart[k]) * 260 - heart[v] * 22) * dt / 2; heart[k] += heart[v] * dt / 2 } }
  draw(t); requestAnimationFrame(frame)
}
const wake = () => { if (!live && seen && !document.hidden && !calm.matches) { live = true; last = performance.now(); requestAnimationFrame(frame) } }

// ── what is said below it ───────────────────────────────────────────────
let sayIn
function say(s) {
  clearTimeout(sayIn); if (calm.matches) return void (what.textContent = s)
  what.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-4px)' }], { duration: 140, fill: 'forwards' })
  sayIn = setTimeout(() => { what.textContent = s; what.animate([{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }) }, 150)
}
const btns = Object.fromEntries($$('.jobs button').map(b => [b.dataset.job, b])), under = $('.jobs .ink')
for (const b of Object.values(btns)) b.innerHTML = [...b.textContent].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')
function show(j) {
  const b = btns[j]; for (const [k, x] of Object.entries(btns)) x.setAttribute('aria-pressed', k === j)
  if (b) { under.style.translate = b.offsetLeft + 'px'; under.style.width = b.offsetWidth + 'px' } else under.style.width = 0
}
function play(j) {
  if (j === job) return
  job = j; since = performance.now(); on.fill(true); count = 0; to = hex(TINT[j]); show(j)
  document.documentElement.style.setProperty('--tint', TINT[j])
  say(says[j] ?? 'Pull off a petal.')
  if (calm.matches) settle(); else { wake(); ripple() }
}
function settle() { tint = to; frameIn = +(job === 'cover'); lineIn = +(job === 'part'); for (let i = 0; i < N; i++) { const g = want(i, 1); for (let k = 0; k < K; k++) now[i * K + k] = g[k] } [heart.x, heart.y, heart.r] = heartTo(1); draw(1) }
let tour
const next = ms => { clearTimeout(tour); if (!calm.matches) tour = setTimeout(() => { if (seen && !document.hidden && !held) { const all = ['rest', ...order]; play(all[(all.indexOf(job) + 1) % all.length]) } next(job === 'rest' ? 5200 : 3900) }, ms) }
const take = j => { play(j); next(16000) }
for (const [j, b] of Object.entries(btns)) {
  b.addEventListener('click', e => take(job === j && e.detail && !entered ? 'rest' : j))
  b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && job !== j) { take(j); entered = true; setTimeout(() => { entered = false }, 500) } })
}
let entered = false

// ── pulling a petal off ─────────────────────────────────────────────────
const at = e => { const b = stage.getBoundingClientRect(); return [e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2] }
const nearest = (x, y) => { if (job !== 'rest') return -1; const d = Math.hypot(x, y); if (d < R * .24 || d > R * 1.08) return -1; let best = -1, far = 9; for (let i = 0; i < N; i++) if (on[i] && now[i * K + 6] > .6) { const f = 1 - Math.cos(Math.atan2(y, x) - now[i * K + 2]); if (f < far) { far = f; best = i } } return far < .09 ? best : -1 }
const drop = (i, more) => { const o = i * K, b = stage.getBoundingClientRect(), a = now[o + 2], L = now[o + 3]; return let_go({ x: b.left + scrollX + b.width / 2 + Math.cos(a) * L / 2, y: b.top + scrollY + b.height / 2 + Math.sin(a) * L / 2, a, L: Math.min(L, R), w: R * .215, fill: rgb(mix(tint, [255, 255, 255], .2)), edge: rgb(mix(tint, hex('#7a2440'), .26)), ...more }) }
function off(i, more) {
  const q = drop(i, more); on[i] = false; now[i * K + 6] = 0; vel[i * K + 6] = 0; count++
  // the flower feels it
  heart.vx -= Math.cos(now[i * K + 2]) * 130; heart.vy -= Math.sin(now[i * K + 2]) * 130
  for (let j = 0; j < N; j++) vel[j * K + 2] += (Math.random() - .5) * 2.4
  const left = N - count; say((count + start) % 2 ? 'loves me' : 'loves me not')
  if (!left) {
    clearTimeout(tour); const yes = (count + start) % 2
    setTimeout(() => {
      if (yes) for (let k = 0; k < 14; k++) { const b = stage.getBoundingClientRect(), a = k / 14 * TAU, z = .4 + Math.random() * .3; let_go({ x: b.left + scrollX + b.width / 2, y: b.top + scrollY + b.height / 2, a, L: R * z, w: R * z * .215, vx: Math.cos(a) * 420, vy: Math.sin(a) * 420 - 120, fill: rgb(mix(hex(Object.values(TINT)[k % 6]), [255, 255, 255], .15)), edge: rgb(mix(hex(Object.values(TINT)[k % 6]), hex('#7a2440'), .26)) }) }
      start = Math.random() < .5 ? 1 : 0; count = 0; since = performance.now(); on.fill(true); for (let j = 0; j < N; j++) { now[j * K + 3] = 8; now[j * K + 6] = .02 }
      setTimeout(say, 900, yes ? 'It does. Another one?' : 'There are more flowers.'); next(9000)
    }, 900)
  } else next(16000)
  return q
}
stage.addEventListener('pointermove', e => {
  const [x, y] = at(e); mx = x; my = y; over = e.pointerType === 'mouse'
  if (!held) return void stage.classList.toggle('near', nearest(x, y) >= 0)
  if (held.off) return
  const d = Math.hypot(x, y); held.moved = Math.max(held.moved, Math.hypot(x - held.x, y - held.y)); held.a = Math.atan2(y, x); held.L = clamp(R + (d - held.d) * .8, R * .75, R * 1.5)
  // It holds on for a while.
  if (d - held.d > R * .52) { const q = off(held.i, { held: true }); if (q) { held.off = q; carry(e) } else held = null }
})
const carry = e => { const q = held?.off; if (!q) return; const x = e.pageX, y = e.pageY, t = performance.now(), dt = Math.max(8, t - (q.when || t - 16)) / 1000; q.vx = q.vx * .6 + (x - q.x) / dt * .4; q.vy = q.vy * .6 + (y - q.y) / dt * .4; q.a += clamp(q.vx * .0007, -.2, .2); q.x = x; q.y = y; q.when = t; place(q) }
addEventListener('pointermove', carry)
stage.addEventListener('pointerdown', e => {
  const [x, y] = at(e), i = nearest(x, y)
  if (calm.matches) return
  if (i < 0) { if (job !== 'rest') take('rest'); return }
  held = { i, x, y, d: Math.hypot(x, y), a: now[i * K + 2], L: R, moved: 0 }; stage.classList.add('held'); clearTimeout(tour)
  if (e.pointerType === 'mouse') e.preventDefault()
})
addEventListener('pointerup', () => { if (!held) return; const h = held; held = null; stage.classList.remove('held'); if (h.off) { h.off.held = false; h.off.vx = clamp(h.off.vx, -900, 900); h.off.vy = clamp(h.off.vy, -900, 700); h.off.va = h.off.vx * .01; run() } else if (h.moved < 6) off(h.i); else next(12000) })
addEventListener('pointercancel', () => { if (held?.off) held.off.held = false; held = null; stage.classList.remove('held'); next(12000) })
stage.addEventListener('pointerleave', () => { over = false })

// ── the headline: its letters come off too ──────────────────────────────
const h1 = $('h1'), said = h1.textContent
h1.innerHTML = `<span class="sr">${said}</span><span aria-hidden="true">` + said.split(' ').map(w => `<span class="w">${[...w].map(c => `<span class="c">${c}</span>`).join('')}</span>`).join(' ') + '</span>'
const letters = $$('.c', h1)
const ripple = () => letters.forEach((l, i) => l.animate([{ transform: 'none' }, { transform: `translateY(${i % 2 ? -4 : 3}px)`, color: 'var(--deep)' }, { transform: 'none' }], { duration: 700, delay: i * 11, easing: 'cubic-bezier(.3,.9,.3,1)' }))
if (!calm.matches) letters.forEach((l, i) => l.animate([{ opacity: 0, transform: `translate(${Math.sin(i * 2) * 16}px,-26px) rotate(${Math.sin(i * 3) * 70}deg)` }, { opacity: 1, transform: 'none' }], { duration: 1100, delay: 120 + i * 24, easing: 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards' }))
for (const l of letters) l.addEventListener('pointerdown', () => {
  if (calm.matches || l.gone) return
  const b = l.getBoundingClientRect(), e = document.createElement('span'); l.gone = true
  e.className = 'fallen'; e.textContent = l.textContent; e.style.cssText = `font:400 15px/${b.height}px Geist;margin:${-b.height / 2}px 0 0 ${-b.width / 2}px;color:var(--deep)`; e.setAttribute('aria-hidden', 'true'); document.body.append(e)
  loose.push({ e, x: b.left + scrollX + b.width / 2, y: b.top + scrollY + b.height / 2, vx: (Math.random() - .5) * 120, vy: -170, a: 0, va: (Math.random() - .5) * 8, t: Math.random() * 9, flip: 1, rest: null, stays: true }); run()
  l.animate([{ opacity: 0 }, { opacity: 0, offset: .7 }, { opacity: 1 }], 2200)
  l.animate([{ transform: 'scale(0)', offset: 0 }, { transform: 'scale(0)', offset: .7 }, { transform: 'scale(1.25)', offset: .88 }, { transform: 'none' }], 2200).onfinish = () => { l.gone = false }
})

// ── the small flower loses a petal for every tenth of the page ──────────
let kept = N
const read = () => {
  const p = clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)), k = N - Math.min(N, Math.floor(p * N + .02))
  if (k < kept && !calm.matches) { const b = $('.name svg').getBoundingClientRect(); for (let i = N - kept; i < N - k; i++) let_go({ x: b.left + scrollX + 11, y: b.top + scrollY + 11, a: i, L: 11, w: 2.6, vx: -30 - Math.random() * 40, fill: 'var(--tint)', edge: 'var(--deep)', stays: false }) }
  if (k !== kept) { kept = k; mark.forEach((m, i) => m.classList.toggle('off', i < N - k)) }
}
addEventListener('scroll', read, { passive: true }); read()

// ── the button ──────────────────────────────────────────────────────────
const load = $('.load'), text = $('.t', load)
load.addEventListener('pointerenter', () => shake(load, 110))
load.addEventListener('click', () => {
  shake(load, 220); if (calm.matches) return void (text.textContent = 'On its way')
  const b = $('svg', load).getBoundingClientRect()
  badge.forEach((m, i) => setTimeout(() => { m.classList.add('off'); let_go({ x: b.left + scrollX + 12, y: b.top + scrollY + 12, a: i * .63, L: 13, w: 3, vx: Math.cos(i * .63) * 90, vy: -120 + Math.sin(i * .63) * 60, fill: 'color-mix(in oklab,var(--tint),#fff 60%)', edge: 'var(--deep)' }) }, i * 60))
  swap('On its way'); clearTimeout(load.t); load.t = setTimeout(() => { swap('Download for Mac'); badge.forEach(m => m.classList.remove('off')) }, 3400)
})
function swap(s) { text.innerHTML = [...s].map(c => `<span>${c}</span>`).join(''); [...text.children].forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(9px) rotate(18deg)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: i * 18, easing: 'cubic-bezier(.2,1.3,.4,1)', fill: 'backwards' })) }

// ── the film ────────────────────────────────────────────────────────────
const film = $('video'), parts = $('.parts'), PARTS = [['tools', 0, '#f2a2b4'], ['link', 7.1, '#f2a2b4'], ['a part', 11.4, '#dcea8c'], ['sound', 24.2, '#f3a8a0'], ['words', 36.9, '#f3a8a0'], ['cover', 51.2, '#dcea8c']]
parts.innerHTML = PARTS.map(([n, , c]) => `<button style="--c:${c}">${n}</button>`).join('')
const which = () => { const n = night.matches ? 'dark' : 'light'; film.poster = `/demo-${n}.webp`; film.src = `/demo-${n}.mp4` }
which(); night.addEventListener('change', () => { which(); if (calm.matches) draw(1); else film.play().catch(() => {}) })
const cells = $$('button', parts)
let stopped = calm.matches
cells.forEach((b, i) => b.addEventListener('click', () => { stopped = false; film.currentTime = PARTS[i][1] + .05; film.play().catch(() => {}) }))
const follow = () => {
  const t = film.currentTime, end = film.duration || 62
  cells.forEach((b, i) => { const a = PARTS[i][1], z = PARTS[i + 1]?.[1] ?? end; b.style.setProperty('--p', clamp((t - a) / (z - a))); b.classList.toggle('now', t >= a && t < z) })
  if (!film.paused) requestAnimationFrame(follow)
}
film.addEventListener('play', follow); film.addEventListener('seeked', follow)
film.addEventListener('click', () => { if (film.paused) { stopped = false; film.play() } else { stopped = true; film.pause() } })
if (calm.matches) film.controls = true
new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (!stopped) film.play().catch(() => {}) } else film.pause() }, { threshold: .3 }).observe(film)

// ── things come in ──────────────────────────────────────────────────────
const rise = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); rise.unobserve(e.target) } }), { threshold: .12 })
for (const s of ['.small', '.film', '.notes p', 'footer p']) $$(s).forEach((e, i) => { e.classList.add('rise'); e.style.setProperty('--d', i); rise.observe(e) })
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); else live = false }).observe(stage)
document.addEventListener('visibilitychange', () => { if (document.hidden) live = false; else wake() })
let wide = innerWidth
addEventListener('resize', () => { if (innerWidth === wide) return; wide = innerWidth; size(); show(job); if (calm.matches) settle() })

size(); stage.classList.add('on')
for (let i = 0; i < N; i++) { now[i * K + 2] = i * TAU / N - TAU / 4 - 1.4; now[i * K + 3] = 4; now[i * K + 4] = 1 }
if (calm.matches) { settle(); what.textContent = 'The video, its sound, its words, its cover, or only a part.' } else { since = performance.now() + 150; wake(); next(4600) }
