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

/** An element, on one line when its only child is text. Several props that
    would not fit one line take a line each. */
export function jsxElement(tag: string, props: string[], children: string[]) {
  let open = [tag, ...props].join(" ")
  const long = props.length > 1 && open.length > 72
  if (long) open = [tag, ...props].join("\n  ")
  if (!children.length) return `<${open}${long ? "\n" : " "}/>`
  if (long) open += "\n"
  const [only] = children
  // Text or a short expression stays between the tags.
  if (children.length === 1 && !only.startsWith("<") && !only.includes("\n"))
    return `<${open}>${only}</${tag}>`
  const inner = children.join("\n").replaceAll("\n", "\n  ")
  return `<${open}>\n  ${inner}\n</${tag}>`
}
