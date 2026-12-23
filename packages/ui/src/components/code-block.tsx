"use client"

import * as React from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { cn } from "@amit-kap/glaze/lib/utils"

type CodeBlockProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The text, shown and copied exactly as written. */
  children: string
  /** Shows the copy button. On by default. */
  copyable?: boolean
  /** Names the copy button, e.g. "Copy the setup command". Default "Copy". */
  copyLabel?: string
  /** Wraps long lines instead of scrolling sideways. */
  wrap?: boolean
  /** Copies the text in place of `navigator.clipboard`, e.g. through an app's own bridge. */
  copy?: (text: string) => Promise<void> | void
  /** Called after the text is copied. */
  onCopy?: () => void
  /** Called when the copy is refused, with the reason. */
  onCopyError?: (error: unknown) => void
}

/**
 * Text to be copied as written: mono type on a muted surface, scrolling
 * sideways inside its own box (it never widens its container), with a copy
 * button.
 */
function CodeBlock({
  className,
  children,
  copyable = true,
  copyLabel = "Copy",
  wrap = false,
  copy: copyText,
  onCopy,
  onCopyError,
  ...props
}: CodeBlockProps) {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    try {
      await (copyText
        ? copyText(children)
        : navigator.clipboard.writeText(children))
    } catch (error) {
      onCopyError?.(error)
      return
    }
    onCopy?.()
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div
      data-slot="code-block"
      className={cn(
        "flex min-w-0 items-start gap-1 rounded-item bg-muted",
        className
      )}
      {...props}
    >
      {/* code reads left to right in any language */}
      <pre
        dir="ltr"
        data-slot="code-block-text"
        className={cn(
          "min-w-0 flex-1 p-2 font-mono text-caption select-text",
          wrap ? "break-all whitespace-pre-wrap" : "overflow-x-auto"
        )}
      >
        {children}
      </pre>
      {copyable ? (
        <Button
          variant="ghost"
          size="icon-xs"
          data-slot="code-block-copy"
          aria-label={copied ? "Copied" : copyLabel}
          className="m-0.5 shrink-0"
          onClick={() => void copy()}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
        </Button>
      ) : null}
    </div>
  )
}

export type { CodeBlockProps }
export { CodeBlock }
