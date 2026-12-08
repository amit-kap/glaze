/** Bordered text fields: input, textarea, select trigger, native select, OTP slot. */
export declare const fieldState = "hover:not-disabled:not-aria-invalid:border-(--control-hover-border) focus-visible:border-ring aria-invalid:border-(--control-invalid-border) aria-invalid:ring-3 aria-invalid:ring-(--control-invalid-ring) user-invalid:border-(--control-invalid-border) user-invalid:ring-3 user-invalid:ring-(--control-invalid-ring) disabled:pointer-events-none disabled:opacity-disabled";
/**
 * `variant="quiet"` for fields shown beside a label: no border or fill until
 * hovered (a ghost-style fill), the ring border on focus, the same invalid and
 * disabled looks. Replaces `fieldState` and the field's border and fill, so
 * there is no hover border to outrank.
 */
export declare const fieldStateQuiet = "border-transparent bg-transparent hover:not-disabled:bg-hover-fill focus-visible:border-ring focus-visible:bg-transparent aria-invalid:border-(--control-invalid-border) aria-invalid:ring-3 aria-invalid:ring-(--control-invalid-ring) user-invalid:border-(--control-invalid-border) user-invalid:ring-3 user-invalid:ring-(--control-invalid-ring) disabled:pointer-events-none disabled:opacity-disabled dark:bg-transparent dark:hover:not-disabled:bg-hover-fill dark:focus-visible:bg-transparent";
/** The same states for a wrapper around a field (input group, combobox). */
export declare const fieldWithinState = "hover:not-has-disabled:not-has-aria-invalid:border-(--control-hover-border) focus-within:border-ring has-aria-invalid:border-(--control-invalid-border) has-aria-invalid:ring-3 has-aria-invalid:ring-(--control-invalid-ring) has-disabled:pointer-events-none has-disabled:opacity-disabled";
/** Checkbox, radio, switch, icon switch: focus, invalid and disabled. */
export declare const choiceState = "focus-visible:border-ring aria-invalid:border-(--control-invalid-border) aria-invalid:ring-3 aria-invalid:ring-(--control-invalid-ring) data-disabled:pointer-events-none data-disabled:opacity-disabled";
/** Checkbox and radio, whose unchecked border is visible: add the hover border. */
export declare const choiceHover = "hover:not-data-checked:not-data-disabled:not-aria-invalid:border-(--control-hover-border)";
/** Text entry: body size, and 16px on touch so iOS does not zoom on focus. */
export declare const textControl = "text-body pointer-coarse:text-[length:max(1rem,var(--type-body))]";
