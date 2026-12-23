/**
 * Marks a promise with how it settled, the fields `React.use` reads. A settled
 * one is then used at once; unmarked, it shows the fallback for a moment first.
 */
export function tracked<T>(promise: Promise<T>) {
  const marked = Object.assign(promise, { status: "pending" })
  promise.then(
    (value) => Object.assign(marked, { status: "fulfilled", value }),
    (reason: unknown) => Object.assign(marked, { status: "rejected", reason })
  )
  return marked as Promise<T>
}
