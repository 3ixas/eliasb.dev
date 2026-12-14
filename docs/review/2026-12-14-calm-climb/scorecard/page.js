// In-page half of the calm scorecard. Injected before any page script runs (Page.addScriptToEvaluateOnNewDocument);
// it only defines window.__sc and starts the load-motion recorder. scorecard.mjs calls __sc.static(), __sc.sample()
// and __sc.textOpacity(). Every selector that decides "ground" is in EXEMPT_* below and named in README.md.
;(() => {
  // Inside these boxes nothing counts; the box itself does (its border, box-shadow, radius, motion, geometry).
  // Picture fields, and the Staff pass's rail (the stage its card, lanyard and 3D canvas hang in).
  const FIELD = '.plate__pic, .field, .next-panel, .lanyard, .pass-rail, [data-picture]'
  const PICTURE = '.plate__pic, .field, .next-panel, [data-picture]' // [data-picture] marks a picture a variant adds (the strands, Off the clock, a stage), reported by name and text length so it cannot hide ground; the fields whose own border and box-shadow must be none (the next panel is a block in its subject's own colour, so a field)
  // These count nowhere, own box included: the pass itself, objects, drawn backs, Say hello's drawn objects.
  const WHOLE = '.pass, .handle, .under, .say-hello__object'
  const PRESS = 'a[href], button, [role="button"], [role="link"], [role="switch"], input, summary'
  const CURRENT_LINE = '.section-heading__mark' // its ::after is the current-section line (ground.css)
  const HEADINGS = 'h2.section-heading'

  const fieldOf = (el) => (el.parentElement ? el.parentElement.closest(FIELD) : null)
  const exempt = (el) => !!(el.closest(WHOLE) || fieldOf(el))
  const isBoundary = (el) => el.matches(FIELD) && !el.closest(WHOLE) && !fieldOf(el)
  const isFieldBox = (el) => el.matches(PICTURE) && isBoundary(el)

  const cvs = document.createElement('canvas')
  cvs.width = cvs.height = 1
  const ctx = cvs.getContext('2d', { willReadFrequently: true })
  const cache = new Map()
  // any computed colour -> [r, g, b, a] (0-255, a 0-1)
  const rgba = (c) => {
    if (!c || c === 'none' || c === 'transparent') return [0, 0, 0, 0]
    if (cache.has(c)) return cache.get(c)
    let out
    let m = c.match(/^rgba?\(([^)]+)\)$/)
    if (m) {
      const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat)
      out = [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]
    } else if ((m = c.match(/^color\(srgb ([^)]+)\)$/))) {
      const p = m[1].split(/[\s/]+/).filter(Boolean).map(parseFloat)
      out = [p[0] * 255, p[1] * 255, p[2] * 255, p.length > 3 ? p[3] : 1]
    } else {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = '#000'
      ctx.fillStyle = c
      ctx.fillRect(0, 0, 1, 1)
      const d = ctx.getImageData(0, 0, 1, 1).data
      out = d[3] ? [d[0], d[1], d[2], d[3] / 255] : [0, 0, 0, 0]
    }
    cache.set(c, out)
    return out
  }
  const hex = (p) => '#' + p.slice(0, 3).map((x) => Math.round(x).toString(16).padStart(2, '0')).join('')
  const key = (p) => (p[3] >= 0.995 ? hex(p) : hex(p) + '@' + Math.round(p[3] * 100) + '%')
  const normColours = (s) => s.replace(/(rgba?\([^)]+\)|color\(srgb [^)]+\))/g, (c) => key(rgba(c)))
  const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
  const lum = (p) => 0.2126 * lin(p[0]) + 0.7152 * lin(p[1]) + 0.0722 * lin(p[2])
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
    return (x + 0.05) / (y + 0.05)
  }
  const over = (top, under) => {
    const a = top[3]
    return [top[0] * a + under[0] * (1 - a), top[1] * a + under[1] * (1 - a), top[2] * a + under[2] * (1 - a), 1]
  }
  const token = (n) => getComputedStyle(document.documentElement).getPropertyValue('--' + n).trim()
  const sel = (el) => {
    const t = el.tagName.toLowerCase()
    const id = el.id && !/^_R_|^«/.test(el.id) ? '#' + el.id : ''
    const cls = el.classList && el.classList.length ? '.' + [...el.classList].slice(0, 2).join('.') : ''
    return t + id + cls
  }
  const where = (el) => {
    const s = el.closest('section[id], header.story-open, nav, .receipt, header.site-header, figure')
    const parent = el.parentElement ? sel(el.parentElement) + ' > ' : ''
    return (s && s !== el ? (s.id ? '#' + s.id : sel(s)) + ' ' : '') + parent + sel(el)
  }
  const path = (el) => {
    const parts = []
    for (let a = el; a && a !== document.body && a.parentElement; a = a.parentElement) parts.push(a.tagName + ':' + [...a.parentElement.children].indexOf(a))
    return parts.reverse().join('/')
  }
  const srOnly = (el) => {
    for (let a = el; a && a !== document.body; a = a.parentElement) {
      if (a.hasAttribute && a.hasAttribute('inert')) return 'inert'
      const cs = getComputedStyle(a)
      if (cs.display === 'none') return 'hidden'
      if (cs.visibility === 'hidden') return 'hidden'
      if (cs.clip && cs.clip !== 'auto') return 'sr'
      if (/inset\(50%/.test(cs.clipPath)) return 'sr'
      if (a.namespaceURI !== 'http://www.w3.org/2000/svg') {
        const r = a.getBoundingClientRect()
        if (r.width <= 1 && r.height <= 1 && cs.overflow !== 'visible') return 'sr'
      }
    }
    return ''
  }
  const opacity = (el) => {
    let o = 1
    for (let a = el; a && a.nodeType === 1; a = a.parentElement) o *= +getComputedStyle(a).opacity
    return o
  }
  const ownText = (el) => {
    let s = ''
    for (const n of el.childNodes) if (n.nodeType === 3) s += n.textContent
    return s.replace(/\s+/g, ' ').trim()
  }
  const family = (cs) => cs.fontFamily.split(',')[0].replace(/["']/g, '').trim().replace(/^__/, '').replace(/_Fallback.*$/, '').replace(/_[0-9a-f]{6}$/, '').replace(/ Fallback$/, '')
  const all = () => [...document.body.querySelectorAll('*')].filter((el) => !el.closest('script, style, noscript, template, head'))
  const docTop = (r) => r.top + scrollY

  // The ground colour behind an element: translucent layers composited over the first opaque one (page if none).
  const backdrop = (el) => {
    const layers = []
    let gradient = ''
    for (let a = el; a && a.nodeType === 1; a = a.parentElement) {
      const cs = getComputedStyle(a)
      const bg = rgba(cs.backgroundColor)
      if (!gradient && cs.backgroundImage !== 'none' && /gradient|url/.test(cs.backgroundImage) && a !== document.body && a !== document.documentElement) gradient = sel(a)
      if (bg[3] > 0) layers.push(bg)
      if (bg[3] >= 0.995) break
    }
    let base = rgba(token('page'))
    for (const l of layers.reverse()) base = l[3] >= 0.995 ? l : over(l, base)
    return { colour: base, gradient }
  }
  const sizeOf = (el, cs) => {
    let px = parseFloat(cs.fontSize)
    if (el instanceof SVGElement && el.getScreenCTM) {
      const m = el.getScreenCTM()
      if (m) px *= Math.hypot(m.a, m.b)
    }
    return px
  }

  // Text: every element with its own text, with what the scorecard needs about it.
  const texts = () => {
    const out = []
    for (const el of all()) {
      const own = ownText(el)
      if (!own) continue
      const r = el.getBoundingClientRect()
      if (r.width < 1 || r.height < 1) continue
      if (r.right <= 0 || r.left >= document.documentElement.clientWidth) continue
      if (docTop(r) + r.height <= 0) continue // parked above the page until focused (the skip link)
      const hid = srOnly(el)
      if (hid) continue
      const op = opacity(el)
      if (op <= 0.05) continue
      const cs = getComputedStyle(el)
      const px = sizeOf(el, cs)
      const col = rgba(cs.color)
      const eff = [col[0], col[1], col[2], col[3] * op]
      const bd = backdrop(el)
      const shown = over(eff, bd.colour)
      const weight = +cs.fontWeight
      const large = px >= 24 || (px >= 18.66 && weight >= 700)
      out.push({
        sel: where(el),
        text: own.slice(0, 48),
        chars: own.length,
        ground: !exempt(el),
        size: Math.round(px * 2) / 2,
        rawSize: Math.round(px * 100) / 100,
        family: family(cs),
        weight,
        ink: key(eff),
        colour: key(col),
        backdrop: key(bd.colour),
        backdropGradient: bd.gradient,
        contrast: Math.round(ratio(shown, bd.colour) * 100) / 100,
        need: large ? 3 : 4.5,
        heading: !!el.closest('h1, h2, h3'),
        link: !!el.closest(PRESS),
        name: !!el.closest('[class*="name"], [class*="title"]'),
        ariaHidden: !!el.closest('[aria-hidden="true"]'),
        top: docTop(r),
        bottom: docTop(r) + r.height,
        left: r.left,
        block: blockLeft(el),
      })
    }
    return out
  }
  const blockLeft = (el) => {
    let a = el
    while (a && a.parentElement && /^(inline|contents)/.test(getComputedStyle(a).display)) a = a.parentElement
    const cs = getComputedStyle(a)
    const r = a.getBoundingClientRect()
    return { left: r.left + parseFloat(cs.paddingLeft || 0) + parseFloat(cs.borderLeftWidth || 0), top: docTop(r), bottom: docTop(r) + r.height }
  }

  const visibleBox = (el) => {
    const r = el.getBoundingClientRect()
    if (r.width < 1 || r.height < 1) return null
    if (srOnly(el)) return null
    if (opacity(el) <= 0.05) return null
    return r
  }

  // Edges, cobalt and rules: every visible ground element and its ::before / ::after.
  const surfaces = () => {
    const cobaltTok = rgba(token('cobalt'))
    const isCobalt = (p) => p[3] > 0 && Math.abs(p[0] - cobaltTok[0]) <= 1.5 && Math.abs(p[1] - cobaltTok[1]) <= 1.5 && Math.abs(p[2] - cobaltTok[2]) <= 1.5
    const borders = new Map(), shadows = new Map(), radii = new Map(), radiiVisible = new Map(), filters = new Map()
    const cobalt = []
    const fieldEdges = []
    const sideBorders = [] // for rules
    const hrs = []
    const add = (m, k, s) => {
      const e = m.get(k) || { n: 0, sels: [] }
      e.n++
      if (e.sels.length < 6 && !e.sels.includes(s)) e.sels.push(s)
      m.set(k, e)
    }
    for (const el of all()) {
      if (exempt(el)) continue
      const isSvgPart = el instanceof SVGElement && el.tagName.toLowerCase() !== 'svg'
      const r = visibleBox(isSvgPart ? el.ownerSVGElement || el : el)
      if (!r) continue
      if (isSvgPart) {
        const cs = getComputedStyle(el)
        if (cs.display === 'none') continue
        const fill = rgba(cs.fill.startsWith('url') ? 'none' : cs.fill)
        const stroke = rgba(cs.stroke.startsWith('url') ? 'none' : cs.stroke)
        const hasShape = /^(path|rect|circle|ellipse|line|polyline|polygon|text|tspan|use)$/i.test(el.tagName)
        if (hasShape && +cs.fillOpacity > 0 && isCobalt(fill)) cobaltHit(el, 'svg fill', key(fill))
        if (hasShape && parseFloat(cs.strokeWidth) > 0 && +cs.strokeOpacity > 0 && isCobalt(stroke)) cobaltHit(el, 'svg stroke', key(stroke))
        continue
      }
      if (el.tagName === 'HR') hrs.push(where(el))
      const s0 = where(el)
      const field = isFieldBox(el)
      for (const pseudo of [null, '::before', '::after']) {
        const cs = getComputedStyle(el, pseudo)
        if (pseudo && (cs.content === 'none' || cs.content === 'normal' || cs.display === 'none')) continue
        const s = s0 + (pseudo || '')
        let bordered = false
        const sides = {}
        for (const side of ['Top', 'Right', 'Bottom', 'Left']) {
          const w = parseFloat(cs['border' + side + 'Width'])
          const st = cs['border' + side + 'Style']
          const c = rgba(cs['border' + side + 'Color'])
          if (w > 0 && st !== 'none' && st !== 'hidden' && c[3] > 0) {
            const k = w + 'px ' + st + ' ' + key(c)
            add(borders, k, s)
            sides[side] = k
            bordered = true
            if (isCobalt(c)) cobaltHit(el, 'border-' + side.toLowerCase(), key(c), pseudo)
          }
        }
        if (sides.Top || sides.Bottom) sideBorders.push({ el, pseudo, top: sides.Top || '', bottom: sides.Bottom || '', box: !!(sides.Top && sides.Bottom && sides.Left && sides.Right) })
        if (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 && isCobalt(rgba(cs.outlineColor))) cobaltHit(el, 'outline', key(rgba(cs.outlineColor)), pseudo)
        const hasRadius = ['TopLeft', 'TopRight', 'BottomRight', 'BottomLeft'].some((c) => parseFloat(cs['border' + c + 'Radius']) > 0)
        const bg = rgba(cs.backgroundColor)
        const paints = bg[3] > 0 || bordered || cs.boxShadow !== 'none' || cs.backgroundImage !== 'none' || /^(IMG|VIDEO|CANVAS|PICTURE)$/.test(el.tagName)
        if (hasRadius) {
          add(radii, cs.borderRadius, s)
          if (paints) add(radiiVisible, cs.borderRadius, s)
        }
        if (cs.boxShadow !== 'none') add(shadows, normColours(cs.boxShadow), s)
        if (cs.filter !== 'none' && /drop-shadow/.test(cs.filter)) add(filters, normColours(cs.filter), s)
        if (field && !pseudo) fieldEdges.push({ sel: s, border: bordered ? Object.values(sides).join(' | ') : 'none', boxShadow: cs.boxShadow === 'none' ? 'none' : normColours(cs.boxShadow) })
        if (isCobalt(bg)) cobaltHit(el, 'background', key(bg), pseudo)
        if (cs.backgroundImage !== 'none') for (const c of cs.backgroundImage.match(/(rgba?\([^)]+\)|color\(srgb [^)]+\))/g) || []) if (isCobalt(rgba(c))) cobaltHit(el, 'background-image', key(rgba(c)), pseudo)
        const hasText = pseudo ? /^["'].+["']$/.test(cs.content) && cs.content.length > 2 : !!ownText(el)
        if (hasText && isCobalt(rgba(cs.color))) cobaltHit(el, 'color', key(rgba(cs.color)), pseudo)
        if (hasText && cs.textDecorationLine !== 'none' && isCobalt(rgba(cs.textDecorationColor))) cobaltHit(el, 'text-decoration', key(rgba(cs.textDecorationColor)), pseudo)
      }
    }
    function cobaltHit(el, prop, value, pseudo) {
      const pressable = !!el.closest(PRESS)
      const currentLine = pseudo === '::after' && el.matches(CURRENT_LINE)
      cobalt.push({ sel: where(el) + (pseudo || ''), prop, value, pressable, currentLine, text: (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40) })
    }
    // Rules: a top or bottom border repeated on two or more siblings (checked at the element and up to two ancestors).
    const runs = new Map()
    for (const b of sideBorders) {
      for (const side of ['top', 'bottom']) {
        if (!b[side]) continue
        let a = b.el
        let rel = sel(b.el) + (b.pseudo || '')
        for (let lvl = 0; lvl < 3 && a.parentElement; lvl++) {
          const k = side + '|' + path(a.parentElement) + '|' + rel
          const e = runs.get(k) || { side, parent: where(a.parentElement), rel, members: new Set(), value: b[side], box: b.box }
          e.members.add(a)
          runs.set(k, e)
          rel = sel(a.parentElement) + ' ' + rel
          a = a.parentElement
        }
      }
    }
    const seenParents = new Set()
    const rules = []
    for (const e of [...runs.values()].filter((e) => e.members.size >= 2).sort((x, y) => y.members.size - x.members.size)) {
      const k = e.side + e.parent
      if (seenParents.has(k)) continue
      seenParents.add(k)
      rules.push({ parent: e.parent, side: e.side, siblings: e.members.size, rel: e.rel, value: e.value, box: e.box })
    }
    const dump = (m) => [...m].sort((a, b) => b[1].n - a[1].n).map(([value, e]) => ({ value, n: e.n, sels: e.sels }))
    return { borders: dump(borders), shadows: dump(shadows), radii: dump(radii), radiiVisible: dump(radiiVisible), dropShadows: dump(filters), fieldEdges, cobalt, hrs, rules }
  }

  // Geometry: content boxes, section headings, their gaps. Read under reduced motion.
  const geometry = () => {
    const boxes = []
    for (const el of all()) {
      if (el.closest('header.site-header')) continue
      if (el.closest(WHOLE) && !el.matches(WHOLE)) continue
      if (fieldOf(el)) continue
      if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue
      const r = visibleBox(el)
      if (!r) continue
      const cs = getComputedStyle(el)
      if (cs.position === 'fixed' || cs.position === 'sticky') continue
      const root = el.matches(WHOLE) && !el.parentElement.closest(WHOLE)
      const content = root || isBoundary(el) || !!ownText(el) || /^(IMG|SVG|CANVAS|VIDEO|PICTURE|INPUT|TEXTAREA|SELECT)$/i.test(el.tagName) || rgba(cs.backgroundColor)[3] > 0 || ['Top', 'Bottom', 'Left', 'Right'].some((s) => parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none')
      if (!content) continue
      if (el.matches(WHOLE) && !root) continue
      boxes.push({ el, top: docTop(r), bottom: docTop(r) + r.height, sel: where(el) })
    }
    const heads = [...document.querySelectorAll(HEADINGS)].filter((h) => !exempt(h) && visibleBox(h))
    const out = []
    heads.forEach((h, i) => {
      const next = heads[i + 1]
      const hr = h.getBoundingClientRect()
      const hb = docTop(hr) + hr.height
      const region = boxes.filter((b) => !h.contains(b.el) && h.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING && (!next || next.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_PRECEDING) && !(next && next.contains(b.el)) && !(next && b.el.contains(next)))
      const below = region.filter((b) => b.top >= hb - 2).sort((a, b) => a.top - b.top)
      const first = below[0]
      // merge the region's vertical extents; the gaps between merged runs are the inside gaps
      const iv = region.map((b) => [b.top, b.bottom, b.sel]).sort((a, b) => a[0] - b[0])
      const merged = []
      for (const v of iv) {
        const last = merged[merged.length - 1]
        if (last && v[0] <= last[1] + 0.5) {
          if (v[1] > last[1]) {
            last[1] = v[1]
            last[3] = v[2]
          }
        } else merged.push([v[0], v[1], v[2], v[2]])
      }
      const gaps = []
      for (let k = 1; k < merged.length; k++) if (merged[k][0] >= hb - 2) gaps.push({ gap: Math.round((merged[k][0] - merged[k - 1][1]) * 10) / 10, above: merged[k - 1][3], below: merged[k][2], at: Math.round(merged[k - 1][1]) })
      const inside = gaps.filter((g) => first && g.at > first.top - 1).sort((a, b) => b.gap - a.gap)
      const regionBottom = region.length ? Math.max(...region.map((b) => b.bottom)) : hb
      const lastBox = region.find((b) => b.bottom === regionBottom)
      out.push({
        heading: (h.textContent || '').replace(/\s+/g, ' ').trim(),
        sel: where(h),
        top: Math.round(docTop(hr) * 10) / 10,
        bottom: Math.round(hb * 10) / 10,
        nextContent: first ? first.sel : null,
        headingGap: first ? Math.round((first.top - hb) * 10) / 10 : null,
        largestInside: inside[0] || null,
        insideGaps: inside.slice(0, 5),
        regionBottom: Math.round(regionBottom * 10) / 10,
        lastContent: lastBox ? lastBox.sel : null,
      })
    })
    for (let i = 1; i < out.length; i++) out[i].sectionGapBefore = Math.round((out[i].top - out[i - 1].regionBottom) * 10) / 10
    return out
  }

  window.__sc = {
    tokens: () => ({ page: key(rgba(token('page'))), cobalt: key(rgba(token('cobalt'))), ink: key(rgba(token('ink'))), muted: key(rgba(token('muted'))), scheme: getComputedStyle(document.documentElement).colorScheme, dataTheme: document.documentElement.dataset.theme || '' }),
    static: () => ({
      url: location.href,
      vw: innerWidth,
      vh: innerHeight,
      H: document.documentElement.scrollHeight,
      overflow: { scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, bodyScrollWidth: document.body.scrollWidth },
      texts: texts(),
      surfaces: surfaces(),
      geometry: geometry(),
    }),
    // Own opacity / transform / clip-path / filter of every visible ground element (and its pseudos) in the viewport.
    sample: () => {
      const vh = innerHeight
      const res = {}
      for (const el of all()) {
        // a field box is part of its picture, and pictures may assemble: boundaries are not sampled for Stillness
        if (exempt(el) || isBoundary(el)) continue
        if (el instanceof SVGElement && el.tagName.toLowerCase() !== 'svg') continue
        const r = el.getBoundingClientRect()
        // the header is sampled wherever it is, so its hide-and-return shows even while it is out of view
        if (r.width < 1 || r.height < 1 || ((r.bottom <= 0 || r.top >= vh) && !el.closest('header.site-header'))) continue
        const cs0 = getComputedStyle(el)
        if (cs0.display === 'none') continue
        for (const pseudo of [null, '::after', '::before']) {
          const cs = pseudo ? getComputedStyle(el, pseudo) : cs0
          if (pseudo && (cs.content === 'none' || cs.content === 'normal' || cs.display === 'none')) continue
          res[path(el) + (pseudo || '')] = [cs.opacity, cs.transform, cs.clipPath, cs.filter, cs.translate, cs.scale, cs.rotate].join('|')
        }
      }
      return res
    },
    describe: (paths) => {
      const out = {}
      for (const p of paths) {
        const [pp, pseudo] = p.split('::')
        let el = document.body
        for (const part of pp.split('/')) {
          if (!el) break
          const [, idx] = part.split(':')
          el = el.children[+idx]
        }
        if (!el) continue
        const h = el.closest('section[id], header.story-open, .receipt, nav.story-next')
        const sectionName = h ? ((h.querySelector('h2') || {}).textContent || h.id || sel(h)).replace(/\s+/g, ' ').trim() : ''
        let part = 'other'
        if (el.closest('header.site-header')) part = 'header (hide-and-return on scroll)'
        else if (el.closest('.section-heading')) part = 'section headings'
        else if (isFieldBox(el)) part = 'picture field boxes'
        else if (el.closest('.opening, header.story-open')) part = 'opening'
        else if (sectionName) part = sectionName
        out[p] = { sel: where(el) + (pseudo ? '::' + pseudo : ''), part, text: ownText(el).slice(0, 30) }
      }
      return out
    },
    // Effective opacity of every text element in the viewport (ground and exempt), for "nothing stuck hidden".
    // Round 2 (Elias, checkpoint 1): assembly scrubs with scroll and reverses on the way up. Every [data-asm] element's --a
    // as ScrollAssembly wrote it (1 when nothing is written), keyed by path, read at the same scroll positions down and up.
    assembly: () => {
      const out = {}
      for (const el of document.querySelectorAll('[data-asm]')) {
        const v = el.style.getPropertyValue('--a')
        out[path(el)] = v === '' ? 1 : Math.round(parseFloat(v) * 1000) / 1000
      }
      return out
    },
    pictures: () => [...document.querySelectorAll('[data-picture]')].map((el) => ({ sel: path(el), text: (el.innerText || '').trim().length })),
    textOpacity: () => {
      const vh = innerHeight
      const res = {}
      for (const el of all()) {
        if (!ownText(el)) continue
        const r = el.getBoundingClientRect()
        if (r.width < 1 || r.height < 1 || r.bottom <= 0 || r.top >= vh) continue
        res[path(el)] = Math.round(opacity(el) * 1000) / 1000
      }
      return res
    },
    textPaths: () => {
      const res = {}
      for (const t of all()) {
        if (!ownText(t)) continue
        const r = t.getBoundingClientRect()
        if (r.width < 1 || r.height < 1 || docTop(r) + r.height <= 0 || srOnly(t) || opacity(t) <= 0.05) continue
        res[path(t)] = where(t) + ' "' + ownText(t).slice(0, 30) + '"'
      }
      return res
    },
  }

  // Load motion (report only): what changes in the first viewport during the first 3 s.
  const t0 = performance.now()
  const seenLoad = new Map()
  const tick = () => {
    if (!document.body) return setTimeout(tick, 50)
    const s = window.__sc.sample()
    for (const [k, v] of Object.entries(s)) {
      const e = seenLoad.get(k)
      if (!e) seenLoad.set(k, { first: v, values: new Set([v]) })
      else e.values.add(v)
    }
    if (performance.now() - t0 < 3200) setTimeout(tick, 120)
  }
  window.__scLoad = () => [...seenLoad].filter(([, e]) => e.values.size > 1).map(([k, e]) => ({ path: k, states: e.values.size, first: e.first }))
  setTimeout(tick, 30)
})()
