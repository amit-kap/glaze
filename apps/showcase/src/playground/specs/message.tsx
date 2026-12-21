import { Avatar, AvatarFallback } from "@amit-kap/glaze/components/avatar"
import { Bubble, BubbleContent } from "@amit-kap/glaze/components/bubble"
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from "@amit-kap/glaze/components/message"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground, type Value, type Values } from "../types"

const MORE = [
  "It should be live in a minute.",
  "I will watch the logs.",
  "Tell me if anything looks off.",
]

const controls = {
  align: {
    type: "enum",
    label: "Align",
    options: ["start", "end"],
    default: "start",
  },
  text: { type: "text", label: "Text", default: "Deploying now." },
  count: {
    type: "number",
    label: "Bubbles",
    default: 2,
    min: 2,
    max: 4,
    when: (values: Record<string, Value>) => values.group as boolean,
  },
  group: { type: "boolean", label: "Group", default: false },
  avatar: { type: "boolean", label: "Avatar", default: true },
  header: { type: "boolean", label: "Header", default: false },
  footer: { type: "boolean", label: "Footer", default: false },
} as const

const textsOf = ({ text, group, count }: Values<typeof controls>) =>
  group ? [text, ...MORE.slice(0, count - 1)] : [text]

export default definePlayground({
  controls,
  render(values) {
    const { align, group, avatar, header, footer } = values
    const variant = align === "end" ? "default" : "muted"
    const bubbles = textsOf(values).map((text, index) => (
      <Bubble key={index} variant={variant}>
        <BubbleContent>{text}</BubbleContent>
      </Bubble>
    ))
    return (
      <Message align={align} className="max-w-sm">
        {avatar && (
          <MessageAvatar>
            <Avatar>
              <AvatarFallback>AK</AvatarFallback>
            </Avatar>
          </MessageAvatar>
        )}
        <MessageContent>
          {header && <MessageHeader>Alex</MessageHeader>}
          {group ? <MessageGroup>{bubbles}</MessageGroup> : bubbles}
          {footer && <MessageFooter>Delivered</MessageFooter>}
        </MessageContent>
      </Message>
    )
  },
  code(values) {
    const { align, group, avatar, header, footer } = values
    const bubbles = textsOf(values).map((text) =>
      jsxElement(
        "Bubble",
        align === "end" ? [] : [jsxProp("variant", "muted")],
        [jsxElement("BubbleContent", [], [jsxText(text)])]
      )
    )
    return jsxElement(
      "Message",
      align === "start" ? [] : [jsxProp("align", align)],
      [
        ...(avatar
          ? [
              jsxElement(
                "MessageAvatar",
                [],
                [
                  jsxElement(
                    "Avatar",
                    [],
                    ["<AvatarFallback>AK</AvatarFallback>"]
                  ),
                ]
              ),
            ]
          : []),
        jsxElement(
          "MessageContent",
          [],
          [
            ...(header ? ["<MessageHeader>Alex</MessageHeader>"] : []),
            ...(group ? [jsxElement("MessageGroup", [], bubbles)] : bubbles),
            ...(footer ? ["<MessageFooter>Delivered</MessageFooter>"] : []),
          ]
        ),
      ]
    )
  },
})
