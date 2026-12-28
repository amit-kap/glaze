import * as React from "react"
import { CheckIcon, CopyIcon, MoonIcon, SunIcon } from "lucide-react"

import { Badge } from "@amit-kap/glaze/components/badge"
import { contrastLevel } from "@amit-kap/glaze/components/contrast-badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@amit-kap/glaze/components/table"
import { contrastRatio, parseColor } from "@amit-kap/glaze/lib/color"
import { cn } from "@amit-kap/glaze/lib/utils"
import { resolveToken } from "@amit-kap/glaze/theme"
import { Block, Code, Page } from "./foundation-page"

const MODES = ["light", "dark"] as const
type Mode = (typeof MODES)[number]

const MODE_NAMES = { light: "Light", dark: "Dark" }
const MODE_ICONS = { light: SunIcon, dark: MoonIcon }

/** A fill, with the text that goes on it, or a text or line color in use. */
type Swatch = { token: string; fill?: string; text?: string; line?: string }

// Written out in full, so Tailwind finds each class.
const GROUPS: {
  title: string
  description: string
  columns?: string
  swatches: Swatch[]
}[] = [
  {
    title: "Surfaces",
    description:
      "The layers of an app: the page, the cards on it, the popups over it and the sidebar beside it.",
    swatches: [
      { token: "background", fill: "bg-background", text: "text-foreground" },
      { token: "card", fill: "bg-card", text: "text-card-foreground" },
      { token: "popover", fill: "bg-popover", text: "text-popover-foreground" },
      { token: "sidebar", fill: "bg-sidebar", text: "text-sidebar-foreground" },
    ],
  },
  {
    title: "Fills",
    description:
      "Backgrounds for buttons, highlights and quiet areas, each with the text color that goes on it.",
    swatches: [
      { token: "primary", fill: "bg-primary", text: "text-primary-foreground" },
      { token: "brand", fill: "bg-brand", text: "text-brand-ink" },
      {
        token: "secondary",
        fill: "bg-secondary",
        text: "text-secondary-foreground",
      },
      { token: "accent", fill: "bg-accent", text: "text-accent-foreground" },
      { token: "muted", fill: "bg-muted", text: "text-muted-foreground" },
    ],
    columns: "lg:grid-cols-5",
  },
  {
    title: "Text",
    description:
      "One color for the text you read, and a muted one for the text that supports it.",
    swatches: [
      { token: "foreground", text: "text-foreground" },
      { token: "muted-foreground", text: "text-muted-foreground" },
    ],
  },
  {
    title: "Lines",
    description:
      "Borders around surfaces, the outline of form fields, and the ring for keyboard focus.",
    swatches: [
      { token: "border", line: "border border-border" },
      { token: "input", line: "border border-input" },
      { token: "ring", line: "ring-2 ring-ring" },
    ],
  },
  {
    title: "Status",
    description:
      "Colors that say how something went or where it stands. Never for decoration.",
    swatches: [
      { token: "destructive", fill: "bg-destructive" },
      { token: "success", fill: "bg-success" },
      { token: "warning", fill: "bg-warning" },
      { token: "status-info", fill: "bg-status-info" },
      { token: "status-progress", fill: "bg-status-progress" },
      { token: "status-neutral", fill: "bg-status-neutral" },
    ],
    columns: "lg:grid-cols-3",
  },
  {
    title: "Charts",
    description: "Five colors for the series of a chart, used in order.",
    swatches: [
      { token: "chart-1", fill: "bg-chart-1" },
      { token: "chart-2", fill: "bg-chart-2" },
      { token: "chart-3", fill: "bg-chart-3" },
      { token: "chart-4", fill: "bg-chart-4" },
      { token: "chart-5", fill: "bg-chart-5" },
    ],
    columns: "lg:grid-cols-5",
  },
  {
    title: "Marks",
    description:
      "For marks drawn over a design or a photo. They are the same in light and dark.",
    swatches: [
      { token: "mark-1", fill: "bg-mark-1" },
      { token: "mark-2", fill: "bg-mark-2" },
    ],
  },
]

/** The hex values of tokens in light and dark, read from the page. */
function useHexes(tokens: readonly string[]) {
  const [hexes, setHexes] = React.useState<Record<string, string>>({})
  React.useLayoutEffect(() => {
    const read = () => {
      const next: Record<string, string> = {}
      for (const token of tokens)
        for (const mode of MODES)
          next[`${mode} ${token}`] = resolveToken(token, mode) ?? ""
      setHexes(next)
    }
    read()
  }, [tokens])
  return (token: string, mode: Mode) => hexes[`${mode} ${token}`] ?? ""
}

function Half({ mode, swatch }: { mode: Mode; swatch: Swatch }) {
  const { token, fill, text, line } = swatch
  return (
    // The page's color is under a color that lets it through.
    <span className={cn("flex flex-1 bg-background", mode)}>
      <span
        {...(fill && {
          [mode === "light" ? "data-swatch" : "data-swatch-dark"]: token,
        })}
        className={cn("flex flex-1 items-center justify-center", fill)}
      >
        {text && (
          <span className={cn("text-display font-strong", text)}>Aa</span>
        )}
        {line && <span className={cn("h-10 w-1/2 rounded-control", line)} />}
      </span>
    </span>
  )
}

function Tile({
  swatch,
  hex,
}: {
  swatch: Swatch
  hex: ReturnType<typeof useHexes>
}) {
  const name = `--${swatch.token}`
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(name)
    } catch {
      return
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 1500)
  }
  const Icon = copied ? CheckIcon : CopyIcon
  const [light, dark] = MODES.map((mode) => hex(swatch.token, mode))
  // Said once when it is the same in both.
  const values = light === dark ? [light] : [light, dark]
  return (
    <button
      type="button"
      aria-label={`${copied ? "Copied" : "Copy"} ${name}`}
      onClick={() => void copy()}
      className="group/tile flex w-full flex-col overflow-clip rounded-container border text-start outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* Light is always first, as the values under it are. */}
      <span aria-hidden="true" className="flex h-24 w-full border-b">
        {MODES.map((mode) => (
          <Half key={mode} mode={mode} swatch={swatch} />
        ))}
      </span>
      <span className="flex w-full flex-col gap-2 p-3">
        <span className="flex items-center justify-between gap-2">
          <code
            dir="ltr"
            className="min-w-0 truncate font-mono text-caption font-medium"
          >
            {name}
          </code>
          <Icon
            aria-hidden="true"
            className={cn(
              "size-3.5 shrink-0 text-muted-foreground transition-opacity duration-(--duration-fade-fast) ease-standard group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100",
              !copied && "opacity-0 max-sm:hidden"
            )}
          />
        </span>
        <span className="flex w-full">
          {values.map((value, index) => (
            <span key={index} className="flex-1">
              <Code>{value}</Code>
            </span>
          ))}
        </span>
      </span>
    </button>
  )
}

const ON = [
  ["background", "bg-background"],
  ["card", "bg-card"],
  ["muted", "bg-muted"],
] as const
const READ = [
  ["foreground", "text-foreground"],
  ["muted-foreground", "text-muted-foreground"],
  ["destructive", "text-destructive"],
  ["success", "text-success"],
  ["warning", "text-warning"],
  ["status-info", "text-status-info"],
  ["status-progress", "text-status-progress"],
  ["status-neutral", "text-status-neutral"],
] as const

function Contrast({
  mode,
  hex,
}: {
  mode: Mode
  hex: ReturnType<typeof useHexes>
}) {
  const Icon = MODE_ICONS[mode]
  return (
    <div
      className={cn(
        "min-w-0 overflow-clip rounded-container border bg-background text-foreground",
        mode
      )}
    >
      <Table aria-label={MODE_NAMES[mode]}>
        <TableHeader>
          <TableRow>
            <TableHead scope="col" className="ps-4">
              <span className="flex items-center gap-2">
                <Icon aria-hidden="true" className="size-4" />
                {MODE_NAMES[mode]}
              </span>
            </TableHead>
            {ON.map(([surface]) => (
              <TableHead key={surface} scope="col">
                <Code>{surface}</Code>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {READ.map(([color, text]) => (
            <TableRow key={color}>
              <TableHead scope="row" className="ps-4">
                <Code>{color}</Code>
              </TableHead>
              {ON.map(([surface, fill]) => {
                const read = parseColor(hex(color, mode))
                const behind = parseColor(hex(surface, mode))
                const ratio = read && behind && contrastRatio(read, behind)
                return (
                  <TableCell key={surface} className={fill}>
                    {ratio && (
                      <span
                        className={cn(
                          "flex items-center gap-2 font-medium",
                          text
                        )}
                      >
                        {ratio.toFixed(2)}
                        <Badge
                          size="sm"
                          variant="outline"
                          className="border-current text-current"
                        >
                          {contrastLevel(ratio)}
                        </Badge>
                      </span>
                    )}
                  </TableCell>
                )
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

const TOKENS = [
  ...new Set([
    ...GROUPS.flatMap(({ swatches }) => swatches.map(({ token }) => token)),
    ...ON.map(([token]) => token),
    ...READ.map(([token]) => token),
  ]),
]

export function Colors() {
  const hex = useHexes(TOKENS)
  return (
    <Page
      title="Colors"
      description="The default colors of Nova, the theme Glaze comes with. Your own theme can change every one of them."
      wide
    >
      {GROUPS.map(({ title, description, columns, swatches }) => (
        <Block key={title} title={title} description={description}>
          <ul
            className={cn(
              "grid grid-cols-2 gap-4",
              columns ?? "lg:grid-cols-4"
            )}
          >
            {swatches.map((swatch) => (
              <li key={swatch.token} className="min-w-0">
                <Tile swatch={swatch} hex={hex} />
              </li>
            ))}
          </ul>
        </Block>
      ))}
      <Block
        title="Contrast"
        description="How well each text color reads on a surface. Small text needs AA, a ratio of 4.5 or more."
      >
        <div className="grid gap-4 xl:grid-cols-2">
          {MODES.map((mode) => (
            <Contrast key={mode} mode={mode} hex={hex} />
          ))}
        </div>
      </Block>
    </Page>
  )
}
