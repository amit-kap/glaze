import * as React from "react"

import { cn } from "@amit-kap/glaze/lib/utils"

const vars = (values: Record<string, string>) => values as React.CSSProperties

/*
 * The dripping edge, drawn the way the moodboard pours it (the Glaze Cocoa
 * mug, the drip cake): one glaze body whose edge swells into soft lobes and
 * runs into drips with round, glossy ends, and a deeper rim along the edge.
 * Units are the SVG's: the edge is 1440 wide.
 */
const width = 1440

/** [centre x, neck half-width, length, bulb radius] */
type Drip = [number, number, number, number]

type Edge = {
  /** Where the glaze body ends and the lobes begin. */
  base: number
  /** How far each lobe between two drips swells, in order. */
  lobes: number[]
  drips: Drip[]
  height: number
}

const edges: Record<"lg" | "sm", Edge> = {
  lg: {
    base: 28,
    height: 240,
    lobes: [26, 16, 30, 14, 22, 32, 16, 28, 18, 24],
    drips: [
      [70, 16, 70, 20],
      [250, 22, 150, 27],
      [420, 13, 52, 17],
      [600, 18, 104, 23],
      [770, 12, 44, 15],
      [930, 24, 190, 30],
      [1100, 15, 78, 19],
      [1270, 20, 128, 25],
      [1400, 13, 56, 16],
    ],
  },
  // The top bar's edge: short enough to read the page under it.
  sm: {
    base: 8,
    height: 64,
    lobes: [8, 5, 9, 5, 8, 10, 5, 8, 6, 8],
    drips: [
      [60, 10, 26, 12],
      [220, 13, 46, 15],
      [400, 8, 18, 10],
      [560, 11, 34, 13],
      [760, 9, 22, 11],
      [900, 13, 44, 15],
      [1080, 9, 24, 11],
      [1250, 12, 38, 14],
      [1400, 9, 20, 10],
    ],
  },
}

const n = (value: number) => Math.round(value * 10) / 10

/** A lobe: level at both ends, swelling down by `depth` in between. */
function lobe(from: number, to: number, y: number, depth: number) {
  const k = (to - from) / 4
  const mid = (from + to) / 2
  return (
    `C${n(from + k)} ${y} ${n(from + k)} ${y + depth} ${n(mid)} ${y + depth}` +
    `C${n(to - k)} ${y + depth} ${n(to - k)} ${y} ${n(to)} ${y}`
  )
}

/** A drip: flares from the edge, narrows, then swells into a round end. */
function drip([cx, w, length, r]: Drip, y: number) {
  const bulb = y + length - r
  const shoulder = w * 1.4
  return [
    `C${n(cx - w * 0.9)} ${y} ${n(cx - w)} ${n(y + length * 0.25)} ${n(cx - w * 0.82)} ${n(y + length * 0.5)}`,
    `C${n(cx - w * 0.7)} ${n(y + length * 0.72)} ${n(cx - r)} ${n(bulb - r * 0.6)} ${n(cx - r)} ${n(bulb)}`,
    `A${r} ${r} 0 1 0 ${n(cx + r)} ${n(bulb)}`,
    `C${n(cx + r)} ${n(bulb - r * 0.6)} ${n(cx + w * 0.7)} ${n(y + length * 0.72)} ${n(cx + w * 0.82)} ${n(y + length * 0.5)}`,
    `C${n(cx + w)} ${n(y + length * 0.25)} ${n(cx + w * 0.9)} ${y} ${n(cx + w + shoulder)} ${y}`,
  ].join("")
}

function edgePath({ base, lobes, drips }: Edge) {
  // The body runs past the top and the sides, so the rim only follows the
  // poured edge.
  let path = `M-40 -40L-40 ${base}L0 ${base}`
  let x = 0
  drips.forEach((item, index) => {
    const [cx, w] = item
    const left = cx - w - w * 1.4
    path += lobe(x, left, base, lobes[index] ?? 12)
    path += drip(item, base)
    x = cx + w + w * 1.4
  })
  path += lobe(x, width, base, lobes[drips.length] ?? 12)
  return `${path}L${width + 40} ${base}L${width + 40} -40Z`
}

const paths = { lg: edgePath(edges.lg), sm: edgePath(edges.sm) }

/**
 * The glaze running off the bottom edge of its parent, which must be
 * `relative`. `color` is the glaze; `--rim` overrides the deeper edge.
 * `drop` lets a drop fall from the longest drip. The glaze holds still until
 * it scrolls into view, then pours.
 */
export function Drips({
  className,
  drop = false,
  size = "lg",
}: {
  className?: string
  drop?: boolean
  /** `sm` is the top bar's short edge. */
  size?: "lg" | "sm"
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [poured, setPoured] = React.useState(false)
  const clip = `glaze-${React.useId().replace(/[^a-z0-9]/gi, "")}`
  const edge = edges[size]
  const longest = edge.drips.reduce((a, b) => (b[2] > a[2] ? b : a))

  React.useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setPoured(true)
        observer.disconnect()
      },
      { rootMargin: "0px 0px -15% 0px" }
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-poured={poured ? "" : undefined}
      data-size={size}
      data-drop={drop ? "" : undefined}
      className={cn("drips", className)}
    >
      <svg
        viewBox={`0 0 ${width} ${edge.height}`}
        preserveAspectRatio="xMidYMin slice"
      >
        <defs>
          <clipPath id={clip}>
            <path d={paths[size]} />
          </clipPath>
        </defs>
        <g className="glaze">
          <path d={paths[size]} fill="currentColor" />
          <path
            d={paths[size]}
            className="glaze-rim"
            clipPath={`url(#${clip})`}
          />
          {size === "lg" &&
            edge.drips
              .filter(([, , , r]) => r >= 17)
              .map(([cx, , length, r]) => (
                <ellipse
                  key={cx}
                  className="glaze-gloss"
                  cx={n(cx - r * 0.38)}
                  cy={n(edge.base + length - r * 1.15)}
                  rx={n(r * 0.2)}
                  ry={n(r * 0.36)}
                  transform={`rotate(24 ${n(cx - r * 0.38)} ${n(edge.base + length - r * 1.15)})`}
                />
              ))}
        </g>
      </svg>
      {drop && (
        <svg
          className="drop-layer"
          viewBox={`0 0 ${width} ${edge.height}`}
          preserveAspectRatio="xMidYMin slice"
        >
          <path
            className="drop"
            fill="currentColor"
            d={`M${longest[0]} ${edge.base + longest[2] - 6}c0 0 -15 22 -15 34a15 15 0 0 0 30 0c0 -12 -15 -34 -15 -34z`}
          />
        </svg>
      )}
    </div>
  )
}

const sprinkleColours = [
  "bg-glaze-sprinkle",
  "bg-background",
  "bg-glaze-berry",
  "bg-glaze-ink",
  "bg-glaze-dough",
]

/**
 * Sprinkles scattered over a poster. `points` are [x%, y%, rotation] and the
 * colours cycle through the mark's own.
 */
export function Sprinkles({
  points,
  className,
}: {
  points: [number, number, number][]
  className?: string
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0", className)}
    >
      {points.map(([x, y, r], index) => (
        <span
          key={index}
          className={cn(
            "sprinkle",
            sprinkleColours[index % sprinkleColours.length]
          )}
          style={vars({
            "--x": `${x}%`,
            "--y": `${y}%`,
            "--r": `${r}deg`,
            "--d": `${900 + index * 70}ms`,
          })}
        />
      ))}
    </div>
  )
}
