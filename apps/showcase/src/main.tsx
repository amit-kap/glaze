import { createRoot } from "react-dom/client"

import { Root } from "./root"

// The build pre-renders the overview into #root for crawlers and agents
// (scripts/prerender.mjs). The client renders afresh over it rather than
// hydrating: the route comes from the hash and the theme from this
// browser's saved settings, so the pre-rendered markup may not match.
createRoot(document.getElementById("root")!).render(<Root />)
