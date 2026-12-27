import { RotateCcwIcon } from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"

/** The hover action the field playgrounds show: a button that puts the value back. */
export function resetAction(onClick: () => void) {
  return (
    <Button variant="ghost" size="icon-xs" aria-label="Reset" onClick={onClick}>
      <RotateCcwIcon />
    </Button>
  )
}

/** The same button in the code the playground shows. */
export const resetActionCode = `hoverAction={<Button variant="ghost" size="icon-xs" aria-label="Reset"><RotateCcwIcon /></Button>}`
