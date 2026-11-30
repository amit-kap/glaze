/*
 * v2's mark: a flat, filled 2D donut in one colour, the text's own
 * (currentColor), with the hole showing the bar through.
 */
export function Donut({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path
        d="M16 1a15 15 0 1 0 0.01 0ZM16 9.25a6.75 6.75 0 1 0 0.01 0Z"
        fillRule="evenodd"
        className="fill-current"
      />
    </svg>
  )
}
