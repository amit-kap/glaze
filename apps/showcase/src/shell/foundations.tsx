import { CodeBlock } from "@amit-kap/glaze/components/code-block"
import { Guardrails } from "../guardrails/page"
import { Colors } from "./colors"
import { Block, Page } from "./foundation-page"
import { STUDIO_URL } from "./links"
import { Typography } from "./typography"

function Command({ children }: { children: string }) {
  return (
    <CodeBlock
      copyLabel="Copy"
      className="h-8 max-w-full items-center rounded-control border bg-transparent px-1"
    >
      {children}
    </CodeBlock>
  )
}

const link =
  "rounded-item text-foreground underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"

function Introduction() {
  return (
    <Page title="Introduction">
      <div className="pb-8">
        <p className="max-w-150 text-body text-muted-foreground">
          Glaze is a React component library built on shadcn/ui and Base UI.
          Every color, corner, size, font, shadow and motion value is a CSS
          custom property, so one set of settings restyles everything.
        </p>
      </div>
      <Block title="Install">
        <p className="text-body text-muted-foreground">
          Needs React 19 and Tailwind CSS 4.
        </p>
        <div className="flex flex-col items-start gap-2">
          <Command>npx @amit-kap/glaze init</Command>
        </div>
      </Block>
      <Block title="Use">
        <div className="flex flex-col items-start gap-2">
          <Command>
            {'import { Button } from "@amit-kap/glaze/components/button"'}
          </Command>
        </div>
      </Block>
      <Block title="Theme">
        <p className="max-w-150 text-body text-muted-foreground">
          Edit a theme in{" "}
          <a
            href={STUDIO_URL}
            target="_blank"
            rel="noreferrer"
            className={link}
          >
            Glaze Studio
          </a>
          , export its config, then apply it.
        </p>
        <div className="flex flex-col items-start gap-2">
          <Command>npx @amit-kap/glaze init --config glaze.config.json</Command>
        </div>
      </Block>
    </Page>
  )
}

/** The pages above the components, in the side panel's order. */
export const FOUNDATIONS = [
  { id: "introduction", name: "Introduction", Content: Introduction },
  { id: "colors", name: "Colors", Content: Colors },
  { id: "guardrails", name: "Guardrails", Content: Guardrails },
  { id: "typography", name: "Typography", Content: Typography },
]
