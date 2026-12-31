import * as React from "react"
import { CheckIcon, XIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { cn } from "@amit-kap/glaze/lib/utils"
import { routeOf } from "../playground/url"
import { Block, Page } from "../shell/foundation-page"
import type { Example } from "./examples/kit"
import { PARTS } from "./examples/parts"
import { WORDS } from "./examples/words"
import { GROUPS, type Rule } from "./rules"

const EXAMPLES: Record<string, Example | undefined> = { ...WORDS, ...PARTS }

// Numbered over the whole list, across the groups.
const RULES = GROUPS.flatMap(({ rules }) => rules)
const NUMBERS = new Map(RULES.map(({ id }, index) => [id, index + 1]))

/**
 * One side of an example, under a line that says which it is. A fill and no
 * outline: the picture on it is often a card with its own.
 */
function Side({
  good = false,
  live = false,
  children,
}: {
  good?: boolean
  live?: boolean
  children: React.ReactNode
}) {
  const Icon = good ? CheckIcon : XIcon
  const name = good ? "Do" : "Don't"
  return (
    <div
      role="group"
      aria-label={name}
      className="flex min-w-0 flex-col overflow-clip rounded-container bg-muted"
    >
      <div className="flex h-8 items-center gap-1.5 px-3 pt-1 text-caption font-medium">
        <Icon
          aria-hidden="true"
          className={cn("size-3", good ? "text-success" : "text-destructive")}
        />
        {name}
      </div>
      {typeof children === "string" ? (
        <pre
          dir="ltr"
          className="flex-1 px-3 pt-1 pb-4 font-mono text-caption break-words whitespace-pre-wrap"
        >
          {children}
        </pre>
      ) : (
        // A picture, so nothing in it takes focus or is read out. The rule's
        // text says what it shows.
        <div
          inert={!live}
          className="flex min-h-40 flex-1 items-center-safe justify-center-safe overflow-clip px-6 pt-2 pb-10"
        >
          {children}
        </div>
      )}
    </div>
  )
}

function RuleItem({ rule }: { rule: Rule }) {
  const { id, title, why, code } = rule
  const example = EXAMPLES[id]
  const [dont, instead] = code ?? [example?.dont, example?.instead]
  return (
    <li data-rule={id} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h3 className="flex gap-2 text-body font-medium text-balance">
          <span className="min-w-5 font-normal text-muted-foreground tabular-nums">
            {NUMBERS.get(id)}
          </span>
          {title}
        </h3>
        <p className="ps-7 text-body text-pretty text-muted-foreground">
          {why}
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Side live={example?.live}>{dont}</Side>
        <Side good live={example?.live}>
          {instead}
        </Side>
      </div>
    </li>
  )
}

const onHash = (follow: () => void) => {
  window.addEventListener("hashchange", follow)
  return () => window.removeEventListener("hashchange", follow)
}

/** The group the address picks, `#/guardrails/color`. None means all. */
function useGroup() {
  const picked = React.useSyncExternalStore(
    onHash,
    () => routeOf(window.location.hash)[1],
    () => undefined
  )
  return GROUPS.find(({ id }) => id === picked)
}

const FILTERS = [{ id: undefined, name: "All", rules: RULES }, ...GROUPS]

export function Guardrails() {
  const group = useGroup()

  return (
    <Page
      title="Guardrails"
      description="Design rules for AI agents that build screens. To use them, tell your agent in AGENTS.md to follow guardrails/rules.ts from the Glaze repo. In Glaze's own code, an automatic check blocks some mistakes, such as a corner or an animation speed that is not from the theme. The rest depends on the agent, so look over the result."
    >
      <div role="group" aria-label="Show rules for" className="pb-8">
        <ul className="flex flex-wrap gap-2">
          {FILTERS.map(({ id, name, rules }) => {
            const picked = id === group?.id
            return (
              <li key={name}>
                <Button
                  variant="outline"
                  size="xs"
                  className={cn(
                    picked && "bg-selected-fill dark:bg-selected-fill"
                  )}
                  nativeButton={false}
                  aria-pressed={picked}
                  render={
                    <a href={id ? `#/guardrails/${id}` : "#/guardrails"} />
                  }
                >
                  {name}
                  <span className="text-muted-foreground tabular-nums">
                    {rules.length}
                  </span>
                </Button>
              </li>
            )
          })}
        </ul>
      </div>
      {(group ? [group] : GROUPS).map(({ id, name, description, rules }) => (
        <Block key={id} title={name} description={description}>
          <ul className="flex flex-col gap-10 pt-2">
            {rules.map((rule) => (
              <RuleItem key={rule.id} rule={rule} />
            ))}
          </ul>
        </Block>
      ))}
    </Page>
  )
}
