import * as React from "react"

import { Badge } from "@amit-kap/glaze/components/badge"
import { Button } from "@amit-kap/glaze/components/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@amit-kap/glaze/components/card"
import { ContrastBadge } from "@amit-kap/glaze/components/contrast-badge"
import { cn } from "@amit-kap/glaze/lib/utils"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Values } from "../types"

// The values are the class names, written out so Tailwind finds each one.
const controls = {
  background: {
    type: "enum",
    label: "Background",
    options: [
      "bg-background",
      "bg-card",
      "bg-popover",
      "bg-muted",
      "bg-secondary",
      "bg-primary",
    ],
    names: {
      "bg-background": "Background",
      "bg-card": "Card",
      "bg-popover": "Popover",
      "bg-muted": "Muted",
      "bg-secondary": "Secondary",
      "bg-primary": "Primary",
    },
    default: "bg-card",
  },
  text: {
    type: "enum",
    label: "Text",
    options: [
      "text-foreground",
      "text-muted-foreground",
      "text-primary-foreground",
      "text-destructive",
    ],
    names: {
      "text-foreground": "Main",
      "text-muted-foreground": "Muted",
      "text-primary-foreground": "On fill",
      "text-destructive": "Danger",
    },
    default: "text-foreground",
  },
  accent: {
    type: "enum",
    label: "Accent",
    options: [
      "bg-primary text-primary-foreground",
      "bg-secondary text-secondary-foreground",
      "bg-brand text-background",
      "bg-destructive text-background",
      "bg-success text-background",
    ],
    names: {
      "bg-primary text-primary-foreground": "Primary",
      "bg-secondary text-secondary-foreground": "Secondary",
      "bg-brand text-background": "Brand",
      "bg-destructive text-background": "Danger",
      "bg-success text-background": "Success",
    },
    default: "bg-primary text-primary-foreground",
  },
} as const

type Pair = { foreground: string; background: string }

// The colors the classes come to in the current theme, read from two hidden
// elements, which have no transition to catch halfway.
function usePairs({ background, text, accent }: Values<typeof controls>) {
  const card = React.useRef<HTMLSpanElement>(null)
  const fill = React.useRef<HTMLSpanElement>(null)
  const [pairs, setPairs] = React.useState<{ card: Pair; fill: Pair }>()
  React.useLayoutEffect(() => {
    const pair = (node: HTMLElement) => {
      const style = getComputedStyle(node)
      return { foreground: style.color, background: style.backgroundColor }
    }
    const read = () =>
      setPairs({ card: pair(card.current!), fill: pair(fill.current!) })
    read()
    // Light and dark change the class on <html>.
    const observer = new MutationObserver(read)
    observer.observe(document.documentElement, { attributes: true })
    return () => observer.disconnect()
  }, [background, text, accent])
  return { card, fill, pairs }
}

function Preview(values: Values<typeof controls>) {
  const { background, text, accent } = values
  const { card, fill, pairs } = usePairs(values)
  return (
    <Card className={cn("w-full max-w-80", background, text)}>
      <span ref={card} hidden className={cn(background, text)} />
      <span ref={fill} hidden className={accent} />
      <CardHeader>
        <CardTitle>Card heading</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-start gap-4">
        <p className="text-body">
          This text sits on the background, and the button and badge take the
          accent.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button className={accent}>Button</Button>
          <Badge className={accent}>Badge</Badge>
        </div>
        {pairs && (
          <div className="flex flex-wrap items-center gap-2 text-caption">
            <span className="flex items-center gap-1">
              Text <ContrastBadge {...pairs.card} />
            </span>
            <span
              className={cn("flex items-center gap-1 rounded-item p-1", accent)}
            >
              Accent <ContrastBadge {...pairs.fill} />
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export default definePlayground({
  controls,
  render(values) {
    return <Preview {...values} />
  },
  code({ background, text, accent }) {
    return jsxElement(
      "Card",
      [jsxProp("className", `${background} ${text}`)],
      [
        jsxElement("CardHeader", [], ["<CardTitle>Card heading</CardTitle>"]),
        jsxElement(
          "CardContent",
          [],
          [
            "<p>This text sits on the background.</p>",
            jsxElement("Button", [jsxProp("className", accent)], ["Button"]),
            jsxElement("Badge", [jsxProp("className", accent)], ["Badge"]),
          ]
        ),
      ]
    )
  },
})
