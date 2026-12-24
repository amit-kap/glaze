import { useScene } from "./factory-stage"
import { StudioShot, StudioText } from "./v2-studio"

/*
 * Studio: what it does in three steps, beside the editor itself, with a mixer
 * that stirs one glaze colour into the next.
 */

const makeMixer = async (host: HTMLElement) =>
  (await import("./factory-mixer")).createMixer(host)

export function StudioSection() {
  const [host] = useScene("mixer", makeMixer)
  return (
    <section
      aria-label="Glaze Studio"
      className="mx-auto grid w-full max-w-7xl items-center gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
    >
      <StudioText />
      <div className="relative">
        <StudioShot />
        {/* It stands before the shot's corner; the shot stays a link. */}
        <div
          ref={host}
          className="pointer-events-none absolute -inset-e-72 -bottom-22 h-84 w-146"
        />
      </div>
    </section>
  )
}
