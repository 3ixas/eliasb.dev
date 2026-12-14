// Headless Chromium over the DevTools pipe. Copied from the taste probe (probe-eliasb/cdp.mjs, from skill/measure.mjs);
// changed only to record console and log entries with their level, and to take extra flags from CHROME_EXTRA_ARGS.
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { dirname, extname, join, resolve } from 'node:path'
function findChrome() {
  const home = homedir()
  const win = [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA].filter(Boolean)
  const cached = (dir, match, tail) => {
    try {
      return readdirSync(dir).filter((d) => match.test(d)).sort().reverse().map((d) => join(dir, d, ...tail))
    } catch {
      return []
    }
  }
  const candidates = [
    process.env.CHROME_PATH,
    ...['Google Chrome', 'Chromium', 'Microsoft Edge', 'Brave Browser', 'Google Chrome Canary'].flatMap((n) => [`/Applications/${n}.app/Contents/MacOS/${n}`, `${home}/Applications/${n}.app/Contents/MacOS/${n}`]),
    ...['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'brave-browser'].flatMap((n) => [`/usr/bin/${n}`, `/snap/bin/${n}`, `/usr/local/bin/${n}`]),
    ...win.flatMap((d) => [join(d, 'Google/Chrome/Application/chrome.exe'), join(d, 'Microsoft/Edge/Application/msedge.exe'), join(d, 'BraveSoftware/Brave-Browser/Application/brave.exe')]),
    ...cached(join(home, 'Library/Caches/ms-playwright'), /^chromium-\d/, ['chrome-mac/Chromium.app/Contents/MacOS/Chromium']),
    ...cached(join(home, 'Library/Caches/ms-playwright'), /^chromium-\d/, ['chrome-mac-arm64/Chromium.app/Contents/MacOS/Chromium']),
    ...cached(join(home, '.cache/ms-playwright'), /^chromium-\d/, ['chrome-linux/chrome']),
    ...cached(join(process.env.LOCALAPPDATA ?? home, 'ms-playwright'), /^chromium-\d/, ['chrome-win/chrome.exe']),
  ]
  return candidates.find((p) => p && existsSync(p)) ?? null
}

async function withPage(fn) {
  const chrome = findChrome()
  if (!chrome) throw new Error('No Chrome, Chromium, Edge or Brave found. Install one, or set CHROME_PATH to its binary.')
  const profile = mkdtempSync(join(tmpdir(), 'taste-'))
  const browser = spawn(chrome, ['--headless=new', '--use-mock-keychain', '--password-store=basic', `--user-data-dir=${profile}`, '--remote-debugging-pipe', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--hide-scrollbars', '--mute-audio', ...(process.env.CHROME_EXTRA_ARGS || '').split(' ').filter(Boolean), 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] })
  const input = browser.stdio[3]
  const output = browser.stdio[4]
  const pending = new Map()
  const waiters = new Map()
  const errors = []
  let id = 0
  let buf = []
  output.on('data', (chunk) => {
    let from = 0
    for (let at = chunk.indexOf(0); at >= 0; at = chunk.indexOf(0, from)) {
      buf.push(chunk.subarray(from, at))
      const msg = JSON.parse(Buffer.concat(buf).toString('utf8'))
      buf = []
      from = at + 1
      if (msg.method === 'Runtime.exceptionThrown') errors.push({ level: 'exception', text: String(msg.params?.exceptionDetails?.exception?.description ?? msg.params?.exceptionDetails?.text).split('\n')[0] })
      if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning', 'assert'].includes(msg.params?.type)) errors.push({ level: msg.params.type, text: (msg.params.args ?? []).map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300) })
      if (msg.method === 'Log.entryAdded' && ['error', 'warning'].includes(msg.params?.entry?.level)) errors.push({ level: 'log-' + msg.params.entry.level, text: (msg.params.entry.text + ' ' + (msg.params.entry.url ?? '')).slice(0, 300) })
      if (msg.method) {
        const w = waiters.get(msg.method)
        if (w) {
          waiters.delete(msg.method)
          w.forEach((f) => f())
        }
      }
      const p = msg.id === undefined ? undefined : pending.get(msg.id)
      if (!p) continue
      pending.delete(msg.id)
      if (msg.error) p.fail(new Error(msg.error.message))
      else p.ok(msg.result ?? {})
    }
    buf.push(chunk.subarray(from))
  })
  let session
  const raw = (method, params = {}, sessionId) =>
    new Promise((ok, fail) => {
      pending.set(++id, { ok, fail })
      input.write(JSON.stringify({ id, method, params, sessionId }) + '\0')
    })
  const send = (method, params = {}) => raw(method, params, session)
  const events = (method) => new Promise((ok) => waiters.set(method, [...(waiters.get(method) ?? []), ok]))
  try {
    const { targetId } = await raw('Target.createTarget', { url: 'about:blank' })
    session = (await raw('Target.attachToTarget', { targetId, flatten: true })).sessionId
    await send('Page.enable')
    await send('Runtime.enable')
    await send('Log.enable')
    return await fn(send, events, errors)
  } finally {
    browser.kill()
    await new Promise((r) => setTimeout(r, 300))
    try {
      rmSync(profile, { recursive: true, force: true })
    } catch {}
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const timeout =(p, ms) => Promise.race([p, sleep(ms).then(() => undefined)])

async function go(send, events, url) {
  const loaded = events('Page.loadEventFired')
  await send('Page.navigate', { url })
  await timeout(loaded, 30_000)
}

async function evaluate(send, expression) {
  const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
  return r.result.value
}

const viewport = (send, width, height, mobile = false, dpr = 1) =>
  Promise.all([
    send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile }),
    send('Emulation.setTouchEmulationEnabled', { enabled: mobile }),
    send('Emulation.setUserAgentOverride', {
      userAgent: mobile
        ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
        : 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    }),
  ])
const SETTLE = `(async () => {
  const s = (ms) => new Promise((r) => setTimeout(r, ms))
  const H = () => document.documentElement.scrollHeight
  for (let y = 0; y < Math.min(H(), 20000); y += innerHeight * 0.8) { scrollTo(0, y); await s(160) }
  scrollTo(0, 0); await s(600)
  return Math.min(H(), 20000)
})()`
export { withPage, go, evaluate, sleep, viewport, SETTLE }
