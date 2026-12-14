// The calm scorecard: eight measures on the ground of two pages, two sizes, two themes. Frozen; see README.md.
//   node scorecard.mjs --base http://127.0.0.1:3645 [--query "?v=2"] [--out results/<name>] [--only home-1440-light,bnp-390-dark]
// Writes <out>/results.json (raw) and <out>/scorecard.md (the table). One headless browser, cases run one after another.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
if (!process.env.CHROME_PATH) {
  const dir = join(homedir(), 'Library/Caches/ms-playwright')
  const shell = existsSync(dir) ? readdirSync(dir).filter((d) => /^chromium_headless_shell-\d/.test(d)).sort().reverse()[0] : null
  const bin = shell ? ['chrome-headless-shell-mac-arm64', 'chrome-headless-shell-mac-x64'].map((d) => join(dir, shell, d, 'chrome-headless-shell')).find(existsSync) : null
  if (bin) process.env.CHROME_PATH = bin
}
const { withPage, go, evaluate, sleep, viewport } = await import('./cdp.mjs')

const arg = (name, def) => {
  const i = process.argv.indexOf('--' + name)
  return i > 0 ? process.argv[i + 1] : def
}
const base = arg('base', 'http://127.0.0.1:3645').replace(/\/$/, '')
const query = arg('query', '')
const out = resolve(arg('out', join(here, 'results', 'latest')))
const only = arg('only', '')

// ---- Frozen cases ----
export const PAGES = [
  { id: 'home', path: '/' },
  { id: 'bnp', path: '/work/bnp-paribas' },
]
export const SIZES = [
  { id: '390', w: 390, h: 844, mobile: true, dpr: 1 },
  { id: '1440', w: 1440, h: 900, mobile: false, dpr: 1 },
]
export const THEMES = ['light', 'dark']
const DARK_PAGE = '#0d0d0f'
const PAGE_LIGHT = '#eeede9'

const cases = []
for (const p of PAGES) for (const s of SIZES) for (const t of THEMES) cases.push({ id: `${p.id}-${s.id}-${t}`, page: p, size: s, theme: t })
const run = only ? cases.filter((c) => only.split(',').includes(c.id)) : cases

const pageJs = readFileSync(join(here, 'page.js'), 'utf8')
const url = (c) => base + c.page.path + query
// next dev only: the Speed Insights debug script is refused by the CSP; production loads script.js. Listed, not gated.
const DEV_ONLY = /speed-insights\/script\.debug\.js/
const DEV_NOISE = /\[HMR\]|\[Fast Refresh\]|Download the React DevTools|React DevTools|turbopack-hmr|webpack-hmr|\[next-devtools\]/i

const media = (send, theme, reduce) => send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }, { name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }] })

async function settle(send, slow = 220) {
  await evaluate(
    send,
    `(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)); const H = () => document.documentElement.scrollHeight;
      for (let y = 0; y < H(); y += innerHeight * 0.5) { scrollTo(0, y); await s(${slow}) }
      scrollTo(0, H()); await s(500); scrollTo(0, 0); await s(700) })()`,
  )
}

const raw = {}
await withPage(async (send, events, errors) => {
  await send('Page.addScriptToEvaluateOnNewDocument', { source: pageJs })
  for (const c of run) {
    const t0 = Date.now()
    await viewport(send, c.size.w, c.size.h, c.size.mobile, c.size.dpr)
    // Pass 1: reduced motion. Everything at its end state; styles, inks, edges, geometry are read here.
    await media(send, c.theme, true)
    await go(send, events, url(c))
    await sleep(2500)
    await settle(send, 160)
    const tokR = await evaluate(send, '__sc.tokens()')
    const st = await evaluate(send, '__sc.static()')
    const reducedText = await evaluate(send, '__sc.textPaths()')
    // Pass 2: motion on. Load motion, then a steady scroll in thirds of a screen with no pointer input.
    const errStart = errors.length
    await media(send, c.theme, false)
    await go(send, events, url(c))
    await sleep(3400)
    const tokM = await evaluate(send, '__sc.tokens()')
    const loadMoves = await evaluate(send, '__scLoad()')
    const H = await evaluate(send, 'document.documentElement.scrollHeight')
    const vh = c.size.h
    const series = new Map() // path -> Set of states seen while in the viewport
    const maxOp = new Map()
    const header = []
    const record = (s) => {
      for (const [k, v] of Object.entries(s)) {
        const e = series.get(k) || new Set()
        e.add(v)
        series.set(k, e)
      }
    }
    const opRecord = (o) => {
      for (const [k, v] of Object.entries(o)) maxOp.set(k, Math.max(maxOp.get(k) ?? 0, v))
    }
    // the first screen is already settled from load: sample it as the baseline
    record(await evaluate(send, '__sc.sample()'))
    opRecord(await evaluate(send, '__sc.textOpacity()'))
    const step = Math.round(vh / 3)
    const asmDown = new Map() // y -> { path: --a }
    const ys = []
    for (let y = step; y <= H + step; y += step) {
      await evaluate(send, `scrollTo(0, ${Math.min(y, H)})`)
      await sleep(70)
      record(await evaluate(send, '__sc.sample()'))
      await sleep(650)
      record(await evaluate(send, '__sc.sample()'))
      opRecord(await evaluate(send, '__sc.textOpacity()'))
      ys.push(Math.min(y, H))
      asmDown.set(Math.min(y, H), await evaluate(send, '__sc.assembly()'))
      header.push(await evaluate(send, `(() => { const b = document.querySelector('.site-header__bar') || document.querySelector('header.site-header'); if (!b) return ''; const cs = getComputedStyle(b); return 'bar opacity ' + cs.opacity + ', transform ' + cs.transform })()`))
      if (y >= H) break
    }
    // scroll back up one screen: does the header return?
    await evaluate(send, `scrollBy(0, -${vh})`)
    await sleep(800)
    record(await evaluate(send, '__sc.sample()'))
    const headerAfterUp = await evaluate(send, `(() => { const b = document.querySelector('.site-header__bar') || document.querySelector('header.site-header'); if (!b) return ''; const cs = getComputedStyle(b); return 'bar opacity ' + cs.opacity + ', transform ' + cs.transform })()`)
    // the way back up, at the same positions: does every assembly come apart again where it was apart on the way down?
    const asmUp = new Map()
    for (const y of [...ys].reverse()) {
      await evaluate(send, `scrollTo(0, ${y})`)
      await sleep(720)
      asmUp.set(y, await evaluate(send, '__sc.assembly()'))
    }
    const asmPaths = new Set([...asmDown.values()].flatMap((m) => Object.keys(m)))
    const assembly = [...asmPaths].map((p) => {
      const down = ys.map((y) => asmDown.get(y)[p] ?? 1)
      const up = ys.map((y) => asmUp.get(y)?.[p] ?? 1)
      const moves = Math.max(...down) - Math.min(...down) > 0.2
      const misses = ys.filter((y, i) => Math.abs(down[i] - up[i]) > 0.05).length
      return { path: p, moves, reverses: moves && misses === 0, misses, minUp: Math.min(...up) }
    })
    const pictures = await evaluate(send, '__sc.pictures()')
    const Hmotion = await evaluate(send, 'document.documentElement.scrollHeight')
    const overflowMotion = await evaluate(send, '({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth })')
    const moverPaths = [...series].filter(([, v]) => v.size > 1).map(([k]) => k)
    const desc = await evaluate(send, `__sc.describe(${JSON.stringify([...moverPaths, ...loadMoves.map((m) => m.path)])})`)
    const stuck = Object.entries(reducedText)
      .filter(([p]) => (maxOp.get(p) ?? -1) <= 0.05)
      .map(([p, s]) => ({ sel: s, maxOpacity: maxOp.get(p) ?? null }))
    const errs = errors.slice(errStart).filter((e) => !DEV_NOISE.test(e.text))
    raw[c.id] = {
      case: c.id,
      url: url(c),
      tokens: { reduced: tokR, motion: tokM },
      static: st,
      length: { reducedScreens: Math.round((st.H / vh) * 100) / 100, motionScreens: Math.round((Hmotion / vh) * 100) / 100, reducedH: st.H, motionH: Hmotion },
      overflowMotion,
      assembly,
      pictures,
      movers: moverPaths.map((p) => ({ path: p, ...desc[p], states: series.get(p).size })),
      header: { steps: [...new Set(header)], afterUp: headerAfterUp },
      loadMoves: loadMoves.map((m) => ({ ...m, ...desc[m.path] })),
      stuck,
      errors: errs,
      seconds: Math.round((Date.now() - t0) / 1000),
    }
    console.log(c.id, 'done in', raw[c.id].seconds, 's', 'page', tokR.page, '/', tokM.page)
  }
})

// ---- Scoring ----
const STEP_NAMES = (sizes) => {
  // title + section heading: any two sizes above 19; prose = 19; interface 15-16; small 13-14
  const above = sizes.filter((s) => s > 19)
  const bad = []
  if (above.length > 2) bad.push(`${above.length} sizes above prose (${above.join(', ')})`)
  if (!sizes.includes(19)) bad.push('no 19 px prose step')
  const iface = sizes.filter((s) => s >= 15 && s <= 16)
  const small = sizes.filter((s) => s >= 13 && s <= 14)
  if (iface.length > 1) bad.push(`interface step has ${iface.length} sizes (${iface.join(', ')})`)
  if (small.length > 1) bad.push(`small step has ${small.length} sizes (${small.join(', ')})`)
  const off = sizes.filter((s) => !(s > 19 || s === 19 || (s >= 15 && s <= 16) || (s >= 13 && s <= 14)))
  if (off.length) bad.push(`off-step sizes ${off.join(', ')}`)
  return bad
}
const median = (a) => {
  if (!a.length) return 0
  const s = [...a].sort((x, y) => x - y)
  const m = Math.floor(s.length / 2)
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

const score = {}
const unionBy = {}
for (const [id, r] of Object.entries(raw)) {
  const [, sz, th] = id.split('-')
  const g = r.static.texts.filter((t) => t.ground)
  const k = sz + '-' + th
  unionBy[k] = unionBy[k] || { sizes: new Map(), families: new Set() }
  for (const t of g) {
    const e = unionBy[k].sizes.get(t.size) || []
    if (e.length < 4) e.push(`${id.split('-')[0]}: ${t.sel} "${t.text.slice(0, 24)}" (${t.family})`)
    unionBy[k].sizes.set(t.size, e)
    unionBy[k].families.add(t.family)
  }
}

for (const [id, r] of Object.entries(raw)) {
  const [pg, sz, th] = id.split('-')
  const vh = r.static.vh
  const texts = r.static.texts
  const g = texts.filter((t) => t.ground)
  const s = {}

  // 1 Steps
  const u = unionBy[sz + '-' + th]
  const usizes = [...u.sizes.keys()].sort((a, b) => b - a)
  const fam = [...u.families]
  const hasN = fam.some((f) => /newsreader/i.test(f))
  const hasI = fam.some((f) => /instrument/i.test(f))
  const screens = []
  for (let y = 0; y < r.static.H; y += vh) {
    const inView = g.filter((t) => t.bottom > y && t.top < y + vh)
    screens.push([...new Set(inView.map((t) => t.size))].sort((a, b) => b - a))
  }
  const perScreenMax = Math.max(0, ...screens.map((x) => x.length))
  const stepBad = STEP_NAMES(usizes)
  s.steps = {
    met: usizes.length <= 5 && !stepBad.length && perScreenMax <= 4 && hasN && hasI,
    number: `${usizes.length} sizes (both pages); max ${perScreenMax} per screen`,
    sizes: usizes,
    problems: [...stepBad, ...(usizes.length > 5 ? [`${usizes.length} sizes > 5`] : []), ...(perScreenMax > 4 ? [`${perScreenMax} sizes on one screen of ${id}`] : []), ...(!hasN ? ['no Newsreader'] : []), ...(!hasI ? ['no Instrument Sans'] : [])],
    whoAtSize: Object.fromEntries(usizes.map((z) => [z, u.sizes.get(z)])),
    perScreen: screens.map((x) => x.join('/')),
    families: fam,
  }

  // 2 Cobalt
  const cob = r.static.surfaces.cobalt
  const offCob = cob.filter((c) => !c.pressable && !c.currentLine)
  s.cobalt = { met: offCob.length === 0, number: offCob.length, others: offCob, allowed: cob.length - offCob.length }

  // 3 Inks
  const inkMap = new Map()
  let tot = 0
  for (const t of g) {
    const e = inkMap.get(t.ink) || { ink: t.ink, chars: 0, minContrast: Infinity, failing: [], sample: t.sel }
    e.chars += t.chars
    tot += t.chars
    if (t.contrast < e.minContrast) e.minContrast = t.contrast
    if (t.contrast < t.need) e.failing.push(`${t.sel} "${t.text.slice(0, 20)}" ${t.contrast}:1 on ${t.backdrop} (needs ${t.need})`)
    inkMap.set(t.ink, e)
  }
  const pageBg = r.tokens.reduced.page
  const inks = [...inkMap.values()].map((e) => ({ ...e, share: Math.round((e.chars / tot) * 1000) / 10, failing: e.failing.slice(0, 5), failingCount: e.failing.length }))
  // rank by contrast against the page colour: darkest first
  const pageRgb = pageBg.match(/[0-9a-f]{2}/gi).map((h) => parseInt(h, 16))
  const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  const L = (p) => 0.2126 * lin(p[0]) + 0.7152 * lin(p[1]) + 0.0722 * lin(p[2])
  const inkRgb = (k) => {
    const p = k.slice(1, 7).match(/../g).map((h) => parseInt(h, 16))
    const a = k.includes('@') ? parseInt(k.split('@')[1]) / 100 : 1
    return p.map((x, i) => x * a + pageRgb[i] * (1 - a))
  }
  const vsPage = (k) => {
    const [x, y] = [L(inkRgb(k)), L(pageRgb)].sort((a, b) => b - a)
    return (x + 0.05) / (y + 0.05)
  }
  inks.sort((a, b) => vsPage(b.ink) - vsPage(a.ink))
  const darkest = inks[0]?.ink
  const muted = inks[inks.length - 1]?.ink
  const job = (t) => (t.heading || t.link || t.name ? 'name/link' : t.size <= 14 ? 'label' : 'prose')
  const viol = []
  for (const t of g) {
    const j = job(t)
    const want = j === 'name/link' ? t.ink === darkest : j === 'label' ? t.ink === muted : inks.length >= 3 ? t.ink !== darkest && t.ink !== muted : true
    if (!want) viol.push(`${j}: ${t.sel} "${t.text.slice(0, 22)}" in ${t.ink}`)
  }
  const aaFail = inks.reduce((n, e) => n + e.failingCount, 0)
  s.inks = { met: inks.length === 3 && aaFail === 0 && viol.length === 0, number: `${inks.length} inks; ${aaFail} AA fails; ${viol.length} job violations`, inks: inks.map((e) => ({ ink: e.ink, share: e.share, minContrast: e.minContrast, vsPage: Math.round(vsPage(e.ink) * 100) / 100, sample: e.sample, failing: e.failing, failingCount: e.failingCount })), jobViolations: viol.length, violationExamples: viol.slice(0, 8) }

  // 4 Heading gap, 5 Inside gaps
  const geo = r.static.geometry
  const sectionGaps = geo.filter((h) => h.sectionGapBefore != null).map((h) => ({ before: h.heading, gap: h.sectionGapBefore, after: geo[geo.indexOf(h) - 1].lastContent }))
  const minSection = sectionGaps.length ? Math.min(...sectionGaps.map((x) => x.gap)) : null
  const hg = geo.map((h) => ({ heading: h.heading, gap: h.headingGap, next: h.nextContent }))
  const hgBad = hg.filter((h) => h.gap == null || minSection == null || h.gap > 0.25 * minSection)
  s.headingGap = { met: hgBad.length === 0 && minSection != null, number: `max ${Math.max(...hg.map((h) => h.gap ?? Infinity))} vs section ${minSection} (limit ${minSection == null ? '-' : Math.round(0.25 * minSection * 10) / 10})`, headingGaps: hg, sectionGaps }
  const ins = geo.filter((h) => h.largestInside).map((h) => ({ heading: h.heading, ...h.largestInside }))
  const largest = ins.sort((a, b) => b.gap - a.gap)[0] || null
  const is1440 = sz === '1440'
  const sec120 = !is1440 || sectionGaps.every((x) => Math.abs(x.gap - 120) <= 2)
  s.insideGaps = {
    met: minSection != null && (!largest || minSection >= 2 * largest.gap) && sec120,
    number: `section ${minSection} / largest inside ${largest ? largest.gap : 0} = ${largest && largest.gap ? Math.round((minSection / largest.gap) * 100) / 100 : '∞'}×${is1440 ? `; section gaps ${sectionGaps.map((x) => x.gap).join(', ')} vs 120±2` : ''}`,
    largest,
    perSection: ins,
    sectionGaps,
  }

  // 6 Edges
  const su = r.static.surfaces
  const fieldBad = su.fieldEdges.filter((f) => f.border !== 'none' || f.boxShadow !== 'none')
  const oneBorder = su.borders.length === 0 || (su.borders.length === 1 && /^1px solid /.test(su.borders[0].value))
  s.edges = {
    met: oneBorder && su.shadows.length <= 1 && fieldBad.length === 0 && su.radii.length <= 3,
    number: `${su.borders.length} borders, ${su.shadows.length} shadows, ${su.radii.length} radii, ${fieldBad.length}/${su.fieldEdges.length} fields edged`,
    borders: su.borders,
    shadows: su.shadows,
    radii: su.radii,
    radiiPainted: su.radiiVisible.map((x) => x.value),
    dropShadows: su.dropShadows,
    fieldEdges: su.fieldEdges,
  }

  // 7 Rules
  // a row rule is a repeated top or bottom border that is not part of a full box (boxed chips and keys are frames, judged by Edges); boxed runs are reported for information
  const proper = su.rules.filter((x) => !x.box)
  s.rules = { met: su.hrs.length === 0 && proper.length === 0, number: `${su.hrs.length + proper.length} (with boxed runs ${su.hrs.length + su.rules.length})`, hrs: su.hrs, runs: su.rules }

  // 8 Stillness
  const byPart = {}
  for (const m of r.movers) (byPart[m.part] = byPart[m.part] || []).push(`${m.sel}${m.text ? ' "' + m.text + '"' : ''}`)
  const loadParts = {}
  for (const m of r.loadMoves) (loadParts[m.part || 'other'] = loadParts[m.part || 'other'] || []).push(`${m.sel || m.path}${m.text ? ' "' + m.text + '"' : ''}`)
  s.stillness = {
    met: r.movers.length === 0,
    number: r.movers.length,
    byPart: Object.fromEntries(Object.entries(byPart).map(([k, v]) => [k, { n: v.length, examples: v.slice(0, 6) }])),
    header: r.header,
    onLoad: Object.fromEntries(Object.entries(loadParts).map(([k, v]) => [k, { n: v.length, examples: v.slice(0, 6) }])),
  }

  // Assembly reverses (Elias, checkpoint 1): reported beside the eight, held like a gate from round 2
  const asm = r.assembly || []
  const moving = asm.filter((a) => a.moves)
  s.assembly = { met: moving.length > 0 && moving.every((a) => a.reverses), moving: moving.length, reversing: moving.filter((a) => a.reverses).length, oneWay: moving.filter((a) => !a.reverses).map((a) => `${a.path} (${a.misses} positions)`), pictures: r.pictures || [] }

  // Report-only
  const lefts = []
  for (let y = 0; y < r.static.H; y += vh) {
    const inView = g.filter((t) => t.block.bottom > y && t.block.top < y + vh)
    lefts.push(new Set(inView.map((t) => Math.round(t.block.left / 4) * 4)).size)
  }
  s.report = { length: r.length, leftEdges: { median: median(lefts), max: Math.max(0, ...lefts), perScreen: lefts } }

  // Gates
  const small = texts.filter((t) => t.rawSize < 13 - 0.01)
  const themeOk = th === 'dark' ? r.tokens.reduced.page === DARK_PAGE && r.tokens.motion.page === DARK_PAGE : r.tokens.reduced.page === PAGE_LIGHT && r.tokens.motion.page === PAGE_LIGHT
  const devOnly = r.errors.filter((e) => DEV_ONLY.test(e.text))
  const errorLevel = r.errors.filter((e) => /exception|error|assert/.test(e.level) && !devOnly.includes(e))
  s.gates = {
    theme: { ok: themeOk, page: r.tokens.reduced.page },
    overflow: { ok: r.static.overflow.scrollWidth <= r.static.overflow.clientWidth && r.overflowMotion.scrollWidth <= r.overflowMotion.clientWidth, ...r.static.overflow, motion: r.overflowMotion },
    consoleErrors: { ok: errorLevel.length === 0, errors: errorLevel, warnings: r.errors.length - errorLevel.length, warningSamples: r.errors.filter((e) => !errorLevel.includes(e) && !devOnly.includes(e)).slice(0, 5), devOnly: devOnly.map((e) => e.text.slice(0, 120)) },
    stuckHidden: { ok: r.stuck.length === 0, n: r.stuck.length, examples: r.stuck.slice(0, 10) },
    under13: { ok: small.length === 0, n: small.length, examples: small.slice(0, 12).map((t) => `${t.ground ? 'ground' : 'exempt'}${t.ariaHidden ? ' aria-hidden' : ''}: ${t.sel} "${t.text.slice(0, 20)}" ${t.rawSize}px`) },
    contrastAA: { ok: aaFail === 0, fails: inks.flatMap((e) => e.failing).slice(0, 10), n: aaFail },
  }
  score[id] = s
}

mkdirSync(out, { recursive: true })
writeFileSync(join(out, 'results.json'), JSON.stringify({ base, query, when: new Date().toISOString(), cases: run.map((c) => c.id), score, raw }, null, 1))

// ---- Table ----
const ids = run.map((c) => c.id)
const M = ['steps', 'cobalt', 'inks', 'headingGap', 'insideGaps', 'edges', 'rules', 'stillness']
const label = { steps: 'Steps', cobalt: 'Cobalt', inks: 'Inks', headingGap: 'Heading gap', insideGaps: 'Inside gaps', edges: 'Edges', rules: 'Rules', stillness: 'Stillness' }
let md = `# Calm scorecard\n\nBase \`${base}\`${query ? `, query \`${query}\`` : ''}, ${new Date().toISOString()}.\n\n| Measure | ${ids.join(' | ')} |\n|---|${ids.map(() => '---').join('|')}|\n`
for (const m of M) md += `| ${label[m]} | ${ids.map((i) => (score[i][m].met ? '**met** ' : 'unmet ') + String(score[i][m].number).replace(/\|/g, '/')).join(' | ')} |\n`
md += `| Met | ${ids.map((i) => M.filter((m) => score[i][m].met).length + '/8').join(' | ')} |\n`
md += `\n## Report only\n\n| | ${ids.join(' | ')} |\n|---|${ids.map(() => '---').join('|')}|\n`
md += `| Length, motion (screens) | ${ids.map((i) => score[i].report.length.motionScreens).join(' | ')} |\n`
md += `| Length, reduced (screens) | ${ids.map((i) => score[i].report.length.reducedScreens).join(' | ')} |\n`
md += `| Left edges per screen, median / max | ${ids.map((i) => score[i].report.leftEdges.median + ' / ' + score[i].report.leftEdges.max).join(' | ')} |\n`
md += `| Assembly reverses (moving / reversing) | ${ids.map((i) => (score[i].assembly.met ? 'met ' : 'NOT ') + score[i].assembly.moving + ' / ' + score[i].assembly.reversing).join(' | ')} |\n`
md += `\n## Gates\n\n| | ${ids.join(' | ')} |\n|---|${ids.map(() => '---').join('|')}|\n`
for (const gk of ['theme', 'overflow', 'consoleErrors', 'stuckHidden', 'under13', 'contrastAA']) md += `| ${gk} | ${ids.map((i) => { const x = score[i].gates[gk]; return (x.ok ? 'ok' : 'FAIL') + (x.n ? ' (' + x.n + ')' : x.errors?.length ? ' (' + x.errors.length + ')' : '') }).join(' | ')} |\n`
md += '\n## Detail\n'
for (const i of ids) {
  const s = score[i]
  md += `\n### ${i}\n\n`
  md += `- **Steps**: sizes ${s.steps.sizes.join(', ')}; families ${s.steps.families.join(', ')}; per screen ${s.steps.perScreen.join(' · ')}${s.steps.problems.length ? '; problems: ' + s.steps.problems.join('; ') : ''}\n`
  for (const [z, w] of Object.entries(s.steps.whoAtSize).sort((a, b) => b[0] - a[0])) md += `  - ${z} px: ${w.join(' · ')}\n`
  md += `- **Cobalt**: ${s.cobalt.number} off-control (${s.cobalt.allowed} allowed)${s.cobalt.others.length ? ': ' + s.cobalt.others.slice(0, 8).map((c) => `${c.sel} ${c.prop}${c.text ? ' "' + c.text.slice(0, 24) + '"' : ''}`).join('; ') : ''}\n`
  md += `- **Inks**: ${s.inks.inks.map((e) => `${e.ink} ${e.share}% (min ${e.minContrast}:1${e.failingCount ? ', ' + e.failingCount + ' fail' : ''}; e.g. ${e.sample})`).join(' · ')}; ${s.inks.jobViolations} job violations${s.inks.violationExamples.length ? ': ' + s.inks.violationExamples.slice(0, 5).join('; ') : ''}\n`
  md += `- **Heading gap**: ${s.headingGap.headingGaps.map((h) => `${h.heading} ${h.gap}`).join(', ')}; section gaps ${s.headingGap.sectionGaps.map((x) => `${x.gap} (before ${x.before})`).join(', ')}\n`
  md += `- **Inside gaps**: ${s.insideGaps.perSection.map((x) => `${x.heading}: ${x.gap} (${x.above} → ${x.below})`).join('; ')}\n`
  md += `- **Edges**: borders ${s.edges.borders.map((b) => `${b.value} ×${b.n} [${b.sels.slice(0, 2).join(', ')}]`).join('; ') || 'none'}; shadows ${s.edges.shadows.map((b) => `${b.value} ×${b.n} [${b.sels.slice(0, 2).join(', ')}]`).join('; ') || 'none'}; radii ${s.edges.radii.map((b) => `${b.value} ×${b.n}`).join(', ') || 'none'} (painted: ${s.edges.radiiPainted.join(', ') || 'none'}); fields ${s.edges.fieldEdges.map((f) => `${f.sel}: border ${f.border}, shadow ${f.boxShadow.slice(0, 60)}`).join('; ')}\n`
  md += `- **Rules**: ${s.rules.hrs.length} hr; runs ${s.rules.runs.map((x) => `${x.parent} ${x.side} ×${x.siblings} (${x.rel}, ${x.value})`).join('; ') || 'none'}\n`
  md += `- **Stillness**: ${Object.entries(s.stillness.byPart).map(([k, v]) => `${k} ${v.n} [${v.examples.slice(0, 3).join(', ')}]`).join('; ') || 'none'}; header states while scrolling ${s.stillness.header.steps.length}, after scrolling up ${s.stillness.header.afterUp}\n`
  md += `- **Assembly**: ${s.assembly.moving} moving, ${s.assembly.reversing} reversing${s.assembly.oneWay.length ? '; one way: ' + s.assembly.oneWay.slice(0, 6).join('; ') : ''}; data-picture: ${s.assembly.pictures.map((x) => x.sel.split('/').slice(-2).join('/') + ' (' + x.text + ' chars)').join(', ') || 'none'}\n`
  md += `- **On load (unscored)**: ${Object.entries(s.stillness.onLoad).map(([k, v]) => `${k} ${v.n} [${v.examples.slice(0, 3).join(', ')}]`).join('; ') || 'nothing'}\n`
  const gt = s.gates
  md += `- **Gates**: theme ${gt.theme.page}; overflow ${gt.overflow.scrollWidth}/${gt.overflow.clientWidth}; console ${gt.consoleErrors.errors.map((e) => e.level + ': ' + e.text.slice(0, 120)).join(' | ') || 'clean'} (${gt.consoleErrors.warnings} warnings); stuck ${gt.stuckHidden.examples.map((x) => x.sel).join(', ') || 'none'}; under 13 px ${gt.under13.examples.join('; ') || 'none'}; AA ${gt.contrastAA.fails.join('; ') || 'all pass'}\n`
}
writeFileSync(join(out, 'scorecard.md'), md)
console.log('wrote', join(out, 'scorecard.md'))
