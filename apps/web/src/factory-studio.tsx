import { useScene } from "./factory-stage"
import { StudioText } from "./v2-studio"

/*
 * Studio: what it does in three steps, beside a cartoon of it: a browser that
 * tries one colour after another on the theme in it.
 */

const makeStudio = async (host: HTMLElement) =>
  (await import("./factory-studio-scene")).createStudio(host)

export function StudioSection() {
  const [host] = useScene("studio", makeStudio)
  return (
    <section
      aria-label="Glaze Studio"
      className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <StudioText />
      <div className="relative aspect-4/3">
        {/* Wider than its column, for the light on the floor. */}
        <div
          ref={host}
          className="pointer-events-none absolute -inset-x-1/8 -inset-y-12"
        />
      </div>
    </section>
  )
}
