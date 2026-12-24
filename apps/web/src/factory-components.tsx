import * as React from "react"

import { useScene } from "./factory-stage"
import { links } from "./links"
import {
  BrowseAll,
  ComponentsTitle,
  picked,
  prefetch,
  PreviewWindow,
  usePreview,
} from "./v2-components"

/*
 * The components, boxed by the factory: three stacks, a picked component in every
 * box. The box pointed at slides out and the live component is shown beside it,
 * with its name; the box leads to the component's page.
 */

/** Boxes in a stack. */
const HIGH = 6
const stacks = [0, 1, 2].map((s) => picked.slice(s * HIGH, (s + 1) * HIGH))

/** In pixels: a box's front, the window, and from the box to the window. */
const FRONT = 60
const WINDOW = 288
const GAP = 32

async function make(host: HTMLElement) {
  const { createStacks } = await import("./factory-stacks")
  // Before the first box is pointed at, so it slides out without a hitch.
  setTimeout(prefetch, 400)
  return createStacks(host)
}

function Stacks() {
  const [host, scene] = useScene("stacks", make)
  const preview = usePreview()
  const { shown, show, hide } = preview
  const [at, setAt] = React.useState({ x: 0, y: 0 })
  const open = shown ? shown.index : null
  React.useEffect(() => {
    scene.current?.pick(open)
  }, [open, scene])

  function look(index: number, box: HTMLElement) {
    const { left, right, bottom } = box.getBoundingClientRect()
    const area = host.current!.getBoundingClientRect()
    // The last stack's boxes come out to its left, where there is room.
    const last = index >= picked.length - HIGH
    setAt({
      x: (last ? left - GAP - WINDOW : right + GAP) - area.left,
      y: bottom - FRONT / 2 - area.top,
    })
    show(index)
  }

  return (
    // As wide as the page, so no shadow is cut off.
    <div
      ref={host}
      className="relative"
      onPointerLeave={hide}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) hide()
      }}
    >
      <div className="mx-auto grid w-full max-w-7xl grid-cols-3 justify-items-center px-5 pt-12 pb-20 sm:px-8">
        {stacks.map((boxes, s) => (
          <ul key={s} data-stack className="relative z-1 w-60">
            {boxes.map(({ id, name }, row) => (
              <li key={id}>
                <a
                  data-box
                  href={`${links.showcase}#/${id}`}
                  data-umami-event="glaze-component"
                  onPointerEnter={(event) =>
                    look(s * HIGH + row, event.currentTarget)
                  }
                  onFocus={(event) => look(s * HIGH + row, event.currentTarget)}
                  // The top one's lid is in sight too.
                  className={`block rounded-item outline-none focus-visible:ring-2 focus-visible:ring-ring ${row ? "h-15" : "h-45"}`}
                >
                  <span className="sr-only">{name}</span>
                </a>
              </li>
            ))}
          </ul>
        ))}
      </div>
      <PreviewWindow
        named
        preview={preview}
        style={{ left: at.x, top: at.y }}
        className="-translate-y-1/2"
      />
    </div>
  )
}

export function ComponentsSection() {
  return (
    <section
      aria-label="Components"
      className="relative isolate overflow-x-clip py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        {/* On one line, so that the stacks are in sight with it. */}
        <ComponentsTitle className="max-w-none" />
      </div>
      <Stacks />
      <div className="mx-auto flex w-full max-w-7xl px-5 sm:px-8">
        <BrowseAll />
      </div>
    </section>
  )
}
