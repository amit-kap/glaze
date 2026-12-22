import * as React from "react"
import { SearchIcon } from "lucide-react"
import { enUS } from "react-day-picker/locale"

import { Calendar } from "@amit-kap/glaze/components/calendar"
import { Checkbox } from "@amit-kap/glaze/components/checkbox"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@amit-kap/glaze/components/combobox"
import { Field, FieldLabel } from "@amit-kap/glaze/components/field"
import { Input } from "@amit-kap/glaze/components/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@amit-kap/glaze/components/input-group"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@amit-kap/glaze/components/input-otp"
import { Kbd } from "@amit-kap/glaze/components/kbd"
import { Label } from "@amit-kap/glaze/components/label"
import { NumberField } from "@amit-kap/glaze/components/number-field"
import {
  RadioGroup,
  RadioGroupItem,
} from "@amit-kap/glaze/components/radio-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@amit-kap/glaze/components/select"
import {
  ShortcutRecorder,
  shortcutKeys,
} from "@amit-kap/glaze/components/shortcut-recorder"
import { Slider } from "@amit-kap/glaze/components/slider"
import { Switch } from "@amit-kap/glaze/components/switch"
import { Textarea } from "@amit-kap/glaze/components/textarea"

import type { Cells } from "./cell"

function ShortcutRecorderCell() {
  // Literal chips, as the grid is pre-rendered without a platform to read.
  const [keys, setKeys] = React.useState(["⌘", "K"])
  const [recording, setRecording] = React.useState(false)
  return (
    <ShortcutRecorder
      label="Search"
      keys={keys}
      recording={recording}
      onRecordingChange={setRecording}
      onStroke={(stroke) => {
        setKeys(shortcutKeys(stroke))
        setRecording(false)
      }}
      onClear={() => {
        setKeys([])
        setRecording(false)
      }}
    />
  )
}

function InputCell() {
  return (
    <Input
      type="email"
      placeholder="name@example.com"
      aria-label="Email"
      className="max-w-50"
    />
  )
}

function TextareaCell() {
  return (
    <Textarea
      placeholder="Type your message…"
      aria-label="Message"
      className="max-h-24 max-w-50 resize-none"
    />
  )
}

function InputGroupCell() {
  return (
    <InputGroup className="max-w-50">
      <InputGroupInput placeholder="Search…" aria-label="Search" />
      <InputGroupAddon>
        <SearchIcon />
      </InputGroupAddon>
      <InputGroupAddon align="inline-end">
        <Kbd>⌘K</Kbd>
      </InputGroupAddon>
    </InputGroup>
  )
}

// The smallest cell leaves the demo 191px.
const narrowSlot = "w-7"

function InputOTPCell() {
  const [code, setCode] = React.useState("427")
  return (
    <InputOTP
      maxLength={6}
      value={code}
      onChange={setCode}
      aria-label="One-time code"
    >
      <InputOTPGroup>
        <InputOTPSlot index={0} className={narrowSlot} />
        <InputOTPSlot index={1} className={narrowSlot} />
        <InputOTPSlot index={2} className={narrowSlot} />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={3} className={narrowSlot} />
        <InputOTPSlot index={4} className={narrowSlot} />
        <InputOTPSlot index={5} className={narrowSlot} />
      </InputOTPGroup>
    </InputOTP>
  )
}

function NumberFieldCell() {
  const [width, setWidth] = React.useState(12)
  return (
    <NumberField
      aria-label="Width"
      label="W"
      unit="px"
      min={0}
      value={width}
      onValueChange={setWidth}
      className="w-28"
    />
  )
}

const fruits = ["Apple", "Banana", "Blueberry", "Grapes", "Pineapple"]

function SelectCell() {
  return (
    <Select defaultValue="Blueberry">
      <SelectTrigger aria-label="Fruit" className="w-40">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {fruits.map((fruit) => (
          <SelectItem key={fruit} value={fruit}>
            {fruit}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

const frameworks = ["React", "Svelte", "Vue", "Solid", "Angular"]

function ComboboxCell() {
  const anchor = useComboboxAnchor()
  return (
    <Combobox multiple items={frameworks} defaultValue={frameworks.slice(0, 2)}>
      <ComboboxChips ref={anchor} className="w-full max-w-80">
        <ComboboxValue>
          {(chosen: string[]) => (
            <>
              {chosen.map((framework) => (
                <ComboboxChip key={framework}>{framework}</ComboboxChip>
              ))}
              <ComboboxChipsInput placeholder="Add…" aria-label="Frameworks" />
            </>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>No frameworks found.</ComboboxEmpty>
        <ComboboxList>
          {(framework: string) => (
            <ComboboxItem key={framework} value={framework}>
              {framework}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

function CheckboxCell() {
  const id = React.useId()
  return (
    <Field orientation="horizontal" className="w-fit">
      <Checkbox id={id} defaultChecked />
      <FieldLabel htmlFor={id} className="font-normal">
        Email updates
      </FieldLabel>
    </Field>
  )
}

function RadioGroupCell() {
  const id = React.useId()
  return (
    <RadioGroup
      defaultValue="comfortable"
      aria-label="Density"
      className="w-fit"
    >
      <Field orientation="horizontal">
        <RadioGroupItem value="comfortable" id={`${id}-comfortable`} />
        <FieldLabel htmlFor={`${id}-comfortable`} className="font-normal">
          Comfortable
        </FieldLabel>
      </Field>
      <Field orientation="horizontal">
        <RadioGroupItem value="compact" id={`${id}-compact`} />
        <FieldLabel htmlFor={`${id}-compact`} className="font-normal">
          Compact
        </FieldLabel>
      </Field>
    </RadioGroup>
  )
}

function SwitchCell() {
  return <Switch defaultChecked aria-label="Wi-Fi" />
}

function SliderCell() {
  const id = React.useId()
  return (
    <>
      <span id={id} className="sr-only">
        Volume
      </span>
      <Slider defaultValue={[62]} aria-labelledby={id} className="max-w-80" />
    </>
  )
}

// A fixed month, so the pre-rendered page and the browser draw the same days.
const day = new Date(2026, 11, 17)

function CalendarCell() {
  const [date, setDate] = React.useState<Date | undefined>(day)
  return (
    <Calendar
      mode="single"
      locale={enUS}
      today={day}
      defaultMonth={day}
      selected={date}
      onSelect={setDate}
      className="p-0 [--cell-size:--spacing(6.5)]"
      // Tighter rows, so a month of six weeks fits too.
      classNames={{ week: "mt-1 flex w-full" }}
    />
  )
}

function FieldCell() {
  const id = React.useId()
  return (
    <Field className="max-w-80">
      <FieldLabel htmlFor={id}>Email</FieldLabel>
      <Input id={id} type="email" placeholder="you@glaze.dev" />
    </Field>
  )
}

function LabelCell() {
  const id = React.useId()
  return (
    <div className="flex items-center gap-2">
      <Checkbox id={id} defaultChecked />
      <Label htmlFor={id}>Accept terms</Label>
    </div>
  )
}

export const inputCells = {
  input: { demo: InputCell },
  textarea: { demo: TextareaCell },
  "input-group": { demo: InputGroupCell },
  "input-otp": { demo: InputOTPCell },
  "number-field": { demo: NumberFieldCell },
  calendar: { demo: CalendarCell, rows: 2 },
  select: { demo: SelectCell },
  combobox: { demo: ComboboxCell, cols: 2 },
  checkbox: { demo: CheckboxCell },
  "radio-group": { demo: RadioGroupCell },
  switch: { demo: SwitchCell },
  slider: { demo: SliderCell },
  "shortcut-recorder": { demo: ShortcutRecorderCell },
  field: { demo: FieldCell, cols: 2 },
  label: { demo: LabelCell },
} satisfies Cells
