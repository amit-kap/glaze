import { renderToString } from "react-dom/server"

import { Site } from "./v2-app"

/** The home page as HTML, for scripts/prerender.mjs. */
export function render() {
  return renderToString(<Site />)
}
