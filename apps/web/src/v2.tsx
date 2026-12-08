import { createRoot, hydrateRoot } from "react-dom/client"

import { Site } from "./v2-app"

// The build pre-renders the page into #root (scripts/prerender.mjs), so a
// built page hydrates that HTML; the dev server serves an empty #root.
const root = document.getElementById("root")!
if (root.hasChildNodes()) hydrateRoot(root, <Site />)
else createRoot(root).render(<Site />)
