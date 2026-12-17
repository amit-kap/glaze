import { cn } from "@amit-kap/glaze/lib/utils"

/**
 * Glaze's mark, the same as the app icon's (scripts/app-icon/mark.svg): a
 * rounded block under a coat of glaze, two drips running down it, with a gap
 * between the coat and the block.
 */
const paths = [
  "M23.21 3C30.11 3 37.35 2.81 44.22 3.03C52.77 3.3 59.34 6.62 60.6 15.8C61.06 19.1 57.71 18.6 55.22 19.3C43.97 22.45 48.86 32.64 45.32 40.25C43.07 45.09 37.06 44.4 35.1 39.35C32.62 32.99 35.36 19.54 30.02 15.98C26.48 13.62 21.33 15.49 19.23 19.1C16.04 24.59 17.93 33.76 7.95 32.38C6.13 32.13 3.33 31.49 3.04 29.36C2.79 27.54 2.99 23.17 3 21.11C3.12 6.97 9.36 3 22.71 3C22.72 3 23.2 3 23.21 3Z",
  "M26.2 20.07C28.84 20.22 28.6 26.55 28.67 28.49C28.94 36.37 29.58 48.1 40.09 48.47C49.16 48.79 51.07 40.57 51.83 33.38C52.4 27.93 51.96 24.44 58.58 23.68C61.8 23.31 61 27.13 61 29.42C61 34.53 61.24 40.41 60.92 45.43C59.75 63.19 45.49 61 32.25 61C26.2 61 16.59 61.68 11.2 59.29C3.2 55.74 2.7 46.79 3 39.17C3.15 35.6 6.32 37.39 8.9 37.48C17.11 37.77 20.32 33.12 22.15 25.88C22.67 23.81 23.36 19.91 26.2 20.07Z",
]

/** The mark's glaze pink, for text set beside it. */
export const logoPink = "#FE6CCB"

/**
 * The mark in Glaze pink. `tone="ink"` draws it in the text's own colour
 * instead, for the frosting posters, where pink would sink into the pink.
 */
export function Logo({
  className,
  tone = "pink",
}: {
  className?: string
  tone?: "pink" | "ink"
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className={cn("size-8 shrink-0", className)}
    >
      {paths.map((d) => (
        <path
          key={d}
          d={d}
          fill={tone === "pink" ? logoPink : "currentColor"}
        />
      ))}
    </svg>
  )
}
