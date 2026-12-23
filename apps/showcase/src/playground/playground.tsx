import * as React from "react"

import { Button } from "@amit-kap/glaze/components/button"
import { CodeBlock } from "@amit-kap/glaze/components/code-block"
import { ControlRow } from "./controls"
import type { Spec, Value } from "./types"
import { defaultsOf, hashOf, readValues, routeOf } from "./url"

// The address holds the settings. It is replaced, not pushed, so Back leaves
// the page instead of undoing one change at a time.
function useSettings(id: string, spec: Spec) {
  const [values, setValues] = React.useState(() =>
    readValues(spec.controls, window.location.hash)
  )
  React.useEffect(() => {
    // The address changed from outside: a link, or typed.
    const read = () => {
      // Another page's address leaves this one as it is until it goes.
      if (routeOf(window.location.hash)[0] === id)
        setValues(readValues(spec.controls, window.location.hash))
    }
    window.addEventListener("hashchange", read)
    return () => window.removeEventListener("hashchange", read)
  }, [id, spec])

  const write = (next: Record<string, Value>) => {
    setValues(next)
    try {
      window.history.replaceState(
        window.history.state,
        "",
        hashOf(id, spec.controls, next)
      )
    } catch {
      // Browsers limit how often the address changes; the next one catches up.
    }
  }
  return {
    values,
    set: (name: string, value: Value) => write({ ...values, [name]: value }),
    reset: () => write(defaultsOf(spec.controls)),
  }
}

/** The preview, its controls and the code for what it shows. */
export function Playground({ id, spec }: { id: string; spec: Spec }) {
  const { values, set, reset } = useSettings(id, spec)
  return (
    // The controls sit beside the preview when there is room, else under it.
    <div data-testid="playground" className="@container">
      <div className="grid gap-4 @3xl:grid-cols-[minmax(0,1fr)_--spacing(70)] @3xl:grid-rows-[auto_1fr]">
        <div
          role="group"
          aria-label="Preview"
          data-testid="playground-preview"
          className="flex min-h-120 min-w-0 items-center-safe justify-center-safe overflow-auto rounded-container border p-6 [:where(&>*)]:max-w-full"
        >
          {spec.render(values)}
        </div>
        <div className="min-w-0 @3xl:col-start-2 @3xl:row-span-2 @3xl:row-start-1">
          <div
            role="group"
            aria-label="Controls"
            data-testid="playground-controls"
            // 20px between settings, 12px between switches in a row.
            className="flex flex-col gap-5 @3xl:sticky @3xl:top-24 [&>[data-inline]+[data-inline]]:-mt-2"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-body font-strong">Controls</h2>
              <Button variant="ghost" onClick={reset}>
                Reset
              </Button>
            </div>
            {Object.entries(spec.controls)
              .filter(([, control]) => control.when?.(values) ?? true)
              .map(([name, control]) => (
                <ControlRow
                  key={name}
                  control={control}
                  value={values[name]}
                  onChange={(value) => set(name, value)}
                />
              ))}
          </div>
        </div>
        <CodeBlock
          data-testid="playground-code"
          copyLabel="Copy the code"
          className="self-start rounded-container border p-2 *:data-[slot=code-block-copy]:m-2 *:data-[slot=code-block-text]:p-2"
        >
          {spec.code(values)}
        </CodeBlock>
      </div>
    </div>
  )
}
