import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./app.css"
// opsz.css is the same "Inter Variable" family plus its optical size axis, so
// large titles and small labels are each drawn for their size.
import "@fontsource-variable/inter/opsz.css"
import "@fontsource-variable/figtree"
import "@fontsource-variable/noto-sans"
import "@fontsource-variable/playfair-display"
import "@fontsource-variable/jetbrains-mono"
import { Toaster } from "@amit-kap/glaze/components/toast"
import { TooltipProvider } from "@amit-kap/glaze/components/tooltip"
import { App } from "./app"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <TooltipProvider>
      <App />
      <Toaster />
    </TooltipProvider>
  </StrictMode>
)
