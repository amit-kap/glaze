import { Donut } from "./donut"
import { links, newTab, siteLinks } from "./links"

/*
 * v2's footer: the mark on one side, the links in two columns on the other
 * (the site's own pages, then where Glaze lives elsewhere). It wears the
 * page's flavour like everything below the top bar.
 */

const columns = [
  {
    label: "Glaze",
    items: siteLinks,
  },
  {
    label: "Elsewhere",
    items: [
      { label: "GitHub", href: links.github, event: "glaze-footer-github" },
      { label: "npm", href: links.npm, event: "glaze-footer-npm" },
    ],
  },
]

export function Footer() {
  return (
    <footer data-testid="footer" className="bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-16 px-5 pt-32 pb-12 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-12 border-t pt-16">
          <a
            href="./"
            className="text-hero font-wordmark flex items-center gap-3 rounded-control outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Donut className="size-12" />
            Glaze
          </a>
          <nav aria-label="Footer" className="flex gap-24">
            {columns.map(({ label, items }) => (
              <ul
                key={label}
                aria-label={label}
                className="flex flex-col gap-3 text-title"
              >
                {items.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      data-umami-event={item.event}
                      {...newTab}
                      className="rounded-item text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            ))}
          </nav>
        </div>
        <div className="flex flex-wrap gap-4 text-caption text-muted-foreground">
          <span>MIT License</span>
          <span className="font-mono">v{__VERSION__}</span>
        </div>
      </div>
    </footer>
  )
}
