import { createRoot } from "react-dom/client"

import { ready } from "./preload"
import { Root } from "./root"

// The build pre-renders the overview into #root for crawlers and agents
// (scripts/prerender.mjs). The client renders afresh over it rather than
// hydrating: the route comes from the hash and the theme from this
// browser's saved settings, so the pre-rendered markup may not match.
const root = document.getElementById("root")!

// On any page but the overview, index.html hides the pre-rendered markup.
if (document.documentElement.hasAttribute("data-loading")) {
  root.replaceChildren()
  document.documentElement.removeAttribute("data-loading")
}

// The theme applies at once, so nothing set on <html> after the page has loaded
// is overwritten. The page draws when what it shows has loaded.
const app = createRoot(root)
app.render(<Root waiting />)
void ready(window.location.hash).then(() => app.render(<Root />))
