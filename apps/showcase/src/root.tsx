import { StrictMode } from "react"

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
export function Root({ waiting = false }: { waiting?: boolean }) {
  return (
    <StrictMode>
      <ThemeProvider {...themeOptions}>
        {waiting ? null : (
          <TooltipProvider>
            <App />
          </TooltipProvider>
        )}
      </ThemeProvider>
    </StrictMode>
  )
}
