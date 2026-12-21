// Shared by the specs whose previews hold links.
import type * as React from "react"

/** A preview's link stays on the page: following "#" would leave it. */
export const stay = (event: React.MouseEvent) => event.preventDefault()
