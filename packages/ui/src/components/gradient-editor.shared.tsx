interface GradientEditorStop {
  /** Any CSS colour. */
  color: string
  /** Where the stop sits, 0 to 100. */
  position: number
}

interface GradientEditorValue {
  kind: "linear" | "radial" | "conic"
  /** Degrees. Used by linear and conic; kept but not shown for radial. */
  angle: number
  /** At least two, kept sorted by position. */
  stops: GradientEditorStop[]
}

function stopList(stops: readonly GradientEditorStop[]): string {
  return stops.map((stop) => `${stop.color} ${stop.position}%`).join(", ")
}

/** The CSS for a gradient. */
function gradientCss(value: GradientEditorValue): string {
  const list = stopList(value.stops)
  if (value.kind === "radial") return `radial-gradient(${list})`
  if (value.kind === "conic")
    return `conic-gradient(from ${value.angle}deg, ${list})`
  return `linear-gradient(${value.angle}deg, ${list})`
}

export type { GradientEditorStop, GradientEditorValue }
export { gradientCss, stopList }
