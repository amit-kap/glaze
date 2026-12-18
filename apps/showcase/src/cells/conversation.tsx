import * as React from "react"
import { FileTextIcon, XIcon } from "lucide-react"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@amit-kap/glaze/components/attachment"
import { Avatar, AvatarFallback } from "@amit-kap/glaze/components/avatar"
import { Bubble, BubbleContent } from "@amit-kap/glaze/components/bubble"
import { Button } from "@amit-kap/glaze/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@amit-kap/glaze/components/card"
import {
  Message,
  MessageAvatar,
  MessageContent,
} from "@amit-kap/glaze/components/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@amit-kap/glaze/components/message-scroller"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@amit-kap/glaze/components/questionnaire"
import { toast } from "@amit-kap/glaze/components/toast"

import type { Cell } from "./cell"

const questions = [
  {
    name: "project",
    title: "What are you building?",
    choices: [
      { value: "app", label: "A web app" },
      { value: "site", label: "A marketing site" },
      { value: "tool", label: "An internal tool" },
    ],
  },
  {
    name: "style",
    title: "How should it feel?",
    choices: [
      { value: "calm", label: "Calm" },
      { value: "playful", label: "Playful" },
      { value: "technical", label: "Technical" },
    ],
  },
  {
    name: "mode",
    title: "Which mode comes first?",
    choices: [
      { value: "light", label: "Light" },
      { value: "dark", label: "Dark" },
      { value: "both", label: "Both" },
    ],
  },
]

function QuestionnaireCell() {
  const id = React.useId()
  return (
    <Questionnaire
      defaultItem="project"
      items={questions}
      onSubmit={(event) => {
        event.preventDefault()
        toast.add({ type: "success", title: "Answers sent" })
      }}
    >
      <Card size="sm">
        {questions.map(({ name, title, choices }) => (
          <QuestionnaireItem
            key={name}
            name={name}
            aria-labelledby={`${id}-${name}`}
            className="gap-3"
          >
            <CardHeader>
              <QuestionnaireTitle
                id={`${id}-${name}`}
                render={<CardTitle />}
                className="mb-0!"
              >
                {title}
              </QuestionnaireTitle>
              <CardAction>
                <QuestionnaireProgress className="min-w-0" />
              </CardAction>
            </CardHeader>
            <CardContent>
              <QuestionnaireChoices>
                {choices.map(({ value, label }) => (
                  <QuestionnaireChoice
                    key={value}
                    value={value}
                    defaultChecked={value === "app"}
                  >
                    {label}
                  </QuestionnaireChoice>
                ))}
              </QuestionnaireChoices>
            </CardContent>
          </QuestionnaireItem>
        ))}
        <CardContent>
          <QuestionnaireActions>
            <QuestionnairePrevious />
            <QuestionnaireSkip variant="ghost" />
            <QuestionnaireNext />
            <QuestionnaireSubmit>Done</QuestionnaireSubmit>
          </QuestionnaireActions>
        </CardContent>
      </Card>
    </Questionnaire>
  )
}

function GlazeAvatar() {
  return (
    <MessageAvatar>
      <Avatar>
        <AvatarFallback>GL</AvatarFallback>
      </Avatar>
    </MessageAvatar>
  )
}

const chat = [
  { mine: true, text: "Start from the Nova theme." },
  { mine: false, text: "Nova is on." },
  { mine: true, text: "Can you make the corners softer?" },
  { mine: false, text: "Done. Radius is now 10px." },
  { mine: true, text: "And in dark mode?" },
  { mine: false, text: "It follows the same token." },
]

// Every message is drawn at once: skipping the ones off screen only pays in a
// long thread, and their guessed heights would move this short one.
function MessageScrollerCell() {
  return (
    <MessageScrollerProvider defaultScrollPosition="end">
      <MessageScroller>
        <MessageScrollerViewport>
          <MessageScrollerContent className="gap-5">
            {chat.map(({ mine, text }) => (
              <MessageScrollerItem
                key={text}
                className="[content-visibility:visible]"
              >
                <Message align={mine ? "end" : "start"}>
                  {!mine && <GlazeAvatar />}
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
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  )
}

function MessageCell() {
  return (
    <Message className="w-fit">
      <GlazeAvatar />
      <MessageContent>
        <Bubble variant="muted" className="max-w-full">
          <BubbleContent>Your theme is ready to export.</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  )
}

function AttachmentCell() {
  const [attached, setAttached] = React.useState(true)
  if (!attached)
    return (
      <Button variant="outline" onClick={() => setAttached(true)}>
        Attach a file
      </Button>
    )
  return (
    <Attachment className="w-full">
      <AttachmentMedia>
        <FileTextIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>brief.pdf</AttachmentTitle>
        <AttachmentDescription>1.2 MB</AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction
          aria-label="Remove brief.pdf"
          onClick={() => setAttached(false)}
        >
          <XIcon />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  )
}

function BubbleCell() {
  return (
    <Bubble>
      <BubbleContent>Looks great!</BubbleContent>
    </Bubble>
  )
}

export const conversationCells: Cell[] = [
  { id: "questionnaire", demo: QuestionnaireCell, cols: 2, rows: 2 },
  { id: "message-scroller", demo: MessageScrollerCell, cols: 2, rows: 2 },
  { id: "message", demo: MessageCell, cols: 2 },
  { id: "attachment", demo: AttachmentCell },
  { id: "bubble", demo: BubbleCell },
]
