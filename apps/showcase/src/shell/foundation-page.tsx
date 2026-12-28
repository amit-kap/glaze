import type * as React from "react"

import { cn } from "@amit-kap/glaze/lib/utils"

/** The column and title of a page above the components. */
export function Page({
  title,
  description,
  wide = false,
  children,
}: {
  title: string
  /** What the page shows, under its title. */
  description?: string
  /** The width of a playground page. */
  wide?: boolean
  children: React.ReactNode
}) {
  return (
    <main className="px-4 pb-20 sm:px-6">
      <div className={cn("mx-auto pt-10", wide ? "max-w-320" : "max-w-224")}>
        <h1 className="text-heading font-strong">{title}</h1>
        {description && (
          <p className="mt-1 text-body text-pretty text-muted-foreground">
            {description}
          </p>
        )}
        <div className="mt-8 divide-y">{children}</div>
      </div>
    </main>
  )
}

export function Block({
  title,
  description,
  children,
}: {
  title: string
  /** What the section is for, under its title. */
  description?: string
  children: React.ReactNode
}) {
  return (
    <section aria-label={title} className="flex flex-col gap-4 py-8 first:pt-0">
      <div className="flex flex-col gap-1">
        <h2 className="text-title font-strong">{title}</h2>
        {description && (
          <p className="text-body text-pretty text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {children}
    </section>
  )
}

/** A class or token name, which reads left to right in any language. */
export function Code({ children }: { children: string }) {
  return (
    <code dir="ltr" className="font-mono text-caption text-muted-foreground">
      {children}
    </code>
  )
}
