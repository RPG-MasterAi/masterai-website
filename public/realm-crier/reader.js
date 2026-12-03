// The Realm Crier — lettore a tutto schermo (prova, 20/10/2026).
// Una pagina alla volta: si legge scorrendo in giù, si sfoglia con le frecce, la tastiera (← →) o
// trascinando col dito. In alto l'archivio dei numeri. L'indirizzo ricorda numero e pagina (#issue=0&page=2).
(() => {
  const issues = [...document.querySelectorAll('.issue')]
  const select = document.getElementById('issue-select')
  const dots = document.getElementById('dots')
  const prev = document.getElementById('prev')
  const next = document.getElementById('next')

  let issue = issues[0]
  let sheets = []
  let page = 0

  const readHash = () => {
    const q = new URLSearchParams(location.hash.slice(1))
    return { id: q.get('issue'), page: Number(q.get('page') || 1) - 1 }
  }

  // Front page lead (21/10): the column beside the picture holds what fits next to it; the rest goes on
  // under the picture. Measured on the page, again at every resize (on a phone the picture is on top).
  // 15/11 (Marco: "niente buchi"): the cut is the one that leaves the smallest gap beside or under the picture, and
  // the picture's width is chosen on the page as well, among a few, together with the strip on the right of the
  // front page (the bigger picture wins a tie).
  // 15/11 afternoon: how much the columns under the picture differ at the foot (a picture or a box cannot be cut, so
  // the browser's own balancing may leave one column short: page 3, the dice drawing).
  const colGap = (box) => {
    const n = parseInt(getComputedStyle(box).columnCount) || 1
    if (n < 2 || !box.children.length) return 0
    const r0 = box.getBoundingClientRect()
    const w = r0.width / n
    const bottoms = new Array(n).fill(r0.top)
    box.querySelectorAll('p, li, h2, h3, figure').forEach((e) => {
      for (const q of e.getClientRects()) {
        const k = Math.min(n - 1, Math.max(0, Math.floor((q.left - r0.left + 4) / w)))
        bottoms[k] = Math.max(bottoms[k], q.bottom)
      }
    })
    return Math.max(...bottoms) - Math.min(...bottoms)
  }
  // page 3 (15/11): the dice column beside the columns under the picture; the two should end together
  const sideGap = (grid) => {
    const side = grid.querySelector('.fl-side')
    const under = grid.querySelector('.fl-under')
    if (!side || side.offsetTop !== under.offsetTop) return 0
    const end = (x) => x.lastElementChild ? x.lastElementChild.getBoundingClientRect().bottom : x.getBoundingClientRect().top
    return Math.abs(end(side) - Math.max(...[...under.querySelectorAll('p, li')].map((e) => e.getBoundingClientRect().bottom), under.getBoundingClientRect().top))
  }
  const fitColumn = (grid) => {
    const left = grid.querySelector('.fl-left')
    const under = grid.querySelector('.fl-under')
    const fig = grid.querySelector(':scope > figure')
    while (under.firstElementChild) left.appendChild(under.firstElementChild)
    if (!fig || fig.getBoundingClientRect().top !== left.getBoundingClientRect().top) return null
    let moved = 0
    let bestMoved = 0
    let best = left.lastElementChild?.tagName === 'H3' ? 1e9 : Math.abs(left.offsetHeight - fig.offsetHeight) + sideGap(grid)
    while (left.children.length > 1 && left.offsetHeight > fig.offsetHeight * 0.6) {
      under.prepend(left.lastElementChild)
      moved++
      const d = Math.abs(left.offsetHeight - fig.offsetHeight) + colGap(under) + sideGap(grid)
      // never a subheading left alone at the foot of the column, away from its text
      if (d < best && left.lastElementChild.tagName !== 'H3') { best = d; bestMoved = moved }
    }
    while (moved > bestMoved) { left.appendChild(under.firstElementChild); moved-- }
    return best
  }
  const stripGap = (grid) => {
    const front = grid.closest('.front')
    const main = front?.querySelector('.front-main')
    const right = front?.querySelector('.front-right')
    if (!main?.lastElementChild || !right?.lastElementChild || main.offsetTop !== right.offsetTop) return 0
    return Math.abs(main.lastElementChild.getBoundingClientRect().bottom - right.lastElementChild.getBoundingClientRect().bottom)
  }
  const fitFront = function* (grid) {
    const front = grid.closest('.front')
    if (front) front.style.gridTemplateColumns = ''
    grid.style.gridTemplateColumns = ''
    const bottom = grid.querySelector('.fl-bottom')
    const sideFig = grid.querySelector('.fl-side figure')
    // page 3 (15/11): the dice drawing may be narrower than its column, with the text running beside it
    const sizeFig = (w) => {
      if (!sideFig) return
      sideFig.style.width = w === 100 ? '' : `${w}%`
      sideFig.style.float = w === 100 ? '' : 'left'
      sideFig.style.marginRight = w === 100 ? '' : '14px'
    }
    // very wide pages (15/11, page 3 at 1920): the text beside the picture may run in two columns
    const left = grid.querySelector('.fl-left')
    const twoCols = (on) => {
      left.style.columnCount = on ? '2' : ''
      left.style.columnGap = on ? '24px' : ''
      left.style.columnRule = on ? '1px solid var(--rule)' : ''
    }
    if (bottom) bottom.style.gridTemplateColumns = ''
    twoCols(false)
    sizeFig(100)
    if (fitColumn(grid) === null) return
    // the strip on the right (front page, page 3) may be a little wider or narrower too (wide screens: 1920)
    const strip = front && stripGap(grid) !== 0 ? [3, 2.6, 2.3, 3.5, 4, 4.5, 5] : [null]
    const under = grid.querySelector('.fl-under')
    let best = null
    for (const f of strip) {
      if (f) front.style.gridTemplateColumns = `minmax(0, ${f}fr) minmax(0, 1fr)`
      // a strip narrower than ~260 px makes headlines of eight lines (15/11, page 3 in Italian)
      if (f && f !== 3 && front.querySelector('.front-right').offsetWidth < 260) continue
      for (const b of bottom ? [2, 1.6, 2.5] : [null]) {
        if (b) bottom.style.gridTemplateColumns = `minmax(0, ${b}fr) minmax(0, 1fr)`
        for (const w of sideFig ? [100, 85, 72, 60, 50] : [100]) {
          sizeFig(w)
          // the cover (front page) stays at least as wide as its column of text (Marco: "la copertina larga")
          for (const r of bottom ? [2.2, 1.9, 1.6, 1.4, 1.2, 1, 0.8, 0.65, 0.5, 0.4, 0.33, 0.28, 0.24] : [2.2, 1.9, 1.6, 1.4, 1.2, 1]) {
            grid.style.gridTemplateColumns = `minmax(0, 1fr) minmax(0, ${r}fr)`
            for (const two of bottom ? [false, true] : [false]) {
              twoCols(two)
              if (two && left.offsetWidth < 900) continue
              // 18/11: lines 1400 px long (page 3 at 1920) are hard to read: they cost as much as a gap of 120 px
              const longLines = !two && bottom && left.offsetWidth >= 1000 ? 120 : 0
              // a couple of lines alone under the picture leave two empty columns beside them
              const cost = fitColumn(grid) + stripGap(grid) + colGap(left) + longLines +
                (!bottom && under.children.length && under.offsetHeight < 90 ? 80 : 0)
              // bigger pictures are worth a little paper: 10 px of gap for every 100 px of width (Jim wanted the dice big)
              const pics = grid.querySelector(':scope > figure').offsetWidth + (sideFig ? sideFig.offsetWidth : 0)
              const score = cost - 0.1 * pics
              if (!best || score < best.score) best = { f, b, w, r, two, score }
              yield
            }
          }
        }
      }
    }
    if (best.f) front.style.gridTemplateColumns = `minmax(0, ${best.f}fr) minmax(0, 1fr)`
    if (best.b) bottom.style.gridTemplateColumns = `minmax(0, ${best.b}fr) minmax(0, 1fr)`
    sizeFig(best.w)
    twoCols(best.two)
    grid.style.gridTemplateColumns = `minmax(0, 1fr) minmax(0, ${best.r}fr)`
    fitColumn(grid)
  }
  // Pages 2-3: the text on the two sides of the picture, cut where the three (column, picture, column) end closest.
  const fitAround = function* (grid) {
    const left = grid.querySelector('.lead-left')
    const right = grid.querySelector('.lead-right')
    const fig = grid.querySelector(':scope > figure')
    if (!left || !right) return
    grid.style.gridTemplateColumns = ''
    const beside = fig && fig.getBoundingClientRect().top === left.getBoundingClientRect().top
    // 15/11 (Marco): the prize box goes at the foot of the right column or under the whole lead, across, whichever ends
    // the columns closer (on a phone always under: it is too tall for a half column).
    const award = grid.parentElement.querySelector('aside.award')
    if (award) grid.after(award)
    const blocks = [...left.children, ...right.children]
    const place = (k, items) => items.forEach((b, i) => (i < k ? left : right).appendChild(b))
    // phone (15/11 evening): the text runs in two CSS columns under the picture (gazzetta.css), all of it after the
    // picture, and the browser balances it
    if (!beside) { place(0, blocks); return }
    const cost = () => {
      const h = [left.offsetHeight, right.offsetHeight, fig.offsetHeight]
      const top = Math.max(...h)
      return h.reduce((s, x) => s + top - x, 0)
    }
    let best = null
    for (const inside of award ? [true, false] : [false]) {
      const items = inside ? [...blocks, award] : blocks
      if (!inside && award) grid.after(award)
      // 22/11 (Marco, on a pc: "troppo piccola la foto"): no picture narrower than its columns any more (0.6, 0.75),
      // wider ones allowed, and a bigger picture is worth some paper: 30 px of gap for every 100 px of width
      for (const r of ['', 0.9, 1.3, 1.5, 1.8]) {  // '' = the stylesheet's
        grid.style.gridTemplateColumns = r ? `1fr minmax(0, ${r}fr) 1fr` : ''
        for (let k = 1; k < items.length; k++) {
          place(k, items)
          // the box beside the text is the approved layout: it wins a near tie
          const c = cost() + (inside ? 0 : 30) - 0.3 * fig.offsetWidth
          if (!best || c < best.c - (r === best.r ? 0 : 20)) best = { inside, r, k, c }
          yield
        }
      }
    }
    grid.style.gridTemplateColumns = best.r ? `1fr minmax(0, ${best.r}fr) 1fr` : ''
    if (best.inside) place(best.k, [...blocks, award])
    else { place(best.k, blocks); if (award) grid.after(award) }
  }
  // Two pieces side by side (page 2: the sighting and the whispers): the longer one gets the wider column, so they
  // end together.
  const fitPair = function* (row) {
    row.style.gridTemplateColumns = ''
    const [a, b] = row.children
    if (!a || !b || a.offsetTop !== b.offsetTop) return
    const end = (x) => x.lastElementChild.getBoundingClientRect().bottom
    let best = null
    for (const r of [1, 1.15, 1.3, 1.5, 1.75, 2, 2.5, 3, 0.87, 0.77, 0.67, 0.57, 0.4]) {
      row.style.gridTemplateColumns = `minmax(0, ${r}fr) minmax(0, 1fr)`
      // 15/11 afternoon (page 3: the interview beside the dice): neither column narrower than ~300 px
      if (Math.min(a.offsetWidth, b.offsetWidth) < 300) continue
      const c = Math.abs(end(a) - end(b))
      if (!best || c < best.c - 8) best = { r, c }
      yield
    }
    row.style.gridTemplateColumns = best ? `minmax(0, ${best.r}fr) minmax(0, 1fr)` : ''
  }
  // 18/11 (page 4): the newspaper columns end together. The big drawing of the caption contest is the only thing that can
  // grow or shrink without touching a text: its width is chosen among a few, the one that leaves the smallest gap (the
  // bigger wins a near tie).
  const fitFlow = function* (box) {
    const fig = box.querySelector('.stack > .sub figure')
    if (!fig || parseInt(getComputedStyle(box).columnCount) < 2) { if (fig) fig.style.maxWidth = ''; return }
    // a drawing much narrower than its column goes to the left of the text, never alone in the middle (Marco, 06/11)
    const sub = fig.closest('.sub')
    const size = (w) => {
      fig.style.maxWidth = w ? `${w}px` : ''
      const side = w && w < fig.parentElement.offsetWidth * 0.72
      sub.classList.toggle('pic-side', !!side)  // beside the drawing the text has no drop cap (too narrow for both)
      fig.style.float = side ? 'left' : ''
      fig.style.width = side ? `${w}px` : ''
      fig.style.margin = side ? '4px 14px 8px 0' : ''
    }
    let best = null
    // a piece that goes on in the next column only with a line or two of its end stays whole instead (18/11)
    const pieces = [...box.children]
    const lone = () => {
      pieces.forEach((a) => (a.style.breakInside = ''))
      for (let round = 0; round < 4; round++) {
        const bad = pieces.find((a) => {
          if (a.style.breakInside) return false
          const r = [...a.getClientRects()]
          if (r.length < 2) return false
          // nor may its picture end up a column away from its headline
          const f = a.querySelector(':scope > figure')
          const away = f && Math.abs(f.getBoundingClientRect().left - r[0].left) > 40  // in another column
          return away || r[r.length - 1].height < 90 || r[0].height < 90
        })
        if (!bad) return
        bad.style.breakInside = 'avoid-column'
      }
    }
    const col = fig.parentElement.offsetWidth
    for (const w of [0, 380, 340, 300, 260, 220, 190]) {
      if (w && w < col * 0.72 && w > col * 0.56) continue  // beside the text: at most about half the column
      size(w)
      lone()
      const c = colGap(box)
      if (!best || c < best.c - 12) best = { w, c }
      yield
    }
    size(best.w)
    lone()
  }
  // 22/11 night (Marco: "tutti i video sembrano partire a rilento dopo un secondo"): the searches above are generators,
  // one step for every try, so that the pages laid out in the background (below) can be done a few milliseconds at
  // a time: done in one go, each page held the browser for seconds right after the clip on screen had started.
  // 26/11 (Marco: the jester "più grande del testo": "lungo quanto il testo"): a cut-out or faded figure beside the text
  // ends where its text ends: narrower if it runs on below the text, a little wider (faded ones) if the text runs on
  // below it. On a phone (no float) it keeps the stylesheet's size.
  const fitCutouts = function* (sheet) {
    for (const f of sheet.querySelectorAll('figure.cutout')) {
      f.style.width = ''
      f.style.maxWidth = ''
      if (getComputedStyle(f).float === 'none') continue
      // 26/11 evening (Marco: the crier down to the foot of his box): it only grows, until it ends below the text, so
      // that it is the last thing in the box and sits on its frame (up to 90% of the box)
      if (f.matches('.corner')) {
        if (!f._home) f._home = { box: f.parentElement, next: f.nextSibling }
        const box = f._home.box
        box.classList.remove('as-foot')
        if (f.parentElement !== box || f.nextSibling !== f._home.next) box.insertBefore(f, f._home.next)
        // 26/11 night (Marco, the Fold closed: "spazi vuoti... il testo aderente"): on a phone the picture floats beside
        // the last paragraphs, the paragraph where it ends closest to (and not above) the end of the text, so that it
        // stays in the bottom corner with the text close round it; as wide as leaves ~130 px of text
        // 26/11 night, again (Marco: still not right on a phone): on a phone always across the foot, the tight version
        const logo = box.querySelector('p.born-in')  // (its own, also when already inside its picture)
        const foot = box.querySelector(':scope > figure.cutout-foot')
        if (logo && logo.parentElement !== box) box.insertBefore(logo, foot)
        if (matchMedia('(max-width: 519px)').matches) {
          box.classList.add('as-foot')
          if (logo && foot) foot.appendChild(logo)  // the MasterAi logo over the picture's sky, no room of its own
          continue
        }
        if (false) {
          const paras = [...box.querySelectorAll(':scope > p:not(.born-in):not(.deck), :scope > ul')].filter((e) => e.offsetHeight)
          const textEnd = () => Math.max(...paras.map((e) => e.getBoundingClientRect().bottom))
          const most = Math.max(120, box.getBoundingClientRect().width - 130)
          // a fixed size (about 60% of the piece), and the paragraph before which it ends closest to the end of the
          // text: better a little text going on under it (no empty paper) than the picture hanging below the text
          const w = Math.round(Math.min(most, box.getBoundingClientRect().width * 0.6))
          f.style.maxWidth = 'none'
          f.style.width = `${w}px`
          let best = null
          for (let i = paras.length - 1; i >= 0; i--) {
            box.insertBefore(f, paras[i])
            const gap = f.getBoundingClientRect().bottom - textEnd()
            const score = gap > 12 ? 1000 + gap : Math.abs(gap)
            if (!best || score < best.score) best = { i, score, gap }
            yield
          }
          box.insertBefore(f, paras[best.i])
          // hanging below the text: a little smaller, down to 150 px, until it ends with it
          for (let k = 0; k < 10 && f.getBoundingClientRect().bottom > textEnd() + 4 && f.offsetWidth > 150; k++) {
            f.style.width = `${Math.max(150, Math.round(f.offsetWidth * 0.93))}px`
            yield
          }
          let placed = true
          if (!placed) {
            box.insertBefore(f, f._home.next)
            box.classList.add('as-foot')
          }
          continue
        }
        for (let k = 0; k < 12; k++) {
          const r = f.getBoundingClientRect()
          const end = Math.max(...[...box.querySelectorAll(':scope > p:not(.born-in), :scope > h3, :scope > ul')].filter((e) => e.offsetHeight).map((e) => e.getBoundingClientRect().bottom))
          const most = box.getBoundingClientRect().width * 0.9
          if (r.bottom >= end + 40 || r.width >= most - 2) break
          f.style.maxWidth = 'none'
          f.style.width = `${Math.round(Math.min(most, r.width * 1.12))}px`
          yield
        }
        // still text below it at its biggest: the picture goes across the foot of the piece instead (gazzetta.css .as-foot)
        {
          const end = Math.max(...[...box.querySelectorAll(':scope > p:not(.born-in), :scope > h3, :scope > ul')].filter((e) => e.offsetHeight).map((e) => e.getBoundingClientRect().bottom))
          if (f.offsetHeight && f.getBoundingClientRect().bottom < end - 4) box.classList.add('as-foot')
        }
        continue
      }
      const box = f.parentElement
      const text = () => [...box.querySelectorAll(':scope > p, :scope > h3, :scope > ul, :scope > blockquote')].filter((e) => !e.hidden && e.offsetHeight)
      const start = f.getBoundingClientRect().width
      const most = Math.min(start * (f.matches('.faded') ? 1.3 : 1.7), box.getBoundingClientRect().width * (f.matches('.faded') ? 0.62 : 0.48))  // (26/11: the jester may grow too, top to end of its text)
      for (let k = 0; k < 10; k++) {
        const r = f.getBoundingClientRect()
        const end = Math.max(...text().map((e) => e.getBoundingClientRect().bottom))
        const gap = r.bottom - end  // > 0: the figure runs on below the text
        if (Math.abs(gap) < 14) break
        // (26/11 evening, Marco: the jester "anche più grande": never under 150 px)
        const w = Math.max(90, Math.min(most, r.width * (r.height - gap * 0.8) / r.height))
        if (Math.abs(w - r.width) < 3) break
        f.style.maxWidth = 'none'
        f.style.minWidth = '0'
        f.style.width = `${Math.round(w)}px`
        yield
      }
    }
  }
  const balanceSteps = function* (sheet) {
    yield* fitCutouts(sheet)
    for (const g of sheet.querySelectorAll('.fl-grid')) yield* fitFront(g)
    for (const g of sheet.querySelectorAll('.lead-grid')) yield* fitAround(g)
    for (const g of sheet.querySelectorAll('.columns.c2:not(.flow):not(.with-wide)')) yield* fitPair(g)
    for (const g of sheet.querySelectorAll('.columns.flow')) yield* fitFlow(g)
    yield* fitCutouts(sheet)  // again: the columns above may have changed its width
    // 18/11: the interview across the front page: as many columns (4, 3 or 2) as end closest (a short one in 4 left a
    // last column of two lines)
    sheet.querySelectorAll('.front-qa .qa-box').forEach((q) => {
      q.style.columnCount = ''
      const n = parseInt(getComputedStyle(q).columnCount)
      if (n < 3) return
      let best = null
      for (const c of [n, n - 1, n - 2]) {
        q.style.columnCount = String(c)
        const g = colGap(q)
        if (!best || g < best.g - 12) best = { c, g }
      }
      q.style.columnCount = String(best.c)
    })
  }
  const balanceSheet = (sheet) => { for (const step of balanceSteps(sheet)); }
  // 20/11 (Marco: the pictures must start at once): the search above takes seconds on some pages (page 3 at 1536 px: ~5 s),
  // and it ran at every page turn, so the clip of the new page started after it. Now a page is laid out once per
  // width (and once the fonts are in), kept as it is, and the pages that are not on screen are laid out in the
  // background, one at a time, off screen (position: fixed does not change the scrollbar or the page height).
  const layoutKey = () => `${document.documentElement.clientWidth}|${document.fonts?.status}`
  let backgroundTimer = 0
  let touching = false  // a finger is on the screen (set by the swipe code below)
  let job = null  // the page being laid out in the background: { s, old (its style attribute), steps }
  const stopJob = () => {
    clearTimeout(backgroundTimer)
    if (!job) return
    if (job.old === null) job.s.removeAttribute('style'); else job.s.setAttribute('style', job.old)
    job = null
  }
  const balanceOthers = () => {
    stopJob()
    const key = layoutKey()
    const s = sheets.find((x, n) => n !== page && x.dataset.fit !== key)
    if (!s) return
    // a few milliseconds of work, then the browser gets its turn (the clip on screen keeps running smoothly); off
    // screen to the left, so that the clips of that page do not count as "in view" in the meantime
    const slice = () => {
      if (layoutKey() !== key || s === sheets[page]) return balanceOthers()
      // 28/11 (Marco: zooming went in jerks): no work in the background while a finger is on the screen
      if (touching) { backgroundTimer = setTimeout(slice, 250); return }
      if (!job) {
        const w = sheets[page].getBoundingClientRect().width
        job = { s, old: s.getAttribute('style'), steps: balanceSteps(s) }
        s.style.cssText = `display: block; position: fixed; left: -300vw; top: 0; width: ${w}px; visibility: hidden; pointer-events: none`
      }
      const end = performance.now() + 8
      let done = false
      while (!done && performance.now() < end) done = job.steps.next().done
      if (!done) { backgroundTimer = setTimeout(slice, 20); return }
      stopJob()
      s.dataset.fit = key
      balanceOthers()
    }
    backgroundTimer = setTimeout(slice, 120)
  }
  // the page on screen is laid out at once, in one go; then the others, in the background
  const balance = () => {
    stopJob()
    // while the fonts are on their way nothing is laid out: it would all be done again when they are in (page 3 opened
    // directly was laid out twice, the second time on top of its clip that had just started)
    if (document.fonts?.status === 'loading') return
    const s = sheets[page]
    if (s && s.dataset.fit !== layoutKey()) {
      balanceSheet(s)
      s.dataset.fit = layoutKey()
    }
    balanceOthers()
  }
  const rebalance = balance
  window.addEventListener('resize', rebalance)
  window.addEventListener('load', rebalance)
  document.fonts?.ready.then(rebalance)

  // 22/11 (Marco): "Continue reading" opens the rest of the piece in place, in the paper, and "Show less" folds it
  // again; the page is then laid out anew around the longer (or shorter) text.
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('.continue a[role="button"]')
    if (!a) return
    e.preventDefault()
    const art = a.closest('article')
    const more = art.querySelector('.continue.more')
    const opened = more.hidden === false
    art.querySelectorAll('.more-text').forEach((x) => (x.hidden = !opened))
    more.hidden = opened
    const s = a.closest('.sheet')
    delete s.dataset.fit
    balance()
    if (!opened) more.scrollIntoView({ block: 'center' })
  })

  // 03/12 (Marco: "se pesa 20 mega va ottimizzata"): the clips are not fetched when the paper opens (preload="none",
  // genera.py) but when their page is shown, and the next page's while this one is read, so a turned page is ready.
  const warm = (n) => sheets[n]?.querySelectorAll('figure video[preload="none"]').forEach((v) => {
    v.preload = 'auto'
    v.load()
  })

  const go = (i) => {
    const target = Math.max(0, Math.min(sheets.length - 1, i))
    const back = target < page
    warm(target)
    warm(target + 1)
    // a page that is opened shows its clips from the start (they start as soon as they are on screen, see below)
    if (!sheets[target].classList.contains('active')) {
      sheets[target].querySelectorAll('figure video').forEach((v) => { if (v.readyState) v.currentTime = 0 })
    }
    page = target
    sheets.forEach((s, n) => {
      s.classList.toggle('active', n === page)
      s.classList.toggle('back', n === page && back)
    })
    window.scrollTo(0, 0)
    balance()
    ;[...dots.children].forEach((d, n) => d.setAttribute('aria-current', n === page ? 'page' : 'false'))
    prev.disabled = page === 0
    next.disabled = page === sheets.length - 1
    history.replaceState(null, '', `#issue=${issue.dataset.issue}&page=${page + 1}`)
  }

  const open = (id, startPage = 0) => {
    issue = issues.find((x) => x.dataset.issue === id) || issues[0]
    issues.forEach((x) => (x.hidden = x !== issue))
    select.value = issue.dataset.issue
    sheets = [...issue.querySelectorAll('.sheet')]
    dots.innerHTML = ''
    sheets.forEach((s, n) => {
      const b = document.createElement('button')
      b.className = 'dot'
      b.textContent = n + 1
      b.title = s.dataset.title
      b.setAttribute('aria-label', `Page ${n + 1}: ${s.dataset.title}`)
      b.addEventListener('click', () => go(n))
      dots.appendChild(b)
    })
    page = 0
    go(startPage)
  }

  prev.addEventListener('click', () => go(page - 1))
  next.addEventListener('click', () => go(page + 1))
  select.addEventListener('change', () => open(select.value))
  document.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLSelectElement) return
    if (e.key === 'ArrowRight') go(page + 1)
    if (e.key === 'ArrowLeft') go(page - 1)
  })

  // Swipe: a mostly horizontal drag of 60 px or more turns the page; vertical drags scroll it.
  // 28/11 (Marco, on his phone: zoomed in, a touch turned the page; then, zoomed even a little, a swipe did not).
  // What was wrong: the finger was measured in page coordinates (clientX). In a zoomed page a drag first moves the
  // zoomed view, and while the view follows the finger the page coordinate under it does not change: the swipe
  // counted for less than it was, or for nothing; and after a pinch the start of one finger was compared with the
  // end of the other. Now, as in a photo gallery:
  // - the finger is measured on the screen (page coordinate less the offset of the zoomed view, times the zoom);
  // - the part of the drag that the zoomed view can still follow in that direction is moving around, not turning:
  //   only what goes beyond the edge of the page counts. Not zoomed there is no such part, and all of it counts;
  // - a gesture that ever had two fingers (a pinch) never turns the page.
  const vv = window.visualViewport
  const finger = (t) => {
    const k = vv ? vv.scale : 1
    return { x: (t.clientX - (vv ? vv.offsetLeft : 0)) * k, y: (t.clientY - (vv ? vv.offsetTop : 0)) * k }
  }
  // how far the zoomed view can still move to the left and to the right, in screen pixels
  const room = () => {
    if (!vv) return { left: 0, right: 0 }
    const right = document.documentElement.scrollWidth - (vv.pageLeft + vv.width)
    return { left: Math.max(0, vv.pageLeft) * vv.scale, right: Math.max(0, right) * vv.scale }
  }
  let swipe = null
  let pinch = false
  document.addEventListener('touchstart', (e) => {
    touching = true
    if (e.touches.length > 1) { pinch = true; swipe = null; return }
    pinch = false
    swipe = { id: e.touches[0].identifier, ...finger(e.touches[0]), room: room() }
  }, { passive: true })
  const lift = (e) => {
    if (e.touches.length) return
    touching = false
    const s = swipe
    swipe = null
    if (!s || pinch || e.type === 'touchcancel') return
    const t = [...e.changedTouches].find((c) => c.identifier === s.id)
    if (!t) return
    const f = finger(t)
    const dx = f.x - s.x
    const dy = f.y - s.y
    // a finger going left pulls the view to the right, and the other way round
    const beyond = Math.abs(dx) - (dx < 0 ? s.room.right : s.room.left)
    if (beyond > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) go(page + (dx < 0 ? 1 : -1))
  }
  document.addEventListener('touchend', lift, { passive: true })
  document.addEventListener('touchcancel', lift, { passive: true })

  // 28/11 (Marco): the store link goes to Google Play (Android, pc) or to the App Store (iPhone, iPad, Mac)
  const get = document.getElementById('get')
  if (get && /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)) get.href = get.dataset.ios

  document.querySelector('.close').addEventListener('click', (e) => {
    e.preventDefault()
    // On the site: back to the page of the site the reader came from; from anywhere else (a link on Discord,
    // the address typed in a new tab) the homepage.
    if (document.referrer.startsWith(location.origin + '/') && history.length > 1) history.back()
    else location.href = '/'
  })

  // Full screen: the whole reader; where the browser does not allow it (a viewer inside another
  // page), it opens in a tab of its own.
  document.getElementById('full').addEventListener('click', async () => {
    if (document.fullscreenElement) return document.exitFullscreen()
    try {
      await document.documentElement.requestFullscreen()
    } catch {
      window.open(location.href, '_blank')
    }
  })

  // A click on a picture opens it big; a click anywhere closes it.
  const box = document.getElementById('lightbox')
  document.addEventListener('click', (e) => {
    const img = e.target.closest?.('figure img')
    if (img) {
      box.querySelector('img').src = img.src
      box.querySelector('img').alt = img.alt
      box.hidden = false
    } else if (e.target.closest?.('#lightbox')) {
      box.hidden = true
    }
  })
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') box.hidden = true })

  // The animated pictures (06/11, Marco): they show as a still picture first; as soon as they are on screen
  // (page turned, or scrolled to) they start their silent loop; out of sight they stop and go back to the still.
  // Without IntersectionObserver or with reduced motion they stay still. (15/11, Marco: no wait of a few seconds
  // any more, it only looked like the page was slow to load.)
  const clips = [...document.querySelectorAll('figure video')]
  if (clips.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const timers = new Map() // clips in view (the value is not used)
    // In view = 60% of the clip, or (15/11: the big square T-Rex on the front page, in a low window) a clip that
    // fills at least a third of the window's height. Several thresholds, so act only when "in view" changes.
    const watcher = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting, intersectionRatio, intersectionRect }) => {
        const seen = isIntersecting && (intersectionRatio >= 0.6 || intersectionRect.height >= innerHeight / 3)
        if (seen === timers.has(target)) return
        // 22/11 (Marco: the picture must start again only when the page is turned, not going up and down the page):
        // out of sight a clip only stops where it is, and one that has played to its end (the god of glass) stays
        // there; go() takes the clips of the new page back to the start.
        if (seen) {
          timers.set(target, true)
          if (!target.ended) target.play().catch(() => {})
        } else {
          timers.delete(target)
          target.pause()
        }
      })
    }, { threshold: [0, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1] })
    clips.forEach((v) => watcher.observe(v))
    // 22/11 night (Marco): a clip with a photo for its end (the T-Rex) dissolves into it when it stops; taken back to
    // the start (page turned) the photo goes away at once
    clips.filter((v) => v.parentElement.matches('.clip-wrap')).forEach((v) => {
      v.addEventListener('ended', () => v.parentElement.classList.add('done'))
      const undo = () => { if (!v.ended) v.parentElement.classList.remove('done') }
      v.addEventListener('seeked', undo)
      v.addEventListener('play', undo)
    })
  }

  const start = readHash()
  open(start.id || issues[0].dataset.issue, start.page)
})()
