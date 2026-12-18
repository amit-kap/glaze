import { StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"

import "./app.css"
import { Toaster } from "@amit-kap/glaze/components/toast"
import { TooltipProvider } from "@amit-kap/glaze/components/tooltip"
import { ThemeProvider } from "@amit-kap/glaze/theme"
import { CELL_SECTIONS } from "./cells"
import { components } from "./variants/registry"

// A test surface for e2e/cells.spec.ts, served by the dev server only (it is
// not part of the build): the small demos at the sizes the grid page draws
// them, with no more layout than that. Light or dark follows the system.

const COLS = { 2: "col-span-2", 3: "col-span-3" }
const names = new Map(components.map(({ id, name }) => [id, name]))

export function CellsPage() {
  return (
    <StrictMode>
      <ThemeProvider
        defaultTheme="nova"
        defaultMode="system"
        storageKey="glaze-cells"
      >
        <TooltipProvider>
          <main className="w-360">
            {CELL_SECTIONS.map(({ title, cells }) => (
              <section key={title} data-section={title}>
                <h2 className="flex h-16 items-center border-b bg-muted/50 px-3 text-title font-medium">
                  {title}
                </h2>
                <div className="grid auto-rows-[--spacing(38)] grid-cols-6">
                  {cells.map(({ id, demo: Demo, cols, rows }) => (
                    <div
                      key={id}
                      data-cell={id}
                      className={`flex min-w-0 flex-col border-e border-b p-3 ${cols ? COLS[cols] : ""} ${rows ? "row-span-2" : ""}`}
                    >
                      <div className="h-4 shrink-0 text-caption font-medium">
                        {names.get(id)}
                      </div>
                      <div
                        data-preview
                        className="flex min-h-0 flex-1 items-center justify-center"
                      >
                        <Demo />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </main>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </StrictMode>
  )
}

// The spec also renders the page on the server, where there is no document,
// and puts the markup in #root for the browser to hydrate.
if (typeof document !== "undefined") {
  const root = document.getElementById("root")!
  if (root.hasChildNodes()) hydrateRoot(root, <CellsPage />)
  else createRoot(root).render(<CellsPage />)
}
