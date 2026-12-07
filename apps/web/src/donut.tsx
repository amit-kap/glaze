/*
 * Glaze's mark, the same as the app icon's (scripts/app-icon/mark.svg):
 * a round donut whose hole is a teardrop, the drop that cut through its
 * top, with the drop's highlight inside. One colour, the text's own
 * (currentColor).
 */
export function Donut({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <g className="fill-current">
        <path d="M21.26 10.64 A14.00 14.00 0 0 1 16.91 2.72 A0.70 0.70 0 0 1 18.01 2.03 A2.00 2.00 0 0 0 18.79 2.38 A14.30 14.30 0 1 1 13.21 2.38 A2.00 2.00 0 0 0 13.99 2.03 A0.70 0.70 0 0 1 15.09 2.72 A14.00 14.00 0 0 1 10.74 10.64 A7.80 7.80 0 1 0 21.26 10.64Z" />
        <path d="M10.89 18.90 A5.30 5.30 0 0 1 12.79 12.71 A0.70 0.70 0 0 1 13.72 13.73 A3.10 3.10 0 0 0 13.52 17.52 A1.50 1.50 0 1 1 10.89 18.90Z" />
      </g>
    </svg>
  )
}
