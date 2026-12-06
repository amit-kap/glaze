import * as React from "react"

import { Donut } from "./donut"
import { Icing, type IcingSettings } from "./icing"
import { links } from "./links"

/*
 * v2's footer: the top bar's frosting again, closing the page. The page drips
 * into it from above, the way the top bar drips into the page, in the page's
 * own colour. The footer keeps the brand whatever flavour the page wears.
 */

const items = [
  { label: "Components", href: links.showcase },
  { label: "Studio", href: links.studio },
  { label: "Storybook", href: links.storybook },
  { label: "GitHub", href: links.github },
  { label: "npm", href: links.npm },
]

export function Footer({ icing }: { icing: IcingSettings }) {
  // The top bar's icing with only its first two drips, a size smaller.
  const spills = React.useMemo(() => {
    let kept = 0
    return {
      ...icing,
      scale: icing.scale * 0.7,
      drips: icing.drips.map((drip) =>
        drip.on && kept++ < 2 ? drip : { ...drip, on: false }
      ),
    }
  }, [icing])
  return (
    <footer
      data-theme="glaze"
      data-testid="footer"
      className="poster relative overflow-hidden bg-background text-foreground"
    >
      {/* A zero-height bar along the top: the icing hangs below it,
          mirrored so its drips fall on the left, across from the top bar's. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 -scale-x-100">
        <Icing settings={spills} colour="--background" />
      </div>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 pt-24 pb-6 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-8">
          <a
            href="./"
            className="text-hero flex items-center gap-3 rounded-control font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Donut className="size-12" />
            glaze
          </a>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-title">
              {items.map(({ label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="rounded-item underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="flex flex-wrap justify-between gap-4 border-t pt-6 text-caption text-muted-foreground">
          <span>MIT License</span>
          <span className="font-mono">v{__VERSION__}</span>
        </div>
      </div>
    </footer>
  )
}
