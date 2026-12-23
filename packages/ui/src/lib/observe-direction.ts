/**
 * Calls onChange when `dir` changes on the element or anything above it (a
 * shadow host included). A change of direction moves rows without resizing
 * them, so a ResizeObserver never hears of it, and whatever was measured from
 * a row has to be measured again. Returns the cleanup.
 */
export function observeDirection(element: Element, onChange: () => void) {
  const observer = new MutationObserver(onChange)
  let node: Node | null = element
  while (node) {
    if (node instanceof Element)
      observer.observe(node, { attributeFilter: ["dir"] })
    node = node instanceof ShadowRoot ? node.host : node.parentNode
  }
  return () => observer.disconnect()
}
