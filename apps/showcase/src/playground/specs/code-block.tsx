import { CodeBlock } from "@amit-kap/glaze/components/code-block"
import { jsxElement } from "../code"
import { definePlayground } from "../types"

const controls = {
  text: {
    type: "text",
    label: "Text",
    default:
      "npx shadcn@latest add https://ui.shadcn.com/r/styles/base-nova/button.json",
    multiline: true,
  },
  wrap: { type: "boolean", label: "Wrap", default: false },
  copyable: { type: "boolean", label: "Copy button", default: true },
} as const

export default definePlayground({
  controls,
  render({ text, wrap, copyable }) {
    return (
      <CodeBlock wrap={wrap} copyable={copyable} className="w-full max-w-sm">
        {text}
      </CodeBlock>
    )
  },
  code({ text, wrap, copyable }) {
    return jsxElement(
      "CodeBlock",
      [...(wrap ? ["wrap"] : []), ...(copyable ? [] : ["copyable={false}"])],
      [`{${JSON.stringify(text)}}`]
    )
  },
})
