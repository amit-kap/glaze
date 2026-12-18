import * as React from "react"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { CopyIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@amit-kap/glaze/components/avatar"
import { Bubble, BubbleContent } from "@amit-kap/glaze/components/bubble"
import { Button } from "@amit-kap/glaze/components/button"
import { CodeBlock } from "@amit-kap/glaze/components/code-block"
import { Density } from "@amit-kap/glaze/components/density"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from "@amit-kap/glaze/components/message"
import { Reply, Sample, SampleRtl } from "../examples/typeset/sample"
import { revealPrefix } from "../examples/typeset/stream"

const meta = {
  title: "Components/Typeset",
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "A class, not a component: `typeset` styles plain rendered HTML (markdown output, a chat reply) in the theme's type tokens, with no classes on the elements inside. It covers headings, paragraphs, bold, italic and struck text, links, nested lists, to-dos, quotes, inline code, code blocks, tables, rules, images, keys and definition lists. `typeset-compact` is the dense version, and `not-typeset` on a part leaves it alone, so a real Glaze component can sit inside. Space goes only above a block and lines wrap plainly, so a reply that is still arriving never moves what is already on screen.",
      },
    },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

const frame = "flex w-full justify-center p-6"

// --- Basic ----------------------------------------------------------------

export const Default: Story = {
  render: () => (
    <div className={frame}>
      <div className="typeset w-xl max-w-full">
        <Sample />
      </div>
    </div>
  ),
}

export const Compact: Story = {
  render: () => (
    <div className={frame}>
      <div className="typeset-compact w-md max-w-full">
        <Sample />
      </div>
    </div>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div className={frame} dir="rtl">
      <div className="typeset w-xl max-w-full">
        <SampleRtl />
      </div>
    </div>
  ),
}

// --- Parts ----------------------------------------------------------------

export const OptOut: Story = {
  render: () => (
    <div className={frame}>
      <div className="typeset w-xl max-w-full">
        <h2>Leave a part alone</h2>
        <p>
          Put <code>not-typeset</code> on a part and nothing inside it is
          styled, so a Glaze component keeps its own look.
        </p>
        <div className="not-typeset">
          <CodeBlock>npx @amit-kap/glaze init</CodeBlock>
        </div>
        <p>
          The text round it still follows the rhythm.{" "}
          <span className="not-typeset">
            <Button size="xs" variant="outline">
              Copy
            </Button>
          </span>
        </p>
        <ul className="not-typeset ps-4">
          <li>This list is not styled: no bullets, no space.</li>
          <li>It keeps only the text size it inherits.</li>
        </ul>
      </div>
    </div>
  ),
}

export const WideTable: Story = {
  render: () => (
    <div className={frame}>
      <div className="typeset w-md max-w-full">
        <p>A wide table scrolls inside its own box, not the page.</p>
        <table>
          <thead>
            <tr>
              <th>Component</th>
              <th>Story</th>
              <th>Tile</th>
              <th>Docs</th>
              <th>Tests</th>
              <th>Release</th>
              <th>Owner</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Button</td>
              <td>Yes</td>
              <td>Yes</td>
              <td>Yes</td>
              <td>Yes</td>
              <td>0.7.0</td>
              <td>Amit</td>
            </tr>
            <tr>
              <td>Typeset</td>
              <td>Yes</td>
              <td>Yes</td>
              <td>Yes</td>
              <td>Yes</td>
              <td>Next</td>
              <td>Amit</td>
            </tr>
          </tbody>
        </table>
        <p>The text after it keeps its place.</p>
      </div>
    </div>
  ),
}

export const UnderCompactDensity: Story = {
  render: () => (
    <div className={frame}>
      <Density value="compact" className="typeset w-xl max-w-full">
        <Sample />
      </Density>
    </div>
  ),
}

// --- In a chat ------------------------------------------------------------

export const InAMessage: Story = {
  render: () => (
    <div className={frame}>
      <MessageGroup className="w-xl max-w-full gap-6">
        <Message align="end">
          <MessageContent>
            <Bubble>
              <BubbleContent>How do I ship a release?</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
        <Message>
          <MessageAvatar>
            <Avatar>
              <AvatarFallback>G</AvatarFallback>
            </Avatar>
          </MessageAvatar>
          <MessageContent>
            <MessageHeader>Glaze</MessageHeader>
            <Bubble variant="ghost">
              <BubbleContent>
                <div className="typeset">
                  <Reply />
                </div>
              </BubbleContent>
            </Bubble>
            <MessageFooter>
              <Button variant="ghost" size="icon" aria-label="Copy">
                <CopyIcon />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Like">
                <ThumbsUpIcon />
              </Button>
              <Button variant="ghost" size="icon" aria-label="Dislike">
                <ThumbsDownIcon />
              </Button>
            </MessageFooter>
          </MessageContent>
        </Message>
      </MessageGroup>
    </div>
  ),
}

// --- Streaming ------------------------------------------------------------

// Shows a reply arriving word by word, as a markdown renderer would build it
// (examples/typeset/stream.ts). Nothing already on screen moves.
function StreamingReply({ className }: { className: string }) {
  const source = React.useRef<HTMLDivElement>(null)
  const target = React.useRef<HTMLDivElement>(null)
  const [round, setRound] = React.useState(0)
  const [done, setDone] = React.useState(false)

  React.useEffect(() => {
    const from = source.current
    const to = target.current
    if (!from || !to) return
    let step = 0
    setDone(false)
    const draw = () => {
      const shown = revealPrefix(from, step)
      to.replaceChildren(...Array.from(shown.childNodes))
      return (
        shown.textContent === from.textContent &&
        shown.querySelectorAll("*").length === from.querySelectorAll("*").length
      )
    }
    const timer = setInterval(() => {
      step += 1
      if (draw()) {
        clearInterval(timer)
        setDone(true)
      }
    }, 30)
    draw()
    return () => clearInterval(timer)
  }, [round])

  return (
    <div className="flex w-xl max-w-full flex-col gap-4">
      <div hidden ref={source}>
        <Sample />
      </div>
      <div ref={target} className={className} />
      <div>
        <Button
          size="xs"
          variant="outline"
          disabled={!done}
          onClick={() => setRound((r) => r + 1)}
        >
          Replay
        </Button>
      </div>
    </div>
  )
}

export const Streaming: Story = {
  render: () => (
    <div className={frame}>
      <StreamingReply className="typeset" />
    </div>
  ),
}

export const StreamingCompact: Story = {
  render: () => (
    <div className={frame}>
      <StreamingReply className="typeset-compact" />
    </div>
  ),
}
