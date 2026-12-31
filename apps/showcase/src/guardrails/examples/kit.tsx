import type * as React from "react"

import { cn } from "@amit-kap/glaze/lib/utils"

/** One rule's pictures. `live` ones answer the pointer; the rest are still. */
export type Example = {
  dont: React.ReactNode
  instead: React.ReactNode
  live?: boolean
}
export type Examples = Record<string, Example>

/** A small card, the usual ground of an example. */
export function Panel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex w-60 max-w-full flex-col gap-3 rounded-container border bg-card p-4 text-body text-card-foreground",
        className
      )}
      {...props}
    />
  )
}

/** Stands for a photo: a coast with the sun over the sea. */
export function Photo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 240 80"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={className}
    >
      <rect width="240" height="80" fill="#a9d3ee" />
      <circle cx="96" cy="22" r="9" fill="#ffe08a" />
      <rect y="42" width="240" height="38" fill="#3d86ad" />
      <path d="M240 12c-34 2-52 14-74 24-12 5-22 6-32 6h106Z" fill="#5f8f5c" />
      <path d="M240 42H150c18 6 26 20 44 38h46Z" fill="#e6cf9d" />
      <path
        d="M20 54h34M70 62h30M34 71h44"
        stroke="#8fc0da"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}
