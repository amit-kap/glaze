import { Donut } from "./donut"
import { links } from "./links"

/*
 * v2's footer: the top bar's frosting again, closing the page. It keeps the
 * brand whatever flavour the page wears, like the top bar.
 */

const items = [
  { label: "Components", href: links.showcase },
  { label: "Studio", href: links.studio },
  { label: "Storybook", href: links.storybook },
  { label: "GitHub", href: links.github },
  { label: "npm", href: links.npm },
]

export function Footer() {
  return (
    <footer
      data-theme="glaze"
      data-testid="footer"
      className="poster bg-background text-foreground"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-5 pt-16 pb-8 sm:px-8">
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
