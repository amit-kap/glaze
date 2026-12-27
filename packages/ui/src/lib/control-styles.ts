// One recipe per control state, so every field and choice control hovers,
// focuses, fails validation and disables the same way. Plain class strings,
// not a Tailwind utility: `cn` can still merge a consumer's override, and a
// state selector inside a utility would outrank it.
//
// Hover, focus and invalid colours come from tokens.css (--control-*).
// Disabled controls fade once, on the control itself (`opacity-disabled`);
// the base layer already gives them the default cursor.

/** The base box every bordered field shares: Input, Textarea, Select, Combobox chips, InputGroup, NumberField, ColorField and Questionnaire. */
export const fieldSurface =
  "rounded-control border border-input bg-(--input-fill) transition-colors outline-none"

/**
 * A field's `inherited` look. It goes where the value takes its colour from,
 * ahead of a caller's `className`, so a caller's own colour still wins.
 */
export const fieldInherited = "text-muted-foreground"

/** The three field heights, with the xs corner that goes with the smaller field. */
export const fieldSize = {
  xs: "h-control-xs rounded-(--button-radius-xs)",
  default: "h-control-md",
  lg: "h-control-lg",
} as const

/** Bordered text fields: input, textarea, select trigger, OTP slot. */
export const fieldState =
  "hover:not-disabled:not-focus-visible:not-aria-invalid:border-(--control-hover-border) focus-visible:border-ring aria-invalid:border-(--control-invalid-border) aria-invalid:ring-3 aria-invalid:ring-(--control-invalid-ring) user-invalid:border-(--control-invalid-border) user-invalid:ring-3 user-invalid:ring-(--control-invalid-ring) disabled:pointer-events-none disabled:opacity-disabled"

/**
 * `variant="quiet"` for fields shown beside a label: no border or fill until
 * hovered (a ghost-style fill), the ring border on focus, the same invalid and
 * disabled looks. Replaces `fieldState` and the field's border and fill, so
 * there is no hover border to outrank.
 */
export const fieldStateQuiet =
  "border-transparent bg-transparent hover:not-disabled:bg-hover-fill focus-visible:border-ring focus-visible:bg-transparent aria-invalid:border-(--control-invalid-border) aria-invalid:ring-3 aria-invalid:ring-(--control-invalid-ring) user-invalid:border-(--control-invalid-border) user-invalid:ring-3 user-invalid:ring-(--control-invalid-ring) disabled:pointer-events-none disabled:opacity-disabled dark:bg-transparent dark:hover:not-disabled:bg-hover-fill dark:focus-visible:bg-transparent"

/**
 * A trigger keeps its hover look while the pointer is on the action laid over it,
 * which is its sibling, not its child (`lib/hover-action`).
 */
export const fieldHoverOverAction =
  "group-has-[>span:hover]/hover-action:not-disabled:not-focus-visible:not-aria-invalid:border-(--control-hover-border)"
export const fieldHoverOverActionQuiet =
  "group-has-[>span:hover]/hover-action:not-disabled:not-focus-visible:bg-hover-fill dark:group-has-[>span:hover]/hover-action:not-disabled:not-focus-visible:bg-hover-fill"

/**
 * The same states for a box drawn around a field (input group, combobox chips,
 * number field, colour field). It follows the text field inside it, not every
 * child: a disabled button in an input group must not fade the whole group.
 */
export const fieldWithinState =
  "transition-colors hover:not-has-[:is(input,textarea):focus-visible]:not-has-[:is(input,textarea):disabled]:not-has-[:is(input,textarea)[aria-invalid=true]]:border-(--control-hover-border) has-[:is(input,textarea):focus-visible]:border-ring has-[:is(input,textarea)[aria-invalid=true]]:border-(--control-invalid-border) has-[:is(input,textarea)[aria-invalid=true]]:ring-3 has-[:is(input,textarea)[aria-invalid=true]]:ring-(--control-invalid-ring) has-[:is(input,textarea):disabled]:pointer-events-none has-[:is(input,textarea):disabled]:opacity-disabled"

/** Checkbox, radio, switch: focus, invalid and disabled. */
export const choiceState =
  "focus-visible:border-ring aria-invalid:border-(--control-invalid-border) aria-invalid:ring-3 aria-invalid:ring-(--control-invalid-ring) data-disabled:pointer-events-none data-disabled:opacity-disabled"

/** Checkbox and radio, whose unchecked border is visible: add the hover border. */
export const choiceHover =
  "hover:not-data-checked:not-data-disabled:not-aria-invalid:border-(--control-hover-border)"

/** Text entry: body size, and 16px on touch so iOS does not zoom on focus. */
export const textControl =
  "text-body pointer-coarse:text-[length:max(1rem,var(--type-body))]"

/** The extra-small size reads caption text, except on touch, where it is 16px like the rest. */
export const textControlXs =
  "data-[size=xs]:text-caption pointer-coarse:data-[size=xs]:text-[length:max(1rem,var(--type-body))]"
