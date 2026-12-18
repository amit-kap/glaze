import * as React from "react"
import { SearchIcon } from "lucide-react"

import { cn } from "@amit-kap/glaze/lib/utils"
import { findComponents, similarTo, type Result } from "./search"

const key =
  "flex h-5 min-w-5 items-center justify-center rounded-item bg-glaze-paper/12 px-1 font-mono text-caption text-glaze-frost"

// Places where a slash is a character to type, or where focus must stay.
const BUSY =
  "input, textarea, select, [contenteditable]:not([contenteditable=false]), [role=dialog], [role=alertdialog], [role=menu], [role=listbox]"

function Name({ name, match }: Result) {
  if (!match) return <span>{name}</span>
  const [start, end] = match
  return (
    <span className="text-muted-foreground">
      {name.slice(0, start)}
      <span className="font-strong text-foreground">
        {name.slice(start, end)}
      </span>
      {name.slice(end)}
    </span>
  )
}

/** The top bar's search: type, choose with the arrows, open with Enter. */
export function SearchField() {
  const input = React.useRef<HTMLInputElement>(null)
  const listId = React.useId()
  const [query, setQuery] = React.useState("")
  const [focused, setFocused] = React.useState(false)
  const [active, setActive] = React.useState(0)

  const { matches, similar } = React.useMemo(() => {
    const matches = findComponents(query)
    return { matches, similar: similarTo(matches) }
  }, [query])
  // One list for the arrows.
  const results = [...matches, ...similar]
  const open = focused && query.trim() !== ""
  const optionId = (index: number) => `${listId}-${index}`

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.defaultPrevented) return
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.target instanceof Element && event.target.closest(BUSY)) return
      event.preventDefault()
      input.current?.focus()
      input.current?.select()
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  function close() {
    setQuery("")
    input.current?.blur()
  }

  function move(index: number) {
    setActive(index)
    document
      .getElementById(optionId(index))
      ?.scrollIntoView({ block: "nearest" })
  }

  function onKeyDown(event: React.KeyboardEvent) {
    // Enter and the arrows belong to the input method while it composes.
    if (event.nativeEvent.isComposing) return
    if (event.key === "Escape") {
      if (query) setQuery("")
      else input.current?.blur()
    } else if (!open || results.length === 0) return
    else if (event.key === "ArrowDown") move((active + 1) % results.length)
    else if (event.key === "ArrowUp")
      move((active - 1 + results.length) % results.length)
    else if (event.key === "Enter") {
      window.location.hash = `#/${results[active].id}`
      close()
    } else return
    event.preventDefault()
  }

  const option = (result: Result, index: number) => (
    <a
      key={result.id}
      id={optionId(index)}
      role="option"
      aria-selected={index === active}
      tabIndex={-1}
      href={`#/${result.id}`}
      onMouseMove={() => setActive(index)}
      onClick={(event) => {
        if (!event.metaKey && !event.ctrlKey) close()
      }}
      className={cn(
        "flex h-9 shrink-0 items-center justify-between gap-4 rounded-control px-3",
        index === active && "bg-hover-fill"
      )}
    >
      <Name {...result} />
      <span className="text-caption text-muted-foreground">
        {result.section}
      </span>
    </a>
  )

  return (
    <search className="relative hidden w-120 min-w-0 md:block">
      <div className="border-glaze-paper/16 bg-glaze-paper/12 focus-within:border-glaze-pink flex h-10 items-center gap-2 rounded-control border px-3">
        <SearchIcon
          aria-hidden="true"
          className="text-glaze-frost size-4 shrink-0"
        />
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-label="Search components"
          aria-autocomplete="list"
          aria-expanded={open && results.length > 0}
          aria-controls={listId}
          aria-activedescendant={
            open && results.length > 0 ? optionId(active) : undefined
          }
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Search components"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={onKeyDown}
          className="text-glaze-paper placeholder:text-glaze-frost h-full min-w-0 flex-1 bg-transparent text-body outline-none"
        />
        <kbd aria-hidden="true" className={key}>
          {open ? "esc" : "/"}
        </kbd>
      </div>
      {open && (
        <div
          // The field keeps the focus, so a press on the list does not close it.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full mt-2 max-h-[calc(100svh-(--spacing(24)))] overflow-y-auto rounded-container border bg-popover p-2 text-body text-popover-foreground shadow-floating"
        >
          {results.length === 0 ? (
            <p role="status" className="px-3 py-2 text-muted-foreground">
              No components found
            </p>
          ) : (
            <div
              id={listId}
              role="listbox"
              aria-label="Components"
              className="flex flex-col gap-0.5"
            >
              {matches.map((result, index) => option(result, index))}
              {similar.length > 0 && (
                <div
                  role="group"
                  aria-labelledby={`${listId}-similar`}
                  className="-mx-2 mt-1.5 flex flex-col gap-0.5 border-t px-2 pt-1.5"
                >
                  <div
                    id={`${listId}-similar`}
                    className="flex h-7 items-center px-3 text-caption font-medium text-muted-foreground"
                  >
                    Similar
                  </div>
                  {similar.map((result, index) =>
                    option(result, matches.length + index)
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </search>
  )
}
