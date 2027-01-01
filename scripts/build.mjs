// Draws every image in assets/ from code. No dependencies.
// node scripts/build.mjs          fetch contributions, then draw (needs GITHUB_TOKEN)
// node scripts/build.mjs --cached draw from the last fetched data
import { readFileSync, writeFileSync } from 'node:fs'
const at = p => new URL(p, import.meta.url)
const G = JSON.parse(readFileSync(at('glyphs.json')))
if (!process.argv.includes('--cached')) {
  const r = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query: '{user(login:"akbarpratama-dev"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}}}}}' }),
  })
  const cal = (await r.json()).data?.user?.contributionsCollection.contributionCalendar
  if (!cal) throw new Error(`GitHub did not return contributions (HTTP ${r.status})`)
  const weeks = cal.weeks.map(w => w.contributionDays.reduce((s, d) => s + d.contributionCount, 0)).slice(-52)
  writeFileSync(at('contributions.json'), JSON.stringify({ total: cal.totalContributions, weeks }) + '\n')
}
const { total, weeks } = JSON.parse(readFileSync(at('contributions.json')))
const C = { k: '#15131f', y: '#ffc53d', o: '#e0892b', l: '#ffe9a3', w: '#fffaf0', c: '#fff0cf', s: '#d3b483', r: '#e5383b', d: '#9d2235', p: '#f59a6b', f: '#f4b183', b: '#2f6fdb', B: '#1d3f91', a: '#57b8ff', g: '#3fb950', G: '#1f7a3d', L: '#c6f432', n: '#8a5230', N: '#5f3620', m: '#8d8aa3', M: '#4a465f', e: '#dfe6ee' }

// ---------- pixels ----------
function px(map, x, y, u) {
  const by = {}
  map.forEach((row, j) => { for (let i = 0; i < row.length;) { const c = row[i]; let n = 1; while (row[i + n] === c) n++; if (c !== '.') (by[c] ??= []).push(`M${x + i * u} ${y + j * u}h${n * u}v${u}h${-n * u}z`); i += n } })
  return Object.entries(by).map(([c, d]) => `<path fill="${C[c]}" d="${d.join('')}"/>`).join('')
}
const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${C[f] ?? f}"/>`
// box with notched pixel corners and an ink outline
const box = (x, y, w, h, u, f) => R(x + u, y, w - 2 * u, h, 'k') + R(x, y + u, w, h - 2 * u, 'k') + R(x + u, y + u, w - 2 * u, h - 2 * u, f)
function T(s, x, y, size, f = 'w', anchor = 'start', shadow) {
  const k = size / 1000, w = s.length * size; let cx = 0
  const d = [...s].map(c => { const [a, p] = G[c]; const o = p ? `<path transform="translate(${cx})" d="${p}"/>` : ''; cx += a; return o }).join('')
  const ox = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
  const one = (dx, c) => `<g transform="translate(${ox + dx} ${y + dx}) scale(${k})" fill="${C[c] ?? c}">${d}</g>`
  return (shadow ? one(size / 8, shadow) : '') + one(0, f)
}

// ---------- sprites ----------
const BOB = [
  '.....kkkkkk.....', '....kllyyyyk....', '...klyyyyyyyk...', '...klyyyyyyyk...', '..klyyykyyykyk..', '..kyyyykyyykyk..', 'k.kyyyyyyyyyyk.k', 'kkyyyyykkkkyyykk',
  '.kyyyyyykrkyyyk.', '.kyyyyyyyyyyyyk.', '.koyyoyyyyyyyok.', '.koooyyyyyyoook.', '.kooooooooooook.', '..kkkkkkkkkkkk..']
const LEGS = [['...kk......kk...', '...kkk.....kkk..'], ['.....kk..kk.....', '.....kkk.kkk....']]
const TOFU = ['..kkkkkkkkkkk', '.kwwwwwwwwwkk', 'kkkkkkkkkkksk', 'krrrrwrrrrkdk', 'kckcccccckksk'.replace('kckcccccckk', 'kckccccckck'), 'kcckccckcckdk'.replace('kdk', 'ksk'), 'kcckccckccksk', 'kccccccccc' + 'ksk', 'kccckkkccc' + 'ksk', 'kcckccckcc' + 'ksk', 'kccccccccc' + 'kk.', 'kkkkkkkkkkk..']
const CONE = ['....kk....', '...krrk...', '...krrk...', '...kwwk...', '..krrrrk..', '..kwwwwk..', '.krrrrrrk.', 'kkkkkkkkkk', 'krrrrrrrrk', 'kkkkkkkkkk']
const COIN = [['..kkkk..', '.kylyyk.', 'kyllyyok', 'kylyyyok', 'kylyyyok', 'kyyyyook', '.kyyook.', '..kkkk..'], ['...kk...', '..klyk..', '..klok..', '..klok..', '..klok..', '..klok..', '..klok..', '...kk...']]
const BIKE = ['............kkk...', '............kwwk..', '...........kkkkk..', '............krk...', 'kkkkkkkk....krrk..', 'kMMMMMMk...kkrrk..', '.krrrrrrk..krrrk..', '.krrrrrrrkkrrrrk..', 'kkrrrkkrrrrrrkkkk.', 'kMkrkMMkkkkkkMMMk.', 'kMmMkMmMk..kMmmMk.', 'kkMMkMMk...kMmmMk.', '..kkkkk.....kkkk..']
const CHEF = ['....kkkkkkkk....', '...kwwwwwwwwk...', '..kwwwwwwwwwwk..', '..kwwwwwwwwwwk..', '...kwwwwwwwwk...', '....kwwwwwwk....', '....kkkkkkkk....', '....kffffffk....', '....kkffffkk....', '....kfkffkfk....', '....kffffffk....', 'k...kkkffkkk...k', 'ek..kfkkkkfk..ke', 'ek...kffffk...ke', 'ekk.kkrrrrkk.kke', 'ekkkwwwrrwwwkkke', 'kffwwwwwwwwwwffk', 'kffwwwwwwwwwwffk', '.kkwwwwwwwwwwkk.']
const BOWL = ['......kkkkkkkk......', '....kkwwwwwwwwkk....', '..kkwwwwewwwwwwwkk..', '..kwwwwwwwwwewwwwk..', 'kkkkkkkkkkkkkkkkkkkk', 'kLLLLLLLLLLLLLLLLLLk', '.kLLLLLLLLLLLLLLLLk.', '.kggggggggggggggggk.', '..kLLLLLLLLLLLLLLk..', '...kkLLLLLLLLLLkk...', '.....kkkkkkkkkk.....']
const RICE = ['..kkkk..', '.kwwwwk.', 'kwwwewwk', 'kwwwwwwk', 'kweewwwk', '.kkkkkk.']
const LAMP = ['.....k.....', '.....k.....', '...kkkkk...', '..kooyook..', '.koyyoyyok.', '.koyyoyyok.', '.koyyoyyok.', '.koyyoyyok.', '..kooyook..', '...kkkkk...', '.....k.....']
const PAK = ['....kkkkkkkk......', '...kaabbbbbbk.....', '..kabbbbbbbbbk....', '..kbbbbbbbbbbkkk..', '..kkkkkkkkbbbbbbk.', '..kNNfffffkkkkkk..', '.kfNffffkffkfk....', '.kffffffkffkfk....', '..kffffffffffk....', '..kkffkkkkkkkk....', '...kfffkrrkfk.....', '....kffffffk......', '..kkkkkkkkkkkk....', '.kwwkoowwookwwk...', '.kwwkolooolkwwk...', '.kwwkooooookwwk...']
for (const [n, m] of Object.entries({ BOB, TOFU, CONE, BIKE, CHEF, BOWL, RICE, LAMP, PAK })) m.forEach((r, i) => { if (r.length !== m[0].length) throw new Error(`${n} row ${i}: ${r.length} vs ${m[0].length}`) })
const runBob = (x, y, u) => px(BOB, x, y, u) + `<g class="f1">${px(LEGS[0], x, y + 14 * u, u)}</g><g class="f2">${px(LEGS[1], x, y + 14 * u, u)}</g>`

const CSS = `
.f1{animation:f1 .36s steps(1) infinite}.f2{animation:f2 .36s steps(1) infinite}
@keyframes f1{0%{opacity:1}50%{opacity:0}}@keyframes f2{0%{opacity:0}50%{opacity:1}}
.c1{animation:f1 .9s steps(1) infinite}.c2{animation:f2 .9s steps(1) infinite}
.blink{animation:blink 1.2s steps(1) infinite}@keyframes blink{0%{opacity:1}60%{opacity:0}}
.still{opacity:0}
`
const wrap = (w, h, label, css, body, still = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h + 16}" width="${w}" height="${h + 16}" role="img" aria-label="${label}"><title>${label}</title><style>${CSS}${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}.f2,.c2{opacity:0}${still}}</style><g shape-rendering="crispEdges">${body}</g></svg>\n`

// ---------- hero: a cabinet whose level is the contribution year ----------
function hero() {
  const W = 1200, H = 816, u = 6, COL = 48, SX = 48, SW = 1104, SY = 180, SH = 462, FLOOR = 582, LEN = weeks.length * COL, DUR = 26
  const max = Math.max(...weeks, 1), hs = weeks.map(c => c ? Math.max(1, Math.round(Math.sqrt(c / max) * 5)) * 24 : 0)
  // props go in the middle of long quiet stretches
  const props = {}
  for (let i = 0; i < hs.length;) { let n = 0; while (i + n < hs.length && !hs[i + n]) n++; if (n >= 5) for (let k = 2; k < n - 2; k += 5) props[i + k] = Object.keys(props).length % 2 ? 'cone' : 'tofu'; i += n || 1 }
  const solid = hs.map((h, i) => props[i] === 'tofu' ? 72 : props[i] ? 60 : h)
  const BX = 420 // Bob's centre on screen
  const lift = x => { let y = 0; for (let t = -1; t <= 1; t++) solid.forEach((h, i) => { if (!h) return; const a = i * COL + t * LEN - 30, b = a + COL + 60, d = x < a ? a - x : x > b ? x - b : 0; y = Math.max(y, h - .0125 * d * d) }); return y }
  const N = 156, jump = Array.from({ length: N + 1 }, (_, i) => `${(i / N * 100).toFixed(2)}%{transform:translateY(${-Math.round(lift((BX - SX + i / N * LEN) % LEN) / u) * u}px)}`).join('')
  let css = `.world{animation:world ${DUR}s linear infinite}@keyframes world{to{transform:translateX(-${LEN}px)}}.far{animation:far ${DUR * 2}s linear infinite}@keyframes far{to{transform:translateX(-${LEN / 2}px)}}.jump{animation:jump ${DUR}s linear infinite}@keyframes jump{${jump}}`
  const level = n => hs.map((h, i) => {
    const x = SX + (i + n * weeks.length) * COL; let o = ''
    if (x > SX + LEN + SW) return ''
    for (let y = 0; y < h; y += 24) o += R(x, FLOOR - y - 24, COL, 24, 'k') + R(x + 3, FLOOR - y - 21, COL - 6, 18, y + 24 === h ? 'y' : 'p') + R(x + 3, FLOOR - y - 9, COL - 6, 6, y + 24 === h ? 'o' : 'd')
    if (h) {
      // the coin disappears when Bob reaches it, and is back for the next lap
      const pass = ((i * COL + COL / 2 - (BX - SX) - 36 + LEN) % LEN) / LEN * 100, id = `q${i}`
      if (!n) css += `.${id}{animation:${id} ${DUR}s steps(1) infinite}@keyframes ${id}{0%{opacity:1}${pass.toFixed(2)}%{opacity:0}${Math.min(99.9, pass + 18).toFixed(2)}%{opacity:1}}`
      o += `<g class="${id}"><g class="c1">${px(COIN[0], x, FLOOR - h - 72, u)}</g><g class="c2">${px(COIN[1], x, FLOOR - h - 72, u)}</g></g>`
    }
    if (props[i] === 'tofu') o += px(TOFU, x - 15, FLOOR - 72, u)
    if (props[i] === 'cone') o += px(CONE, x - 6, FLOOR - 60, u)
    return o
  }).join('')
  const ground = Array.from({ length: Math.ceil((LEN + SW) / 48) + 1 }, (_, i) => { const x = SX + i * 48; return R(x + 12, FLOOR + 30, 12, 6, 'N') + R(x + 36, FLOOR + 42, 6, 6, 'N') + R(x, FLOOR + 12, 24, 6, 'G') }).join('')
  const cloud = (x, y) => `<path fill="#fffaf0" d="M${x + 18} ${y}h54v12h24v12h18v18H${x}v-18h18z"/>`
  const hill = x => `<path fill="#3f9be6" d="M${x} ${FLOOR}v-48h24v-24h24v-24h36v-18h72v18h36v24h24v24h24v48z"/>`
  const P = LEN / 2, far = [0, 1, 2].map(k => [90, 620, 980].map((x, j) => cloud(SX + x + k * P, 372 + (j % 2) * 48)).join('') + [200, 760].map(x => hill(SX + x + k * P)).join('')).join('')
  const bulbs = Array.from({ length: 24 }, (_, i) => `<g class="${i % 2 ? 'c1' : 'c2'}">${R(42 + i * 48, 24, 12, 12, 'l')}${R(42 + i * 48, 138, 12, 12, 'l')}</g>`).join('')
  const btn = (x, y, f, d) => box(x, y + 6, 66, 54, 6, d) + box(x, y, 66, 48, 6, f) + R(x + 12, y + 12, 18, 6, 'w')
  const body = `${box(0, 0, W, H, 12, 'r')}${R(12, 168, W - 24, 12, 'd')}
${box(30, 12, 1140, 150, 6, 'B')}${Array.from({ length: 24 }, (_, i) => R(42 + i * 48, 24, 12, 12, 'b') + R(42 + i * 48, 138, 12, 12, 'b')).join('')}${bulbs}
${T("HI, I'M AKBAR", 600, 126, 72, 'y', 'middle', 'k')}
${box(SX - 18, SY - 6, SW + 36, SH + 24, 6, 'M')}<clipPath id="s"><rect x="${SX}" y="${SY + 6}" width="${SW}" height="${SH}"/></clipPath>
<g clip-path="url(#s)">${R(SX, SY, SW, SH + 12, 'a')}<g class="far">${far}</g>
<g class="world">${R(SX, FLOOR, LEN + SW + 60, 90, 'n')}${R(SX, FLOOR, LEN + SW + 60, 12, 'g')}${ground}${R(SX, FLOOR - 6, LEN + SW + 60, 6, 'k')}${level(0)}${level(1)}</g>
<g class="jump" style="transform:translateY(${-Math.round(lift(BX - SX) / u) * u}px)">${runBob(BX - 48, FLOOR - 102, u)}</g>
${T(`SCORE ${String(total).padStart(6, '0')}`, 78, 234, 32, 'w', 'start', 'k')}${T(`WEEKS ${weeks.filter(Boolean).length}/${weeks.length}`, 1122, 234, 32, 'w', 'end', 'k')}
${T('I FIND OUT HOW THINGS WORK,', 600, 300, 36, 'w', 'middle', 'k')}${T('THEN BUILD MY OWN.', 600, 348, 36, 'w', 'middle', 'k')}</g>
${box(30, 678, 1140, 120, 6, 'M')}
${box(90, 744, 108, 36, 6, 'k')}<g class="stick">${R(138, 696, 12, 54, 'e')}${box(120, 672, 48, 42, 6, 'y')}</g>
<g class="blink">${T('SELECT A GAME', 600, 756, 40, 'w', 'middle', 'k')}</g>
${btn(900, 714, 'y', 'o')}${btn(984, 696, 'g', 'G')}${btn(1068, 714, 'a', 'b')}`
  css += `.stick{transform-origin:144px 756px;animation:stick 2.6s steps(1) infinite}@keyframes stick{0%{transform:none}30%{transform:rotate(14deg)}70%{transform:rotate(-10deg)}80%{transform:rotate(14deg)}}`
  writeFileSync(at('../assets/arcade.svg'), wrap(W, H, `Akbar's arcade. A potato runs through a level built from ${total} GitHub contributions.`, css, body))
}

// ---------- game cards ----------
function card(file, { bg, color, name, lines, tag, css = '', scene, still }) {
  const W = 820, H = 560
  writeFileSync(at(`../assets/${file}.svg`), wrap(W, H, `${name}: ${lines.join(' ')}`, css, `${box(0, 0, W, H, 8, 'k')}<clipPath id="s"><rect x="16" y="16" width="788" height="368"/></clipPath><g clip-path="url(#s)">${R(16, 16, 788, 368, bg)}${scene}</g>${R(16, 384, 788, 8, color)}
${T(name, 36, 456, 44, color)}${T(lines[0], 36, 502, 24)}${T(lines[1], 36, 536, 24)}${tag === 'PLAY' || tag === 'LOOK' ? `<g class="blink"><path fill="${C[color]}" d="M654 424h8v8h8v8h8v8h-8v8h-8v8h-8z"/></g>` : ''}${T(tag, 784, 456, 24, 'w', 'end')}`, still))
}
function cards() {
  const u = 8
  card('my-bob', { bg: 'a', color: 'y', name: 'MY BOB', lines: ['A POTATO THAT LIVES', 'ON YOUR MAC DESKTOP'], tag: 'MACOS',
    css: `.hop{animation:hop 4.8s linear infinite}@keyframes hop{${[0, 1, 2, 3, 4, 3, 2, 1].map((c, i) => { const t = i * 12.5, n = [1, 2, 3, 4, 3, 2, 1, 0][i]; return `${t}%,${t + 5}%{transform:translate(${c * 96}px,0)}${t + 7.5}%{transform:translate(${Math.round((c + (n - c) * .33) * 12) * 8}px,-40px)}${t + 10}%{transform:translate(${Math.round((c + (n - c) * .66) * 12) * 8}px,-40px)}` }).join('')}100%{transform:none}}`,
    scene: `${R(16, 16, 788, 32, 'w')}${R(16, 48, 788, 8, 'k')}${R(40, 24, 16, 16, 'k')}${R(80, 28, 64, 8, 'k')}${R(160, 28, 40, 8, 'k')}${R(712, 28, 64, 8, 'k')}
${box(528, 80, 232, 128, 8, 'w')}${R(536, 104, 216, 8, 'k')}${R(544, 92, 8, 8, 'r')}${R(560, 92, 8, 8, 'y')}${R(576, 92, 8, 8, 'g')}${R(552, 128, 120, 8, 'm')}${R(552, 152, 168, 8, 'm')}${R(552, 176, 88, 8, 'm')}
${box(128, 296, 564, 120, 8, 'w')}${['r', 'y', 'g', 'b', 'p'].map((c, i) => box(160 + i * 104, 312, 80, 72, 8, c)).join('')}<g class="hop">${runBob(136, 168, u)}</g>` })

  card('wellbit', { bg: '#24493a', color: 'L', name: 'WELLBIT', lines: ['A FOOD DIARY THAT COUNTS', 'SCOOPS, NOT GRAMS'], tag: 'LOOK',
    css: `.slide{animation:slide 6s linear infinite}@keyframes slide{0%,20%,100%{transform:none}33%,53%{transform:translateX(264px)}66%,86%{transform:translateX(128px)}}.r{animation:6s linear infinite}.r0{animation-name:r0}.r1{animation-name:r1}.r2{animation-name:r2}@keyframes r0{0%{transform:translateY(-250px)}16%{transform:none;opacity:1}16.1%,100%{opacity:0}}@keyframes r1{0%,33%{transform:translateY(-250px)}49%{transform:none;opacity:1}49.1%,100%{opacity:0}}@keyframes r2{0%,66%{transform:translateY(-250px)}82%{transform:none;opacity:1}82.1%,100%{opacity:0}}`,
    still: '.r1,.r2{opacity:0}.r0{transform:translateY(-100px)}',
    scene: `${Array.from({ length: 7 }, (_, i) => R(16 + i * 120, 16, 60, 368, '#2b5646')).join('')}${R(16, 344, 788, 40, 'o')}${R(16, 336, 788, 8, 'k')}
${[80, 344, 208].map((x, i) => `<g class="r r${i}">${px(RICE, x + 48, 216, u)}</g>`).join('')}<g class="slide">${px(BOWL, 80, 248, u)}</g>${box(568, 56, 200, 128, 8, 'w')}${T('1.5', 668, 128, 48, 'k', 'middle')}${T('SCOOPS', 668, 164, 24, 'G', 'middle')}` })

  card('tofu-revenge', { bg: '#5c1a2e', color: 'r', name: 'TOFU REVENGE', lines: ['YOU ARE THE TOFU.', 'THE CHEF IS NOT HAPPY'], tag: 'PLAY',
    css: `.t{animation:t 4s linear infinite}@keyframes t{0%,40%,64%,100%{transform:none}45%{transform:translateY(-72px)}50%,55%{transform:translateY(-104px)}60%{transform:translateY(-64px)}}.w{animation:w 4s steps(1) infinite}@keyframes w{0%{opacity:0}15%{opacity:1}21%{opacity:0}27%{opacity:1}33%{opacity:0}38%{opacity:1}44%{opacity:0}}.x{animation:x 4s steps(1) infinite}@keyframes x{0%{opacity:0}47%{opacity:1}57%{opacity:0}}.h{animation:h 4s steps(1) infinite}@keyframes h{0%{transform:none}44%{transform:translateY(8px)}60%{transform:none}}`,
    still: '.w,.x{opacity:0}',
    scene: `${[96, 176, 256].map(y => R(16, y, 788, 8, '#471325')).join('')}${px(LAMP, 56, 16, u)}${px(LAMP, 408, 16, u)}<g class="h">${px(CHEF, 592, 144, u)}</g>${R(16, 288, 788, 96, 'n')}${R(16, 280, 788, 8, 'k')}${R(48, 352, 160, 8, 'N')}${R(400, 336, 240, 8, 'N')}
<g class="t">${px(TOFU, 216, 240, u)}</g><g class="w">${Array.from({ length: 12 }, (_, i) => R(152 + i * 24, 304, 16, 8, 'r')).join('')}</g><g class="x">${R(136, 296, 304, 24, 'k')}${R(144, 304, 288, 8, 'w')}</g>` })

  card('parkir-bang', { bg: 'g', color: 'p', name: 'PARKIR, BANG!', lines: ['LEARN CSS FLEXBOX BY', 'PARKING MOTORBIKES'], tag: 'PLAY',
    css: `.v{animation:v 5s cubic-bezier(.5,0,.3,1) infinite}@keyframes v{0%,24%,96%,100%{transform:none}52%,92%{transform:translateX(168px)}}.v1{animation-delay:.12s}.v0{animation-delay:.24s}.on{animation:on 5s steps(1) infinite}@keyframes on{0%{opacity:0}18%{opacity:1}94%{opacity:0}}`,
    still: '.v{transform:translateX(168px)}',
    scene: `${box(40, 40, 552, 120, 8, 'k')}${T('.parkiran {', 64, 84, 20, 'a')}${T('justify-content:', 64, 128, 20, 'w')}<g class="on">${T('end;', 400, 128, 20, 'y')}</g>${T('}', 532, 128, 20, 'a')}
${R(16, 192, 788, 16, 'G')}${R(16, 216, 624, 176, 'M')}${R(16, 208, 632, 8, 'k')}${R(640, 208, 8, 184, 'k')}${[0, 1, 2, 3].map(i => R(40 + i * 152, 224, 8, 160, 'w')).join('')}
${[0, 1, 2].map(i => `<g class="v v${i}">${px(BIKE, 24 + i * 150, 264, 8)}</g>`).join('')}${px(PAK, 656, 256, u)}` })
}
hero(); cards()
