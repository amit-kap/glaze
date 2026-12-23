import { createRoot } from "react-dom/client"

import { preload } from "./preload"
import { Root } from "./root"

// The build pre-renders the overview into #root for crawlers and agents
// (scripts/prerender.mjs). The client renders afresh over it rather than
// hydrating: the route comes from the hash and the theme from this
// browser's saved settings, so the pre-rendered markup may not match.
const root = document.getElementById("root")!

// The page loads what it shows before the first draw. On a connection slower
// than this it draws anyway, with a placeholder.
const patience = new Promise((done) => setTimeout(done, 3000))

void Promise.race([preload(window.location.hash), patience]).then(() => {
  // On any page but the overview, index.html hides the pre-rendered markup.
  if (document.documentElement.hasAttribute("data-loading")) {
    root.replaceChildren()
    document.documentElement.removeAttribute("data-loading")
  }
  createRoot(root).render(<Root />)
})
