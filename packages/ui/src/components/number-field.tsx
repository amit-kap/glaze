// Re-exports only, and not a client file: a server component can call the
// helpers, which it could not through one.

export type {
  NumberFieldChangeDetails,
  NumberFieldChangeReason,
  NumberFieldProps,
} from "@amit-kap/glaze/components/number-field.client"
export { NumberField } from "@amit-kap/glaze/components/number-field.client"
export { numberFieldVariants } from "@amit-kap/glaze/components/number-field.shared"
