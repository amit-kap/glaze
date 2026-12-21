import { MinusIcon, PlusIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import {
  ButtonGroup,
  ButtonGroupText,
} from "@amit-kap/glaze/components/button-group"

import { Input } from "@amit-kap/glaze/components/input"
import {
  SegmentedControl,
  type SegmentedControlOption,
} from "@amit-kap/glaze/components/segmented-control"
import { Switch } from "@amit-kap/glaze/components/switch"
import { Textarea } from "@amit-kap/glaze/components/textarea"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@amit-kap/glaze/components/toggle-group"
import { cn } from "@amit-kap/glaze/lib/utils"
import type { Control, Value } from "./types"
import { TEXT_LIMIT } from "./url"

type Props = {
  control: Control
  value: Value
  onChange: (value: Value) => void
}

// A few options sit in one track; more are chips that wrap, one of them on.
function Choice({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: SegmentedControlOption<string>[]
  onChange: (value: string) => void
}) {
  if (options.length <= 4)
    return (
      <SegmentedControl
        label={label}
        size="xs"
        fullWidth
        value={value}
        onValueChange={onChange}
        options={options}
      />
    )
  return (
    <ToggleGroup
      aria-label={label}
      variant="outline"
      size="xs"
      spacing={1}
      className="w-full flex-wrap"
      value={[value]}
      // The group can hold several: take the newly pressed one. Pressing the
      // chip that is on leaves it on.
      onValueChange={(next) => {
        const pressed = next.find((option) => option !== value)
        if (pressed) onChange(pressed as string)
      }}
    >
      {options.map((option) => (
        <ToggleGroupItem
          key={option.value}
          value={option.value}
          className="rounded-pill"
        >
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

function Field({ control, value, onChange }: Props) {
  const { label } = control
  switch (control.type) {
    case "enum":
      return (
        <Choice
          label={label}
          value={value as string}
          options={control.options.map((option) => ({
            value: option,
            label: control.names?.[option] ?? option,
          }))}
          onChange={onChange}
        />
      )
    case "boolean":
      return (
        <Switch
          size="sm"
          aria-label={label}
          checked={value as boolean}
          onCheckedChange={onChange}
        />
      )
    case "number": {
      const count = value as number
      return (
        <ButtonGroup aria-label={label} className="self-start">
          <Button
            variant="outline"
            size="icon-xs"
            aria-label="Fewer"
            disabled={count <= control.min}
            onClick={() => onChange(count - 1)}
          >
            <MinusIcon />
          </Button>
          <ButtonGroupText className="w-10 justify-center tabular-nums">
            <output aria-live="polite">{count}</output>
          </ButtonGroupText>
          <Button
            variant="outline"
            size="icon-xs"
            aria-label="More"
            disabled={count >= control.max}
            onClick={() => onChange(count + 1)}
          >
            <PlusIcon />
          </Button>
        </ButtonGroup>
      )
    }
    case "text":
      return control.multiline ? (
        <Textarea
          aria-label={label}
          maxLength={TEXT_LIMIT}
          value={value as string}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <Input
          size="xs"
          aria-label={label}
          maxLength={TEXT_LIMIT}
          value={value as string}
          onChange={(event) => onChange(event.target.value)}
        />
      )
  }
}

/** One setting: its name over what changes it; a switch sits beside its name. */
export function ControlRow(props: Props) {
  const inline = props.control.type === "boolean"
  return (
    <div
      data-testid="playground-control"
      data-inline={inline ? "" : undefined}
      className={cn(
        "flex gap-2",
        inline ? "h-6 items-center justify-between" : "flex-col"
      )}
    >
      <span className="text-caption text-muted-foreground">
        {props.control.label}
      </span>
      <Field {...props} />
    </div>
  )
}
