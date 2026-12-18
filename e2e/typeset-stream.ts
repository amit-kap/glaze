// The in-page half of the streaming test for `typeset`: it grows a copy of a
// finished reply one step at a time (see apps/storybook/src/examples/typeset/
// stream.ts) and, after every step, compares the position of everything that
// was already drawn with where it was a step earlier. Playwright sends this
// function into the page, so it uses nothing from outside itself.

export type StreamArgs = {
  /** Source of `revealPrefix`, from `revealPrefix.toString()`. */
  reveal: string
  /** CSS selector of the finished reply to copy; its children are used. */
  source: string
  /** How many times to repeat the reply, to make it long. */
  repeat: number
  className: string
  dir: "ltr" | "rtl"
  width: number
}

export type Move = {
  step: number
  what: string
  tag: string
  text: string
  before: string
  after: string
}

export function streamCheck(args: StreamArgs) {
  const reveal = new Function(`return ${args.reveal}`)() as (
    source: HTMLElement,
    n: number
  ) => HTMLElement

  // the finished reply, repeated
  const original = document.querySelector(args.source) as HTMLElement
  const source = document.createElement("div")
  for (let i = 0; i < args.repeat; i++)
    for (const child of Array.from(original.children))
      source.append(child.cloneNode(true))

  const host = document.createElement("div")
  host.className = args.className
  host.dir = args.dir
  host.dataset.testid = "typeset-stream-host"
  host.style.cssText = `position:absolute;inset-block-start:0;inset-inline-start:0;inline-size:${args.width}px;background:var(--background);z-index:999`
  document.body.append(host)

  const everything = [source, ...Array.from(source.querySelectorAll("*"))]
  const isDone = (el: Element) => {
    const full = everything[Number((el as HTMLElement).dataset.k)]
    return !!full && full.textContent === el.textContent
  }

  type Box = { t: number; l: number; w: number; h: number; done: boolean }
  const boxes = new Map<string, Box>()
  const words: ({ t: number; l: number; settled: boolean } | undefined)[] = []
  // horizontal shifts of the open line that right-to-left text allows
  let shifts = 0
  const moves: Move[] = []
  const note = (m: Move) => moves.length < 4000 && moves.push(m)
  const fmt = (n: number) => String(Math.round(n * 1000) / 1000)

  const inline = new Set([
    "A",
    "STRONG",
    "EM",
    "DEL",
    "S",
    "B",
    "I",
    "CODE",
    "KBD",
    "SPAN",
    "SAMP",
  ])
  const total = Array.from(source.querySelectorAll("*")).length
  let steps = 0
  for (let n = 1; ; n++) {
    const shown = reveal(source, n)
    host.replaceChildren(...Array.from(shown.childNodes))
    const origin = host.getBoundingClientRect()

    // blocks: every element that is not inline text
    for (const el of Array.from(host.querySelectorAll("[data-k]"))) {
      if (inline.has(el.tagName)) continue
      const r = el.getBoundingClientRect()
      const box: Box = {
        t: r.top - origin.top,
        l: r.left - origin.left,
        w: r.width,
        h: r.height,
        done: isDone(el),
      }
      const key = (el as HTMLElement).dataset.k as string
      const prev = boxes.get(key)
      if (prev) {
        const text = (el.textContent ?? "").trim().slice(0, 30)
        for (const [what, a, b] of [
          ["top", prev.t, box.t],
          ["start", prev.l, box.l],
          ["width", prev.w, box.w],
          // a block that is finished never changes height
          ...(prev.done ? [["height", prev.h, box.h]] : []),
        ] as [string, number, number][]) {
          if (a !== b)
            note({
              step: n,
              what,
              tag: el.tagName.toLowerCase(),
              text,
              before: fmt(a),
              after: fmt(b),
            })
        }
      }
      boxes.set(key, box)
    }

    // words: where each one sits, as the reader sees it. A finished block
    // cannot re-wrap without changing its height, which is checked above, so
    // the words are followed in the block being written (and what it holds).
    // A word is a run of non-space characters, across inline elements
    // (`(<del>text</del>` is one word); the last one is still being written
    // unless a space follows it, so it may move to the next line.
    const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT)
    const nodes: Text[] = []
    for (let node = walker.nextNode(); node; node = walker.nextNode())
      nodes.push(node as Text)
    const blockOf = (node: Node) => {
      let el = node.parentElement
      while (el && inline.has(el.tagName)) el = el.parentElement
      return el
    }
    const open = nodes.length ? blockOf(nodes[nodes.length - 1]) : null
    type Found = { node: Text; at: number; settled: boolean }
    const found: Found[] = []
    let previous: Text | undefined
    for (const node of nodes) {
      const glued =
        previous &&
        blockOf(previous) === blockOf(node) &&
        /\S$/.test(previous.data) &&
        /^\S/.test(node.data)
      let first = true
      for (const m of node.data.matchAll(/\S+/g)) {
        if (first && glued && m.index === 0) {
          first = false
          continue
        }
        first = false
        found.push({ node, at: m.index, settled: true })
      }
      previous = node
    }
    const lastNode = nodes[nodes.length - 1]
    if (found.length && lastNode && /\S$/.test(lastNode.data))
      found[found.length - 1].settled = false
    found.forEach((f, index) => {
      if (!open || !open.contains(f.node)) return
      const range = document.createRange()
      range.setStart(f.node, f.at)
      range.setEnd(f.node, f.at + 1)
      const r = range.getClientRects()[0]
      const now = {
        t: r.top - origin.top,
        l: r.left - origin.left,
        settled: f.settled,
      }
      const prev = words[index]
      if (prev && prev.settled) {
        const word = f.node.data.slice(f.at).match(/^\S+/)?.[0] ?? ""
        const dy = now.t - prev.t
        const dx = now.l - prev.l
        // right-to-left lines are anchored at the right, and are laid out in
        // sixty-fourths of a pixel, so a word on the open line can differ by
        // one of those; a run of the other direction (Latin in Hebrew)
        // hangs from its right edge, so its earlier words shift as it grows
        const sub = args.dir === "rtl" && Math.abs(dx) <= 1 / 64
        const bidi = args.dir === "rtl" && /[A-Za-z0-9]/.test(word)
        if (dy !== 0 || (dx !== 0 && !sub && !bidi))
          note({
            step: n,
            what: "word",
            tag: f.node.parentElement?.tagName.toLowerCase() ?? "",
            text: word.slice(0, 30),
            before: `${fmt(prev.t)},${fmt(prev.l)}`,
            after: `${fmt(now.t)},${fmt(now.l)}`,
          })
        else if (dx !== 0) shifts++
      }
      words[index] = now
    })

    steps = n
    if (
      host.textContent === source.textContent &&
      host.querySelectorAll("*").length === total
    )
      break
    if (n > 5000) throw new Error("the reply never finished")
  }

  const result = {
    steps,
    words: words.filter(Boolean).length,
    elements: boxes.size,
    moves,
    bidiShifts: shifts,
    pageScrollsSideways:
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  }
  host.remove()
  return result
}
