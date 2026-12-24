import { useScene } from "./factory-stage"
import { Footer } from "./v2-footer"
import { Install } from "./v2-hero"

/*
 * The page's end: the install command once more, and the scooter that delivers
 * it on the footer's own line.
 */

const makeDelivery = async (host: HTMLElement) =>
  (await import("./factory-delivery")).createDelivery(host)

export function Closing() {
  const [host, delivery] = useScene("delivery", makeDelivery)
  return (
    <>
      <section
        aria-label="Install"
        className="mx-auto flex w-full max-w-7xl flex-col items-center gap-8 px-5 pt-24 pb-28 text-center sm:px-8"
      >
        <div className="flex flex-col items-center gap-4">
          <h2 className="text-hero font-medium text-balance">
            Delivered in one command.
          </h2>
          <p className="text-hero-body max-w-xl text-balance text-muted-foreground">
            It installs the package, imports the styles and wraps your app in{" "}
            <code className="font-mono">ThemeProvider</code>.
          </p>
        </div>
        <Install onCopy={() => delivery.current?.leave()} />
      </section>
      <div className="relative">
        <Footer />
        {/* The footer's line is 8rem down; the scooter's road is on it. */}
        <div
          ref={host}
          className="pointer-events-none absolute inset-x-0 top-32 h-60 -translate-y-[calc(100%-1.75rem)]"
        />
      </div>
    </>
  )
}
