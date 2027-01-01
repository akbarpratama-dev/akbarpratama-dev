// Draws every image in assets/ from code. No dependencies.
// node scripts/build.mjs          fetch GitHub data, then draw (needs GITHUB_TOKEN)
// node scripts/build.mjs --cached draw from the last fetched data
import { readFileSync, writeFileSync } from 'node:fs'
import { BOB, LEGS, TOFU, BIKE, BOWL, COLORS } from './sprites.mjs'
const at = p => new URL(p, import.meta.url)
const json = p => JSON.parse(readFileSync(at(p)))
const F = json('glyphs.json'), PORTRAIT = json('portrait.json'), USER = 'akbarpratama-dev'

// ---------- data ----------
if (!process.argv.includes('--cached')) {
  const r = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query: `{user(login:"${USER}"){repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){totalCount nodes{languages(first:20){edges{size node{name color}}}}}contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount contributionLevel weekday}}}}}}` }),
  })
  const u = (await r.json()).data?.user
  if (!u) throw new Error(`GitHub did not return the profile (HTTP ${r.status})`)
  const cal = u.contributionsCollection.contributionCalendar, sum = {}
  // notebooks are left out: most of their size is saved output, not code
  for (const n of u.repositories.nodes) for (const e of n.languages.edges) if (e.node.name !== 'Jupyter Notebook') (sum[e.node.name] ??= { size: 0, color: e.node.color }).size += e.size
  const all = Object.values(sum).reduce((a, l) => a + l.size, 0) || 1
  const LV = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE']
  writeFileSync(at('data.json'), JSON.stringify({
    repos: u.repositories.totalCount, total: cal.totalContributions,
    active: cal.weeks.flatMap(w => w.contributionDays).filter(d => d.contributionCount).length,
    languages: Object.entries(sum).map(([name, l]) => ({ name, color: l.color, pct: Math.round(l.size / all * 100) })).sort((a, b) => b.pct - a.pct).slice(0, 5),
    weeks: cal.weeks.slice(-53).map(w => w.contributionDays.map(d => [d.weekday, LV.indexOf(d.contributionLevel)])),
  }) + '\n')
}
const D = json('data.json')

// ---------- drawing ----------
const G = '#25e46c', HI = '#3dff7f', TXT = '#b6f5ca', DIM = '#64b584', EDGE = '#1f9a50', BG = '#020a04'
const width = (s, z, f = 'mono', ls = 0) => [...s].reduce((a, c) => a + F[f][c][0] / 1000 * z + ls, 0)
function T(s, x, y, z, { f = 'mono', fill = TXT, anchor = 'start', ls = 0, cls = '' } = {}) {
  const k = z / 1000; let cx = 0
  const d = [...s].map(c => { const [a, p] = F[f][c]; const o = p ? `<path transform="translate(${Math.round(cx)})" d="${p}"/>` : ''; cx += a + ls / k; return o }).join('')
  const w = width(s, z, f, ls), ox = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
  return `<g${cls && ` class="${cls}"`}><g transform="translate(${ox.toFixed(1)} ${y}) scale(${k})" fill="${fill}">${d}</g></g>`
}
const RR = (x, y, w, h, r, fill, stroke = '', sw = 1.2, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${stroke && ` stroke="${stroke}" stroke-width="${sw}"`} ${extra}/>`
function px(map, x, y, u) {
  const by = {}
  map.forEach((row, j) => { for (let i = 0; i < row.length;) { const c = row[i]; let n = 1; while (row[i + n] === c) n++; if (c !== '.') (by[c] ??= []).push(`M${x + i * u} ${y + j * u}h${n * u}v${u}h${-n * u}z`); i += n } })
  return `<g shape-rendering="crispEdges">${Object.entries(by).map(([c, d]) => `<path fill="${c === 'k' ? '#17653a' : COLORS[c]}" d="${d.join('')}"/>`).join('')}</g>`
}
const CSS = `
.cur{animation:cur 1.1s steps(1) infinite}@keyframes cur{50%{opacity:0}}
.in{animation:in .5s ease-out backwards}@keyframes in{from{opacity:0;transform:translateY(8px)}}
.grow{animation:grow 1.1s cubic-bezier(.2,.8,.2,1) backwards}@keyframes grow{from{transform:scaleX(0)}}
.g1{animation:drift 15s ease-in-out infinite alternate}.g2{animation:drift 19s ease-in-out -6s infinite alternate-reverse}
@keyframes drift{from{transform:translate(-40px,-12px)}to{transform:translate(60px,20px)}}
.scan{animation:scan 6s linear infinite}@keyframes scan{from{transform:translateY(-70px)}to{transform:translateY(470px)}}
.pulse{animation:pulse 3.4s ease-in-out infinite}@keyframes pulse{50%{opacity:.45}}
.orbit{animation:orbit 9s linear infinite}@keyframes orbit{to{transform:rotate(360deg)}}
.hop{animation:hop 2.4s steps(1) infinite}@keyframes hop{0%,60%,100%{transform:none}66%,90%{transform:translateY(-5px)}72%,84%{transform:translateY(-10px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.scan{opacity:0}}
`
const GAP = 14
// every panel shares the same frame: near-black green with slow coloured light behind it
function panel(file, W, H, label, body, { glow = 1, frame = true } = {}) {
  const blob = (id, c, o) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o * glow}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
  writeFileSync(at(`../assets/${file}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H + GAP}" width="${W}" height="${H + GAP}" role="img" aria-label="${label}"><title>${label}</title><style>${CSS}</style><defs>${blob('a', '#00a83a', .62)}${blob('b', '#00a878', .5)}${blob('c', '#b6d400', .5)}${blob('d', '#2410b8', .6)}<clipPath id="k"><rect width="${W}" height="${H}" rx="18"/></clipPath></defs>
<g clip-path="url(#k)"><rect width="${W}" height="${H}" fill="${BG}"/><g class="g1"><ellipse cx="${W * .17}" cy="${H * .12}" rx="${W * .25}" ry="${H * .5}" fill="url(#a)"/><ellipse cx="${W * .6}" cy="${H * 1.02}" rx="${W * .34}" ry="${H * .36}" fill="url(#c)"/></g><g class="g2"><ellipse cx="${W * .78}" cy="${H * .16}" rx="${W * .3}" ry="${H * .55}" fill="url(#b)"/><ellipse cx="${W}" cy="${H * .8}" rx="${W * .2}" ry="${H * .5}" fill="url(#d)"/></g>
${frame ? RR(26, 26, W - 52, H - 52, 16, 'rgba(1,8,4,.62)', EDGE) : ''}${body}</g>${RR(.8, .8, W - 1.6, H - 1.6, 17.5, 'none', EDGE, 1.6)}</svg>\n`)
}

// 1. hero
{
  const W = 860, H = 262, name = 'Akbar Pratama'
  let x = 52
  const pills = ['TypeScript', 'React', 'Next.js', 'Three.js'].map((s, i) => { const w = width(s, 17, 'bold') + 34, o = `<g class="in" style="animation-delay:${.5 + i * .12}s">${RR(x, 184, w, 34, 17, 'rgba(37,228,108,.09)', EDGE)}${T(s, x + 17, 207, 17, { f: 'bold', fill: G })}</g>`; x += w + 12; return o }).join('')
  panel('hero', W, H, `Akbar Pratama. I find out how things work, then build my own. ${D.total} contributions in the past year.`, `
<clipPath id="av"><circle cx="104" cy="108" r="50"/></clipPath><image href="data:image/webp;base64,${readFileSync(at('avatar.webp')).toString('base64')}" x="54" y="58" width="100" height="100" clip-path="url(#av)"/><circle cx="104" cy="108" r="52" fill="none" stroke="${G}" stroke-width="3"/>
${T('@' + USER, 180, 76, 17, { f: 'bold', fill: G, ls: 1.5 })}${T(name, 177, 126, 54, { f: 'sans', fill: G, ls: -1.2 })}<rect class="cur" x="${186 + width(name, 54, 'sans', -1.2)}" y="114" width="26" height="6" fill="${HI}"/>
${T('I find out how things work, then build my own.', 180, 158, 17)}${pills}
<g class="orbit" style="transform-origin:744px 112px"><circle cx="744" cy="56" r="5" fill="${HI}"/></g><circle cx="744" cy="112" r="56" fill="none" stroke="${EDGE}" stroke-dasharray="3 7"/>
${T(String(D.total), 744, 128, 42, { f: 'sans', fill: HI, anchor: 'middle', ls: -.5 })}${T('CONTRIBUTIONS', 744, 194, 14, { f: 'bold', fill: G, anchor: 'middle', ls: 1.5 })}${T('past year', 744, 214, 14, { fill: DIM, anchor: 'middle' })}`)
}

// narrow versions: same content, rearranged so the text stays readable on a phone
{
  const W = 480, H = 306
  let x = 26
  const pills = ['TypeScript', 'React', 'Next.js', 'Three.js'].map(s => { const w = width(s, 15.5, 'bold') + 20, o = RR(x, 190, w, 32, 16, 'rgba(37,228,108,.09)', EDGE) + T(s, x + 10, 211, 15.5, { f: 'bold', fill: G }); x += w + 9; return o }).join('')
  panel('hero-phone', W, H, `Akbar Pratama. I find out how things work, then build my own. ${D.total} contributions in the past year.`, `<clipPath id="av"><circle cx="70" cy="68" r="42"/></clipPath><image href="data:image/webp;base64,${readFileSync(at('avatar.webp')).toString('base64')}" x="28" y="26" width="84" height="84" clip-path="url(#av)"/><circle cx="70" cy="68" r="44" fill="none" stroke="${G}" stroke-width="3"/>
${T('@' + USER, 130, 54, 18, { f: 'bold', fill: G })}${T('Akbar Pratama', 128, 96, 42, { f: 'sans', fill: G, ls: -1 })}${T('I find out how things work,', 26, 146, 21)}${T('then build my own.', 26, 173, 21)}${pills}
<path d="M26 240H454" stroke="${EDGE}" stroke-dasharray="3 7"/>${T(String(D.total), 26, 282, 36, { f: 'sans', fill: HI })}${T('contributions, past year', 40 + width(String(D.total), 36, 'sans'), 280, 19)}`, { frame: false })
}

// 2. scan: the portrait is the avatar, redrawn in characters
{
  const W = 860, H = 500, cw = 5.15, rh = 9, z = cw / .6
  const used = [...new Set(PORTRAIT.join('').replaceAll(' ', ''))]
  const defs = used.map((c, i) => `<path id="c${i}" transform="scale(${(z / 1000).toFixed(5)})" d="${F.bold[c][1]}"/>`).join('')
  const tone = c => '.:-=+*cS#%@'.indexOf(c) < 3 ? '#1c9c4b' : '.:-=+*cS#%@'.indexOf(c) < 7 ? '#25d866' : '#8dffb0'
  const face = PORTRAIT.map((r, j) => `<g class="in" style="animation-delay:${(j * .045).toFixed(2)}s" transform-origin="0 0">${[...r].map((c, i) => c === ' ' ? '' : `<use href="#c${used.indexOf(c)}" x="${(i * cw).toFixed(1)}" y="${(j * rh).toFixed(1)}" fill="${tone(c)}"/>`).join('')}</g>`).join('')
  const rows = [['Name', 'Akbar Pratama'], ['Role', 'Informatics student'], ['Builds', 'Web apps, AI tools, games'], ['Works with', 'TypeScript, React, Next.js'], ['Also likes', 'Three.js, automation'], ['Public repos', String(D.repos)], ['Active days', `${D.active} in the past year`], ['On GitHub', 'since 2020'], ['Status', 'Learning by building']]
  const info = rows.map(([a, b], i) => { const y = 112 + i * 42, x0 = 446 + width(a, 17, 'bold') + 10; return `<g class="in" style="animation-delay:${.3 + i * .14}s">${T(a, 446, y, 17, { f: 'bold', fill: HI })}<path d="M${x0} ${y - 4}H572" stroke="${EDGE}" stroke-width="1.5" stroke-dasharray="1.5 6"/>${T(b, 582, y, 15.5)}</g>` }).join('')
  const phone = rows.map(([a, b], i) => { const y = 522 + i * 36; return T(a, 36, y, 18.5, { f: 'bold', fill: HI }) + T(b, 176, y, 18) }).join('')
  panel('scan-phone', 480, 850, 'Akbar Pratama, Informatics student. Builds web apps, AI tools and games with TypeScript, React, Next.js and Three.js.', `<defs>${defs}<linearGradient id="s" x2="0" y2="1"><stop stop-color="#00ff9d" stop-opacity="0"/><stop offset=".5" stop-color="#00e39a" stop-opacity=".34"/><stop offset="1" stop-color="#00ff9d" stop-opacity="0"/></linearGradient><clipPath id="two"><rect x="18" y="54" width="444" height="418" rx="12"/></clipPath></defs>
<rect width="480" height="38" fill="#0b1712"/><path d="M0 38H480" stroke="${EDGE}"/>${['#ff5f57', '#febc2e', '#28c840'].map((c, i) => `<circle cx="${22 + i * 18}" cy="19" r="5" fill="${c}"/>`).join('')}${T('~ $ ./whoami', 240, 25, 17, { anchor: 'middle' })}<circle class="cur" cx="404" cy="19" r="4" fill="${HI}"/>${T('LIVE', 416, 25, 16, { f: 'bold', fill: HI })}
${RR(18, 54, 444, 418, 12, 'rgba(1,8,4,.72)', EDGE)}${RR(18, 486, 444, 346, 12, 'rgba(1,8,4,.72)', EDGE)}<g clip-path="url(#two)"><g transform="translate(44 72)">${face}</g><rect class="scan" x="18" y="54" width="444" height="64" fill="url(#s)"/></g>${phone}`, { glow: .5, frame: false })
  panel('scan', W, H, 'Akbar Pratama, Informatics student. Builds web apps, AI tools and games with TypeScript, React, Next.js and Three.js.', `<defs>${defs}<linearGradient id="s" x2="0" y2="1"><stop stop-color="#00ff9d" stop-opacity="0"/><stop offset=".5" stop-color="#00e39a" stop-opacity=".34"/><stop offset="1" stop-color="#00ff9d" stop-opacity="0"/></linearGradient><clipPath id="face"><rect x="-3" y="-18" width="398" height="429" rx="12"/></clipPath><clipPath id="two"><rect x="18" y="52" width="398" height="430" rx="12"/><rect x="428" y="52" width="414" height="430" rx="12"/></clipPath></defs>
<rect width="${W}" height="36" fill="#0b1712"/><path d="M0 36H${W}" stroke="${EDGE}"/>${['#ff5f57', '#febc2e', '#28c840'].map((c, i) => `<circle cx="${22 + i * 18}" cy="18" r="5" fill="${c}"/>`).join('')}${T('akbar@github ~ $ ./whoami', W / 2, 23, 14, { anchor: 'middle' })}<circle class="cur" cx="784" cy="18" r="4" fill="${HI}"/>${T('LIVE', 796, 23, 13, { f: 'bold', fill: HI })}
${RR(18, 52, 398, 430, 12, 'rgba(1,8,4,.72)', EDGE)}${RR(428, 52, 414, 430, 12, 'rgba(1,8,4,.72)', EDGE)}
<g transform="translate(21 70)" clip-path="url(#face)">${face}</g>${info}
<g clip-path="url(#two)"><rect class="scan" x="18" y="52" width="824" height="64" fill="url(#s)"/></g>`, { glow: .5, frame: false })
}

// 3. projects: a header, then one image per project so each can be a link
{
  panel('projects', 860, 62, 'Projects', `${T('PROJECTS.LIST', 28, 39, 20, { f: 'bold', fill: HI, ls: 1 })}${T('./projects.sh --best', 232, 39, 16, { fill: DIM })}${T('4 projects', 832, 39, 16, { fill: DIM, anchor: 'end' })}`, { glow: .6, frame: false })
  const card = (file, { title, lines, tags, go, art }) => {
    const W = 420, H = 236
    let x = 24
    const pills = tags.map(s => { const w = width(s, 14.5, 'bold') + 22, o = RR(x, 186, w, 28, 14, 'rgba(37,228,108,.12)', EDGE) + T(s, x + 11, 205, 14.5, { f: 'bold', fill: G }); x += w + 8; return o }).join('')
    panel(file, W, H, `${title}: ${lines.join(' ')}`, `${RR(0, 0, W, 40, 0, 'rgba(37,228,108,.08)')}<path d="M0 40H${W}" stroke="${EDGE}" stroke-width="1.2"/><circle cx="26" cy="20" r="3.5" fill="${HI}"/>${T(`~/${file}`, 40, 25, 15)}<circle class="pulse" cx="396" cy="20" r="5" fill="${HI}"/>
${T(title, 24, 82, 27, { f: 'bold', fill: G })}<rect class="cur" x="${30 + width(title, 27, 'bold')}" y="80" width="14" height="3.5" fill="${HI}"/>${lines.map((l, i) => T(l, 24, 114 + i * 24, 16.5)).join('')}${pills}
<g class="hop">${art}</g>${go ? T(go + ' →', 396, 206, 16, { f: 'bold', fill: HI, anchor: 'end' }) : T('macOS app', 396, 206, 15, { fill: DIM, anchor: 'end' })}`, { glow: .8, frame: false })
  }
  card('my-bob', { title: 'My Bob', lines: ['A potato that lives on', 'your Mac desktop.'], tags: ['Tauri', 'Rust'], art: px([...BOB, ...LEGS[0]], 312, 66, 5) })
  card('wellbit', { title: 'Wellbit', lines: ['A food diary that counts', 'scoops, not grams.'], tags: ['Next.js', 'IndexedDB'], go: 'Look', art: px(BOWL, 302, 84, 5) })
  card('tofu-revenge', { title: 'Tofu Revenge', lines: ['You are the tofu.', 'The chef is not happy.'], tags: ['Three.js', 'TypeScript'], go: 'Play', art: px(TOFU, 318, 84, 6) })
  card('parkir-bang', { title: 'Parkir, Bang!', lines: ['Learn CSS Flexbox by', 'parking motorbikes.'], tags: ['React', 'dnd kit'], go: 'Play', art: px(BIKE, 306, 86, 5) })
}

// 4. languages
{
  const n = D.languages.length, W = 860, H = 128 + n * 36 + 24
  const max = Math.max(...D.languages.map(l => l.pct), 1)
  // dark brand colours are lifted so they stay readable on black
  const lift = h => { const v = [1, 3, 5].map(i => parseInt((h || '#25e46c').slice(i, i + 2), 16)); const l = .3 * v[0] + .59 * v[1] + .11 * v[2], t = l < 120 ? (120 - l) / 190 : 0; return `rgb(${v.map(c => Math.round(c + (255 - c) * t))})` }
  panel('languages', W, H, `Languages in my public repositories: ${D.languages.map(l => `${l.name} ${l.pct}%`).join(', ')}`, `${T('Language Stack', 50, 74, 32, { f: 'sans', fill: G, ls: -.6 })}${T('by code size in my public repos', 52, 100, 16)}${T('> stack.scan', 770, 72, 17, { f: 'bold', fill: HI, anchor: 'end' })}<rect class="cur" x="780" y="70" width="12" height="3" fill="${HI}"/>
${D.languages.map((l, i) => { const y = 138 + i * 36, c = lift(l.color); return `<g class="in" style="animation-delay:${.2 + i * .15}s"><circle cx="58" cy="${y - 6}" r="6" fill="${c}"/>${T(l.name, 78, y, 18, { f: 'bold', fill: TXT })}${T(l.pct + '%', 312, y, 18, { f: 'bold', fill: c, anchor: 'end' })}${RR(336, y - 12, 462, 11, 5.5, 'rgba(255,255,255,.12)')}<rect class="grow" style="transform-origin:336px 0;animation-delay:${.3 + i * .15}s" x="336" y="${y - 12}" width="${(462 * l.pct / 100).toFixed(1)}" height="11" rx="5.5" fill="${c}"/></g>` }).join('')}`)
  panel('languages-phone', 480, 104 + n * 50, `Languages in my public repositories: ${D.languages.map(l => `${l.name} ${l.pct}%`).join(', ')}`, `${T('Language Stack', 26, 50, 32, { f: 'sans', fill: G, ls: -.6 })}${T('by code size in my public repos', 26, 78, 18)}
${D.languages.map((l, i) => { const y = 116 + i * 50, c = lift(l.color); return `${T(l.name, 26, y, 20, { f: 'bold' })}${T(l.pct + '%', 454, y, 20, { f: 'bold', fill: c, anchor: 'end' })}${RR(26, y + 9, 428, 10, 5, 'rgba(255,255,255,.12)')}<rect class="grow" style="transform-origin:26px 0;animation-delay:${.2 + i * .15}s" x="26" y="${y + 9}" width="${(428 * l.pct / 100).toFixed(1)}" height="10" rx="5" fill="${c}"/>` }).join('')}`, { frame: false })
}

// 5. contribution calendar
{
  const W = 860, H = 264, L = ['rgba(37,228,108,.1)', '#0f6b33', '#14a04a', '#1fd765', '#7dffa6'], s = (W - 104) / D.weeks.length
  panel('activity', W, H, `${D.total} contributions in the past year`, `${T('Contribution Activity', 50, 74, 32, { f: 'sans', fill: G, ls: -.6 })}${T(`${D.total} contributions in the past year`, 52, 100, 16)}${T('Less', 668, 72, 15, { anchor: 'end' })}${L.map((c, i) => RR(680 + i * 17, 60, 13, 13, 3, c)).join('')}${T('More', 772, 72, 15)}
${D.weeks.map((w, i) => `<g class="in" style="animation-delay:${(i * .03).toFixed(2)}s">${w.map(([d, l]) => `<rect${l > 2 ? ` class="pulse" style="animation-delay:-${(i + d) % 7 / 2}s"` : ''} x="${(52 + i * s).toFixed(1)}" y="${122 + d * 15}" width="${(s - 3).toFixed(1)}" height="12" rx="3" fill="${L[l]}"/>`).join('')}</g>`).join('')}`)
  const last = D.weeks.slice(-26), q = 428 / last.length
  panel('activity-phone', 480, 236, `${D.total} contributions in the past year, last six months shown`, `${T('Contribution Activity', 26, 50, 32, { f: 'sans', fill: G, ls: -.6 })}${T('last six months', 26, 78, 18)}
${last.map((w, i) => w.map(([d, l]) => `<rect${l > 2 ? ` class="pulse" style="animation-delay:-${(i + d) % 7 / 2}s"` : ''} x="${(26 + i * q).toFixed(1)}" y="${98 + d * 17}" width="${(q - 3).toFixed(1)}" height="14" rx="3" fill="${L[l]}"/>`).join('')).join('')}`, { frame: false })
}
console.log(D.total, 'contributions,', D.active, 'active days,', D.languages.map(l => l.name + ' ' + l.pct).join(' '))
