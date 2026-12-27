import * as React from "react"
import { CheckIcon, CopyIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { installCommand } from "./links"

/** The install command with its copy button; `onCopy` hears of a copy. */
export function Install({ onCopy }: { onCopy?: () => void }) {
  const [copied, setCopied] = React.useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(installCommand)
      setCopied(true)
      onCopy?.()
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard blocked: the command stays selectable.
    }
  }
  return (
    <div
      data-testid="install-command"
      className="flex h-control-lg w-fit max-w-full items-center gap-2 rounded-control border ps-3 pe-1"
    >
      <code className="min-w-0 truncate font-mono select-all">
        {installCommand}
      </code>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Copy install command"
        onClick={copy}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Button>
    </div>
  )
}
