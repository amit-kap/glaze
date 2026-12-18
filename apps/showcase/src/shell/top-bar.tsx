import { ArrowUpRightIcon, InfoIcon, MoonIcon, SunIcon } from "lucide-react"

import { Button, buttonVariants } from "@amit-kap/glaze/components/button"
import { CodeBlock } from "@amit-kap/glaze/components/code-block"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@amit-kap/glaze/components/popover"
import { SidebarTrigger } from "@amit-kap/glaze/components/sidebar"
import { cn } from "@amit-kap/glaze/lib/utils"
import { useTheme } from "@amit-kap/glaze/theme"
import { SearchField } from "../search/search-field"
import { GITHUB_URL, HOME_URL, STUDIO_URL } from "./links"
import { GlazeLogo, ReactLogo, TailwindLogo } from "./logos"

// The bar is the brand, the same in light and dark, so its buttons take the
// brand's colours and not the theme's.
const barButton =
  "border-glaze-paper/16 bg-transparent text-glaze-paper hover:bg-glaze-paper/12 hover:text-glaze-paper focus-visible:border-glaze-paper focus-visible:ring-glaze-paper/40 aria-expanded:bg-glaze-paper/12 aria-expanded:text-glaze-paper dark:border-glaze-paper/16 dark:bg-transparent dark:hover:bg-glaze-paper/12 dark:aria-expanded:bg-glaze-paper/12"

function ModeButton() {
  const { resolvedMode, setMode } = useTheme()
  const dark = resolvedMode === "dark"
  return (
    <Button
      variant="outline"
      size="icon-lg"
      className={barButton}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setMode(dark ? "light" : "dark")}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </Button>
  )
}

function InfoButton() {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            className={cn(
              barButton,
              "border-transparent dark:border-transparent"
            )}
            aria-label="About Glaze"
          />
        }
      >
        <InfoIcon />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        className="w-90 max-w-(--available-width) gap-4 p-5"
      >
        <div className="flex items-center justify-between">
          <span className="text-body font-strong">Glaze {__VERSION__}</span>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 rounded-item text-caption font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            GitHub
            <ArrowUpRightIcon className="size-3" />
          </a>
        </div>
        <CodeBlock
          copyLabel="Copy the install command"
          className="items-center rounded-control px-1 py-1"
        >
          npx @amit-kap/glaze init
        </CodeBlock>
        <div className="flex flex-col gap-2">
          <span className="text-caption text-muted-foreground">
            Prerequisites
          </span>
          <div className="flex items-center gap-5 text-body">
            <span className="flex items-center gap-2">
              <ReactLogo className="size-4 text-muted-foreground" />
              React 19
            </span>
            <span className="flex items-center gap-2">
              <TailwindLogo className="size-4 text-muted-foreground" />
              Tailwind 4
            </span>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

/** The bar on top of both pages. */
export function TopBar() {
  return (
    <header
      data-testid="top-bar"
      className="bg-glaze-ink text-glaze-paper sticky top-0 z-sticky flex h-20 w-full shrink-0 items-center gap-4 px-4 sm:px-6"
    >
      <div className="flex flex-1 items-center gap-2">
        <SidebarTrigger className="text-glaze-paper hover:bg-glaze-paper/12 hover:text-glaze-paper md:hidden" />
        <a
          href={HOME_URL}
          aria-label="Glaze"
          className="focus-visible:ring-glaze-paper flex items-center gap-3 rounded-control outline-none focus-visible:ring-2"
        >
          <GlazeLogo className="text-glaze-pink size-10 shrink-0" />
          <span className="flex flex-col max-sm:hidden">
            <span className="font-brand text-wordmark">Glaze</span>
            <span className="text-glaze-frost text-caption whitespace-nowrap">
              React component library
            </span>
          </span>
        </a>
      </div>
      <SearchField />
      <div className="flex flex-1 items-center justify-end gap-2">
        <InfoButton />
        <ModeButton />
        <a
          href={STUDIO_URL}
          target="_blank"
          rel="noreferrer"
          className={cn(
            buttonVariants({ size: "lg" }),
            "bg-glaze-pink text-glaze-ink hover:bg-glaze-frost focus-visible:ring-glaze-paper/40 border-0 px-4"
          )}
        >
          Customize
          <ArrowUpRightIcon />
        </a>
      </div>
    </header>
  )
}
