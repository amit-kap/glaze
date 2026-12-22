import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"

import { Button } from "@amit-kap/glaze/components/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@amit-kap/glaze/components/dialog"
import {
  ShortcutRecorder,
  shortcutKeys,
  type ShortcutRecorderProps,
} from "@amit-kap/glaze/components/shortcut-recorder"

const meta = {
  title: "Custom/ShortcutRecorder",
  component: ShortcutRecorder,
  parameters: {
    docs: {
      description: {
        component:
          "A button that shows a shortcut as key chips and records a new one. While `recording` and focused, the next press goes to `onStroke` and nothing else on the page hears it; Escape leaves and Backspace alone clears. `shortcutKeys(stroke)` gives the chips for the platform. Shortcuts the browser or system keeps, such as closing a tab, never reach a page.",
      },
    },
  },
  args: {
    label: "Duplicate",
    keys: ["⌘", "D"],
    recording: false,
    onRecordingChange: () => {},
    onStroke: () => {},
    onClear: () => {},
  },
} satisfies Meta<typeof ShortcutRecorder>

export default meta
type Story = StoryObj<typeof meta>

type LiveProps = Partial<ShortcutRecorderProps> & { start?: string[] }

/** Keeps the last shortcut it was given and says what it heard. */
function Live({ start = ["⌘", "D"], ...props }: LiveProps) {
  const [keys, setKeys] = useState(start)
  const [recording, setRecording] = useState(false)
  const [heard, setHeard] = useState("")
  return (
    <div className="flex items-center gap-3">
      <ShortcutRecorder
        label="Duplicate"
        {...props}
        keys={keys}
        recording={recording}
        onRecordingChange={setRecording}
        onStroke={(stroke) => {
          setKeys(shortcutKeys(stroke))
          setHeard(`Recorded ${stroke.code}`)
          setRecording(false)
        }}
        onClear={() => {
          setKeys([])
          setHeard("Removed")
          setRecording(false)
        }}
        onModifierOnly={(stroke) =>
          setHeard(`${stroke.key} alone is not a shortcut`)
        }
      />
      <span
        data-testid="heard"
        className="text-caption text-muted-foreground empty:hidden"
      >
        {heard}
      </span>
    </div>
  )
}

export const Default: Story = {
  render: () => <Live />,
}

export const Ghost: Story = {
  render: () => <Live variant="ghost" />,
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-3">
      <Live size="xs" label="Extra small" />
      <Live size="default" label="Default size" />
      <Live size="lg" label="Large" />
    </div>
  ),
}

export const Empty: Story = {
  render: () => <Live start={[]} />,
}

export const Recording: Story = {
  // Held in this state for the picture. It takes no keys without focus.
  render: (args) => <ShortcutRecorder {...args} recording disabled={false} />,
}

export const Refused: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-1">
      <ShortcutRecorder
        label="Quit"
        keys={["⌘", "Q"]}
        recording={false}
        onRecordingChange={() => {}}
        onStroke={() => {}}
        onClear={() => {}}
        aria-invalid
        aria-describedby="shortcut-refused"
      />
      <span id="shortcut-refused" className="text-caption text-destructive">
        The system keeps this one
      </span>
    </div>
  ),
}

export const Disabled: Story = {
  args: { label: "Undo", keys: ["⌘", "Z"], disabled: true },
}

export const InDialog: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        Shortcuts
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Shortcuts</DialogTitle>
        </DialogHeader>
        <div className="flex items-center justify-between gap-3 text-body">
          Duplicate
          <Live />
        </div>
      </DialogContent>
    </Dialog>
  ),
}
