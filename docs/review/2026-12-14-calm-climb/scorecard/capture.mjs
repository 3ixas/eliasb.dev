// Per-screen captures of the scorecard's cases, for looking at. Motion on after a slow full scroll (every scene
// assembled), then a reduced-motion set.
//   node capture.mjs --base http://127.0.0.1:3645 [--query "?v=2"] --out ../shots/<name> [--only home-1440-light] [--sets motion,reduced]
// Files: <out>/<case>/<set>-NN.jpg. 1440 at 1x, 390 at 2x with touch (as the cold read). JPEG quality 60.
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
if (!process.env.CHROME_PATH) {
  // the full Chromium draws the 3D Staff pass with these flags (#582); the headless shell falls back to the flat pass
  const dir = join(homedir(), 'Library/Caches/ms-playwright')
  const full = existsSync(dir) ? readdirSync(dir).filter((d) => /^chromium-\d/.test(d)).sort().reverse()[0] : null
  const bin = full ? ['chrome-mac-arm64', 'chrome-mac'].flatMap((d) => [join(dir, full, d, 'Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'), join(dir, full, d, 'Chromium.app/Contents/MacOS/Chromium')]).find(existsSync) : null
  if (bin) {
    process.env.CHROME_PATH = bin
    process.env.CHROME_EXTRA_ARGS = process.env.CHROME_EXTRA_ARGS ?? '--use-angle=metal --enable-gpu --ignore-gpu-blocklist'
  }
}
const { withPage, go, evaluate, sleep, viewport } = await import('./cdp.mjs')
const arg = (name, def) => {
  const i = process.argv.indexOf('--' + name)
  return i > 0 ? process.argv[i + 1] : def
}
const base = arg('base', 'http://127.0.0.1:3645').replace(/\/$/, '')
const query = arg('query', '')
const out = resolve(arg('out', join(here, '..', 'shots', 'latest')))
const only = arg('only', '')
const sets = arg('sets', 'motion,reduced').split(',')

const PAGES = [{ id: 'home', path: '/' }, { id: 'bnp', path: '/work/bnp-paribas' }]
const SIZES = [{ id: '390', w: 390, h: 844, mobile: true, dpr: 2 }, { id: '1440', w: 1440, h: 900, mobile: false, dpr: 1 }]
const cases = []
for (const p of PAGES) for (const s of SIZES) for (const t of ['light', 'dark']) cases.push({ id: `${p.id}-${s.id}-${t}`, page: p, size: s, theme: t })
const run = only ? cases.filter((c) => only.split(',').includes(c.id)) : cases

const index = []
await withPage(async (send, events) => {
  for (const c of run) {
    await viewport(send, c.size.w, c.size.h, c.size.mobile, c.size.dpr)
    for (const set of sets) {
      const reduce = set === 'reduced'
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: c.theme }, { name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' }] })
      await go(send, events, base + c.page.path + query)
      await sleep(reduce ? 2500 : 4000)
      const dir = join(out, c.id)
      mkdirSync(dir, { recursive: true })
      const shot = async (n) => {
        const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 60 })
        const f = join(dir, `${set}-${String(n).padStart(2, '0')}.jpg`)
        writeFileSync(f, Buffer.from(data, 'base64'))
        return f
      }
      // first screen as a visitor arrives
      await shot(0)
      // slow scroll down so every scene assembles, then back to the top
      await evaluate(send, `(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)); for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 4) { scrollTo(0, y); await s(${reduce ? 80 : 250}) } scrollTo(0, document.documentElement.scrollHeight); await s(1500); scrollTo(0, 0); await s(800) })()`)
      const H = await evaluate(send, 'document.documentElement.scrollHeight')
      let n = 1
      for (let y = 0; y < H; y += c.size.h) {
        await evaluate(send, `scrollTo(0, ${Math.min(y, H - c.size.h)})`)
        await sleep(reduce ? 500 : 1300)
        await shot(n++)
      }
      index.push(`${c.id} ${set}: ${n} files, page ${H}px`)
      console.log(index[index.length - 1])
    }
  }
})
writeFileSync(join(out, 'INDEX.txt'), `${base}${query}\n${new Date().toISOString()}\n${process.env.CHROME_PATH}\n${index.join('\n')}\n`)
