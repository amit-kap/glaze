import * as React from "react"

import { Bubble, BubbleContent } from "@amit-kap/glaze/components/bubble"
import { Button } from "@amit-kap/glaze/components/button"
import { Message, MessageContent } from "@amit-kap/glaze/components/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@amit-kap/glaze/components/message-scroller"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Values } from "../types"

const LINES = [
  "Can you look at the failing build?",
  "Sure. The type check fails on one file.",
  "Which one?",
  "The settings page. A prop was renamed.",
  "Can you fix it?",
  "Done. The build passes now.",
]

const controls = {
  position: {
    type: "enum",
    label: "Opens at",
    options: ["start", "end", "last-anchor"],
    names: { start: "Start", end: "End", "last-anchor": "Last turn" },
    default: "end",
  },
  count: { type: "number", label: "Messages", default: 8, min: 2, max: 20 },
  autoScroll: { type: "boolean", label: "Follow new messages", default: false },
  button: { type: "boolean", label: "Scroll button", default: true },
} as const

// Send adds a message, to see what the scroller does with it.
function Preview({
  position,
  count,
  autoScroll,
  button,
}: Values<typeof controls>) {
  const [sent, setSent] = React.useState(0)
  const messages = Array.from({ length: count + sent }, (_, index) => ({
    id: String(index),
    text: LINES[index % LINES.length],
    mine: index % 2 === 0,
  }))
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="h-80 rounded-container border">
        <MessageScrollerProvider
          autoScroll={autoScroll}
          defaultScrollPosition={position}
        >
          <MessageScroller>
            <MessageScrollerViewport>
              <MessageScrollerContent className="p-4">
                {messages.map(({ id, text, mine }) => (
                  <MessageScrollerItem
                    key={id}
                    messageId={id}
                    scrollAnchor={mine}
                  >
                    <Message align={mine ? "end" : "start"}>
                      <MessageContent>
                        <Bubble variant={mine ? "default" : "muted"}>
                          <BubbleContent>{text}</BubbleContent>
                        </Bubble>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            {button && <MessageScrollerButton />}
          </MessageScroller>
        </MessageScrollerProvider>
      </div>
      <Button
        variant="outline"
        className="self-center"
        onClick={() => setSent((n) => n + 1)}
      >
        Send a message
      </Button>
    </div>
  )
}

export default definePlayground({
  controls,
  render(values) {
    // The opening position is read once.
    return <Preview key={`${values.position} ${values.count}`} {...values} />
  },
  code({ position, autoScroll, button }) {
    const item = jsxElement(
      "MessageScrollerItem",
      [
        "key={message.id}",
        "messageId={message.id}",
        "scrollAnchor={message.mine}",
      ],
      [
        jsxElement(
          "Message",
          ['align={message.mine ? "end" : "start"}'],
          [
            jsxElement(
              "MessageContent",
              [],
              [
                jsxElement(
                  "Bubble",
                  ['variant={message.mine ? "default" : "muted"}'],
                  ["<BubbleContent>{message.text}</BubbleContent>"]
                ),
              ]
            ),
          ]
        ),
      ]
    )
    return jsxElement(
      "MessageScrollerProvider",
      [
        ...(autoScroll ? ["autoScroll"] : []),
        // The primitive opens at the end unless told otherwise.
        ...(position === "end"
          ? []
          : [jsxProp("defaultScrollPosition", position)]),
      ],
      [
        jsxElement(
          "MessageScroller",
          [],
          [
            jsxElement(
              "MessageScrollerViewport",
              [],
              [
                jsxElement(
                  "MessageScrollerContent",
                  [jsxProp("className", "p-4")],
                  [
                    `{messages.map((message) => (\n  ${item.replaceAll("\n", "\n  ")}\n))}`,
                  ]
                ),
              ]
            ),
            ...(button ? ["<MessageScrollerButton />"] : []),
          ]
        ),
      ]
    )
  },
})
