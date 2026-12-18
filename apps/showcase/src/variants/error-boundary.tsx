import * as React from "react"

import { cn } from "@amit-kap/glaze/lib/utils"

/** Shows a line of text in place of children that failed. */
export class ErrorBoundary extends React.Component<
  { message: string; className?: string; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    const { message, className, children } = this.props
    if (!this.state.failed) return children
    return (
      <p
        data-testid="variant-error"
        className={cn("text-body text-muted-foreground", className)}
      >
        {message}
      </p>
    )
  }
}
