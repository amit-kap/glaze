import { renderToString } from "react-dom/server"

import { themeScript } from "@amit-kap/glaze/theme"
import { Root, themeOptions } from "./root"

/** The showcase overview as HTML, for scripts/prerender.mjs. */
export function render() {
  return renderToString(<Root />)
}

/**
 * Glaze's no-flash script, so the pre-rendered overview shows in this
 * browser's saved theme and mode before the app runs.
 */
export function head() {
  return `<script>${themeScript(themeOptions)}</script>`
}
