import { StrictMode } from "react"

import "@fontsource-variable/figtree"
import "./app.css"
import { ThemeProvider } from "@amit-kap/glaze/theme"
import { TooltipProvider } from "@amit-kap/glaze/components/tooltip"
import { App } from "./app"

export const themeOptions = {
  defaultTheme: "nova",
  defaultMode: "system",
  storageKey: "glaze-showcase",
} as const

/** The showcase, as the client renders it and the build pre-renders it. */
export function Root() {
  return (
    <StrictMode>
      <ThemeProvider {...themeOptions}>
        <TooltipProvider>
          <App />
        </TooltipProvider>
      </ThemeProvider>
    </StrictMode>
  )
}
