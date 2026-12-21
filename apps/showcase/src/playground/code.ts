// Writing JSX as text.

/** Text between tags, quoted when JSX would not take it as written. */
export const jsxText = (text: string) =>
  !text || text !== text.trim() || /[{}<>&\n]|\s\s/.test(text)
    ? `{${JSON.stringify(text)}}`
    : text

/** A string prop. */
export const jsxProp = (name: string, value: string) =>
  /["\\&\n]/.test(value)
    ? `${name}={${JSON.stringify(value)}}`
    : `${name}="${value}"`

/** An element, on one line when its only child is text. */
export function jsxElement(tag: string, props: string[], children: string[]) {
  const open = [tag, ...props].join(" ")
  if (!children.length) return `<${open} />`
  const [only] = children
  if (children.length === 1 && !only.startsWith("<"))
    return `<${open}>${only}</${tag}>`
  const inner = children.join("\n").replaceAll("\n", "\n  ")
  return `<${open}>\n  ${inner}\n</${tag}>`
}
