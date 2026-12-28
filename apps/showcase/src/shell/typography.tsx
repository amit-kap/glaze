import * as React from "react"

import { cn } from "@amit-kap/glaze/lib/utils"
import { Block, Code, Page } from "./foundation-page"

// Every class is written out in full, so Tailwind finds it.
const FAMILIES = [
  ["Sans", "font-sans"],
  ["Heading", "font-heading"],
  ["Mono", "font-mono"],
] as const

const SIZES = [
  ["text-display", "Good morning, Maya", "Page headlines, big figures"],
  ["text-heading", "Orders this week", "Headings in a page or panel"],
  ["text-title", "Delete this project?", "Titles of dialogs and cards"],
  ["text-body", "Your changes are saved as you type.", "The default"],
  ["text-caption", "Edited 2 minutes ago", "Badges, hints, second lines"],
  ["text-micro", "Esc", "Key caps, chart ticks"],
] as const

const WEIGHTS = [
  ["Normal", "font-normal", "Reading text"],
  ["Medium", "font-medium", "Labels, buttons, titles"],
  ["Strong", "font-strong", "The one thing that stands out"],
] as const

/** What the page's theme gives an element, read once it is drawn. */
function useStyle<T extends HTMLElement>(
  read: (style: CSSStyleDeclaration) => string
) {
  const ref = React.useRef<T>(null)
  const [value, setValue] = React.useState("")
  React.useLayoutEffect(() => {
    const update = () => setValue(read(getComputedStyle(ref.current!)))
    update()
  }, [read])
  return [ref, value] as const
}

const pixels = (value: string) => Math.round(parseFloat(value) * 10) / 10

const fontName = (style: CSSStyleDeclaration) =>
  style.fontFamily.split(",")[0].replace(/["']| Variable/g, "")
const sizeAndLine = (style: CSSStyleDeclaration) =>
  `${pixels(style.fontSize)} / ${pixels(style.lineHeight)}`
const weightOf = (style: CSSStyleDeclaration) => style.fontWeight

function Family({ name, family }: { name: string; family: string }) {
  const [ref, font] = useStyle<HTMLDivElement>(fontName)
  return (
    <li className="flex min-w-0 flex-col gap-6 rounded-container border p-6">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-body font-medium">{name}</span>
        <Code>{family}</Code>
      </div>
      <div ref={ref} className={cn("flex flex-col gap-4", family)}>
        <span aria-hidden="true" className="text-specimen">
          Aa
        </span>
        <span className="text-title font-medium">{font}</span>
        <p
          dir="ltr"
          className="text-body break-all text-muted-foreground in-[[dir=rtl]]:text-end"
        >
          ABCDEFGHIJKLMNOPQRSTUVWXYZ
          <br />
          abcdefghijklmnopqrstuvwxyz
          <br />
          0123456789 &amp;@#%?!
        </p>
      </div>
    </li>
  )
}

function Size({
  size,
  sample,
  use,
}: {
  size: string
  sample: string
  use: string
}) {
  const [ref, value] = useStyle<HTMLSpanElement>(sizeAndLine)
  return (
    <li className="grid items-baseline gap-x-6 gap-y-1 p-4 sm:grid-cols-[minmax(0,1fr)_--spacing(28)_--spacing(16)] lg:grid-cols-[minmax(0,1fr)_--spacing(56)_--spacing(28)_--spacing(16)]">
      <span ref={ref} className={size}>
        {sample}
      </span>
      <span className="text-body text-muted-foreground sm:max-lg:hidden">
        {use}
      </span>
      <Code>{size}</Code>
      <span
        dir="ltr"
        className="text-caption text-muted-foreground tabular-nums sm:text-end"
      >
        {value}
      </span>
    </li>
  )
}

function Weight({
  name,
  weight,
  use,
}: {
  name: string
  weight: string
  use: string
}) {
  const [ref, value] = useStyle<HTMLSpanElement>(weightOf)
  return (
    <li className="flex min-w-0 flex-col gap-6 rounded-container border p-6">
      <div className="flex items-baseline justify-between gap-4">
        <Code>{weight}</Code>
        <span className="text-caption text-muted-foreground tabular-nums">
          {value}
        </span>
      </div>
      <span ref={ref} className={cn("text-specimen", weight)}>
        {name}
      </span>
      <span className="text-body text-muted-foreground">{use}</span>
    </li>
  )
}

/** One line of the report, with its classes beside it. */
function Line({
  styles,
  as: Tag = "p",
  children,
}: {
  styles: string
  as?: "p" | "h3" | "h4"
  children: React.ReactNode
}) {
  return (
    <div className="grid items-baseline gap-x-8 gap-y-1 md:grid-cols-[--spacing(64)_minmax(0,1fr)]">
      <Code>{styles}</Code>
      <Tag className={cn("max-w-150", styles)}>{children}</Tag>
    </div>
  )
}

export function Typography() {
  return (
    <Page title="Typography" wide>
      <Block
        title="Families"
        description="Sans for the interface, Heading for titles, Mono for code and data. A theme can change each one."
      >
        <ul className="grid gap-4 md:grid-cols-3">
          {FAMILIES.map(([name, family]) => (
            <Family key={family} name={name} family={family} />
          ))}
        </ul>
      </Block>
      <Block
        title="Scale"
        description="Six sizes, each with its own line height, in pixels. Pick one by what the text is for."
      >
        <ul className="divide-y rounded-container border">
          {SIZES.map(([size, sample, use]) => (
            <Size key={size} size={size} sample={sample} use={use} />
          ))}
        </ul>
      </Block>
      <Block
        title="Weights"
        description="Three levels of emphasis. Most text is normal, and strong is for what should stand out."
      >
        <ul className="grid gap-4 md:grid-cols-3">
          {WEIGHTS.map(([name, weight, use]) => (
            <Weight key={weight} name={name} weight={weight} use={use} />
          ))}
        </ul>
      </Block>
      <Block
        title="In use"
        description="A short report set only in these styles, with the classes of each line beside it."
      >
        <article className="flex flex-col gap-6 rounded-container border p-6 md:py-10">
          <Line as="h3" styles="text-display font-strong">
            Sales report, November
          </Line>
          <Line styles="text-caption text-muted-foreground">
            Written by Maya Levi on 2 December
          </Line>
          <Line styles="text-body">
            Orders grew for the third month in a row. Most of the growth came
            from returning customers, who now place half of all orders.
          </Line>
          <Line as="h4" styles="text-heading font-strong">
            What changed
          </Line>
          <Line styles="text-body">
            Checkout went from four steps to two, and fewer people left before
            paying.
          </Line>
          <Line styles="text-title font-medium">Next: faster delivery</Line>
          <Line styles="text-body text-muted-foreground">
            We start with the two largest cities in January.
          </Line>
          <Line styles="font-mono text-caption">report-2026-11.csv</Line>
        </article>
      </Block>
    </Page>
  )
}
