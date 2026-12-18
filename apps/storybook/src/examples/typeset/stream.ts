// Simulates a markdown renderer that is still receiving text: from the
// finished HTML of a reply, builds the markup a renderer would hold after the
// first n steps. The streaming story and the streaming test
// (e2e/typeset.spec.ts) both use it; the test sends it into the page as
// source text, so it must stay one self-contained function: no imports and no
// helpers outside it.
//
// A step is one word of text or one atom (an image, a rule, a checkbox). A
// table header arrives whole, and a body row arrives with all its cells (empty
// until their words come), as a GFM parser pads a row. Nothing else is special.

/**
 * Returns a copy of `source` showing its first `n` steps. Every element in the
 * copy carries `data-k`, its index in `source` (document order), so a caller
 * can follow one element from step to step.
 */
export function revealPrefix(source: HTMLElement, n: number): HTMLElement {
  const root = source.cloneNode(true) as HTMLElement
  let index = 0
  root.dataset.k = String(index++)
  for (const el of Array.from(root.querySelectorAll("*"))) {
    ;(el as HTMLElement).dataset.k = String(index++)
  }

  let shown = 0
  const atoms = ["HR", "IMG", "INPUT", "THEAD"]

  // false when nothing of the node shows yet; the caller then drops it
  const cut = (node: Node): boolean => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node as Text
      const words = text.data.match(/\s*\S+\s*/g)
      if (!words) return shown < n
      if (shown >= n) return false
      const take = words.slice(0, n - shown)
      shown += take.length
      text.data = take.join("")
      return true
    }
    if (shown >= n) return false
    const el = node as HTMLElement
    if (atoms.includes(el.tagName)) {
      shown += 1
    } else if (el.tagName === "TR") {
      // a row exists with all its cells; those not reached yet are empty
      for (const cell of Array.from(el.children)) {
        const empty = cell.cloneNode(false)
        if (!cut(cell)) cell.replaceWith(empty)
      }
    } else {
      for (const child of Array.from(el.childNodes)) {
        if (!cut(child)) child.remove()
      }
    }
    return true
  }
  cut(root)
  return root
}
