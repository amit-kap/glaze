// The pictures for Layout and surfaces, Motion, Loading and speed and
// Components. As in words.tsx, a "don't" that needs a forbidden value is drawn
// with inline styles.

import type * as React from "react"
import {
  ArchiveIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  FolderIcon,
  HouseIcon,
  InboxIcon,
  SaveIcon,
  SettingsIcon,
  StarIcon,
  Trash2Icon,
} from "lucide-react"

import { Button } from "@amit-kap/glaze/components/button"
import { Input } from "@amit-kap/glaze/components/input"
import { Kbd, KbdGroup } from "@amit-kap/glaze/components/kbd"
import { Skeleton } from "@amit-kap/glaze/components/skeleton"
import { Spinner } from "@amit-kap/glaze/components/spinner"
import { useHighlightLayer } from "@amit-kap/glaze/hooks/use-highlight-layer"
import { popupSurface } from "@amit-kap/glaze/lib/popup-styles"
import { cn } from "@amit-kap/glaze/lib/utils"
import { Panel, Photo, type Examples } from "./kit"

/** A menu open on top of a dialog. Drawn open, so it is not a real one. */
function Floating({ raised = false }: { raised?: boolean }) {
  return (
    <div className="w-60 max-w-full pb-10">
      <Panel>
        <span className="text-title font-medium">Share project</span>
        {[
          ["Maya Levi", "Can edit"],
          ["Noam Bar", "Can view"],
        ].map(([name, access], index) => (
          <div key={name} className="flex items-center justify-between">
            <span>{name}</span>
            <div className="relative">
              <Button variant="outline">
                {access}
                <ChevronDownIcon data-icon="inline-end" />
              </Button>
              {index === 0 && (
                <div
                  data-surface={raised ? "2" : undefined}
                  className={cn(
                    "absolute inset-e-0 top-full z-raised mt-1 flex w-32 flex-col rounded-floating p-1",
                    raised ? popupSurface : "bg-card"
                  )}
                >
                  {["Can edit", "Can comment", "Can view"].map((option) => (
                    <span
                      key={option}
                      className="flex items-center justify-between rounded-item px-2 py-1"
                    >
                      {option}
                      {option === access && <CheckIcon className="size-4" />}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </Panel>
    </div>
  )
}

function Corners({ fixed = false }: { fixed?: boolean }) {
  // A rounder theme for this card only. The tokens re-derive on [data-theme].
  const rounder = { "--radius": "1.25rem" } as React.CSSProperties
  return (
    <Panel data-theme="nova" style={rounder}>
      <Input defaultValue="maya@acme.com" aria-label="Email" />
      <Button style={fixed ? { borderRadius: 4 } : undefined}>Subscribe</Button>
    </Panel>
  )
}

function ScrollingList({ faded = false }: { faded?: boolean }) {
  return (
    <Panel className="gap-0 px-2 py-1">
      <div className={cn("h-28 overflow-hidden", faded && "scroll-list")}>
        {["Atlas", "Beacon", "Cedar", "Delta", "Ember", "Fjord"].map((name) => (
          <div key={name} className="flex h-8 items-center px-2">
            {name}
          </div>
        ))}
      </div>
    </Panel>
  )
}

function Actions({ both = false }: { both?: boolean }) {
  return (
    <Panel>
      <span className="font-medium">Weekly report</span>
      <div className="flex justify-end gap-2">
        <Button variant={both ? "default" : "outline"}>Save draft</Button>
        <Button>Publish</Button>
      </div>
    </Panel>
  )
}

function Shortcuts({ drawn = false }: { drawn?: boolean }) {
  const rows = [
    ["Search", "K", "⌘K", "font-mono"],
    ["Copy", "C", "(Cmd+C)", "text-caption text-muted-foreground"],
    ["Undo", "Z", "⌘ - Z", "font-strong"],
  ]
  return (
    <Panel>
      {rows.map(([name, key, typed, look]) => (
        <div key={name} className="flex h-5 items-center justify-between">
          <span>{name}</span>
          {drawn ? (
            <KbdGroup>
              <Kbd>⌘</Kbd>
              <Kbd>{key}</Kbd>
            </KbdGroup>
          ) : (
            <span className={look}>{typed}</span>
          )}
        </div>
      ))}
    </Panel>
  )
}

function IconButton({ named = false }: { named?: boolean }) {
  return (
    <Panel className="items-center">
      <div className={cn("relative", !named && "invisible")}>
        <span className="block rounded-item bg-foreground px-3 py-1 text-caption text-background">
          Archive
        </span>
        <span className="absolute inset-s-1/2 -bottom-1 -ms-1 size-2 rotate-45 bg-foreground" />
      </div>
      <Button variant="outline" size="icon" aria-label="Archive">
        <ArchiveIcon />
      </Button>
    </Panel>
  )
}

const FILES = ["Inbox", "Drafts", "Sent", "Archive", "Trash"]

// Slower and darker than in an app, the same in both lists: at the real speed
// the eye misses the difference.
const SLOWED = {
  "--duration-fast": "calc(500ms * var(--motion-scale))",
  "--hover-fill": "color-mix(in oklab, var(--foreground) 18%, transparent)",
} as React.CSSProperties

function HoverEach() {
  return (
    <Panel className="gap-0 p-1" style={SLOWED}>
      {FILES.map((name) => (
        <div
          key={name}
          className="flex h-control-md items-center rounded-item px-2 transition-colors duration-(--duration-fast) hover:bg-hover-fill"
        >
          {name}
        </div>
      ))}
    </Panel>
  )
}

function HoverShared() {
  const list = useHighlightLayer<HTMLDivElement>(undefined, {
    follow: "hover",
    rows: "[data-row]",
  })
  return (
    <Panel ref={list} className="highlight-scope gap-0 p-1" style={SLOWED}>
      {FILES.map((name) => (
        <div
          key={name}
          data-row
          className="flex h-control-md items-center rounded-item px-2"
        >
          {name}
        </div>
      ))}
    </Panel>
  )
}

function Swap({ together = false }: { together?: boolean }) {
  const copy = <CopyIcon className="absolute size-4" />
  const check = <CheckIcon className="absolute size-4" />
  const frames = [
    ["Before", copy],
    [
      "Halfway",
      together && (
        <>
          <CopyIcon className="absolute size-4 opacity-50" />
          <CheckIcon className="absolute size-4 opacity-50" />
        </>
      ),
    ],
    ["After", check],
  ] as const
  return (
    <div className="grid w-60 max-w-full grid-cols-3 gap-2 text-body">
      {frames.map(([label, icons]) => (
        <div key={label} className="flex flex-col items-center gap-1">
          <div className="relative flex h-16 w-full items-center justify-center rounded-container border bg-card text-card-foreground">
            {icons}
          </div>
          <span className="text-caption text-muted-foreground">{label}</span>
        </div>
      ))}
    </div>
  )
}

function Loading({ shaped = false }: { shaped?: boolean }) {
  return (
    <Panel className="h-20 justify-center">
      {shaped ? (
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-pill" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ) : (
        <Spinner className="self-center" />
      )}
    </Panel>
  )
}

function Saving({ added = false }: { added?: boolean }) {
  return (
    <Panel>
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground">Before</span>
        <Button>
          <SaveIcon data-icon="inline-start" />
          Save
        </Button>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-muted-foreground">Saving</span>
        <Button disabled>
          <Spinner data-icon="inline-start" />
          {added && <SaveIcon data-icon="inline-start" />}
          Save
        </Button>
      </div>
    </Panel>
  )
}

function Picture({ held = false }: { held?: boolean }) {
  return (
    <div className="grid w-60 max-w-full grid-cols-2 gap-2 text-body">
      {["Before it loads", "After"].map((state) => {
        const loaded = state === "After"
        return (
          <div key={state} className="flex flex-col gap-1">
            <div className="flex h-32 flex-col gap-2 rounded-container border bg-card p-2 text-card-foreground">
              {loaded ? (
                <Photo className="h-16 w-full shrink-0 rounded-item" />
              ) : (
                held && <div className="h-16 shrink-0 rounded-item bg-muted" />
              )}
              <span className="font-medium">Sea walk</span>
            </div>
            <span className="text-caption text-muted-foreground">{state}</span>
          </div>
        )
      })}
    </div>
  )
}

const SIZES = ["Small", "Medium", "Large"]

/** A drawing of a browser's own dropdown list, not a real one. */
function BrowserSelect() {
  return (
    <div
      className="flex w-60 max-w-full flex-col gap-1"
      style={{ fontFamily: "system-ui", fontSize: 13, color: "#222" }}
    >
      <div
        className="flex items-center justify-between px-2 py-1"
        style={{
          background: "linear-gradient(#fff, #ddd)",
          border: "1px solid #999",
          borderRadius: 3,
        }}
      >
        Medium
        <span style={{ fontSize: 9 }}>▼</span>
      </div>
      <div
        className="flex flex-col"
        style={{ backgroundColor: "#fff", border: "1px solid #999" }}
      >
        {SIZES.map((size) => (
          <span
            key={size}
            className="px-2"
            style={
              size === "Medium"
                ? { backgroundColor: "#1e6fd9", color: "#fff" }
                : undefined
            }
          >
            {size}
          </span>
        ))}
      </div>
    </div>
  )
}

/** Glaze's Select, drawn open so both pictures can be seen at once. */
function GlazeSelect() {
  return (
    <div className="flex w-60 max-w-full flex-col gap-1 text-body">
      <div className="flex h-control-md items-center justify-between rounded-control border border-input bg-background px-3 text-foreground dark:bg-input/30">
        Medium
        <ChevronDownIcon className="size-4 text-muted-foreground" />
      </div>
      <div data-surface="2" className={cn(popupSurface, "flex flex-col p-1")}>
        {SIZES.map((size) => (
          <div
            key={size}
            className={cn(
              "flex items-center justify-between rounded-item px-2 py-1",
              size === "Medium" && "bg-hover-fill"
            )}
          >
            {size}
            {size === "Medium" && <CheckIcon className="size-4" />}
          </div>
        ))}
      </div>
    </div>
  )
}

/** Stands for an icon from another, filled set. */
function Filled({ path }: { path: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      fillRule="evenodd"
      aria-hidden="true"
      className="size-4"
    >
      <path d={path} />
    </svg>
  )
}

const FILLED_INBOX =
  "M5 3h14l3 10v8H2v-8L5 3Zm1.5 2-2 8H9a3 3 0 0 0 6 0h4.5l-2-8h-11Z"
const FILLED_SETTINGS =
  "M10 1h4l.6 3 1.7.7 2.5-1.7 2.8 2.8-1.7 2.5.7 1.7 3 .6v4l-3 .6-.7 1.7 1.7 2.5-2.8 2.8-2.5-1.7-1.7.7-.6 3h-4l-.6-3-1.7-.7-2.5 1.7-2.8-2.8 1.7-2.5-.7-1.7-3-.6v-4l3-.6.7-1.7L2.4 5.8 5.2 3l2.5 1.7L9.4 4l.6-3Zm2 7.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"

function Items({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <Panel className="gap-2">
      {rows.map(([name, icon]) => (
        <div key={name} className="flex h-5 items-center gap-2">
          <span className="flex w-5 justify-center">{icon}</span>
          <span>{name}</span>
        </div>
      ))}
    </Panel>
  )
}

function IconSet({ mixed = false }: { mixed?: boolean }) {
  return (
    <Items
      rows={[
        ["Home", <HouseIcon className="size-4" />],
        [
          "Inbox",
          mixed ? (
            <Filled path={FILLED_INBOX} />
          ) : (
            <InboxIcon className="size-4" />
          ),
        ],
        ["Calendar", <CalendarIcon className="size-4" />],
        [
          "Settings",
          mixed ? (
            <Filled path={FILLED_SETTINGS} />
          ) : (
            <SettingsIcon className="size-4" />
          ),
        ],
      ]}
    />
  )
}

function IconLine({ uneven = false }: { uneven?: boolean }) {
  const line = (width: number) => (uneven ? width : undefined)
  return (
    <Items
      rows={[
        ["Home", <HouseIcon className="size-4" strokeWidth={line(1)} />],
        ["Inbox", <InboxIcon className="size-4" strokeWidth={line(3)} />],
        [
          "Calendar",
          <CalendarIcon className="size-4" strokeWidth={line(1.5)} />,
        ],
        [
          "Settings",
          <SettingsIcon className="size-4" strokeWidth={line(2.5)} />,
        ],
      ]}
    />
  )
}

function Emoji({ typed = false }: { typed?: boolean }) {
  return (
    <Items
      rows={[
        ["Projects", typed ? "📁" : <FolderIcon className="size-4" />],
        ["Favorites", typed ? "⭐" : <StarIcon className="size-4" />],
        ["Trash", typed ? "🗑️" : <Trash2Icon className="size-4" />],
      ]}
    />
  )
}

export const PARTS: Examples = {
  floating: { dont: <Floating />, instead: <Floating raised /> },
  corners: { dont: <Corners fixed />, instead: <Corners /> },
  "scroll-fade": {
    dont: <ScrollingList />,
    instead: <ScrollingList faded />,
  },
  "one-main-button": { dont: <Actions both />, instead: <Actions /> },
  shortcuts: { dont: <Shortcuts />, instead: <Shortcuts drawn /> },
  "icon-tooltip": { dont: <IconButton />, instead: <IconButton named /> },
  "one-highlight": {
    dont: <HoverEach />,
    instead: <HoverShared />,
    live: true,
  },
  "swap-together": { dont: <Swap />, instead: <Swap together /> },
  skeleton: { dont: <Loading />, instead: <Loading shaped /> },
  "button-loading": { dont: <Saving added />, instead: <Saving /> },
  "image-size": { dont: <Picture />, instead: <Picture held /> },
  "own-select": { dont: <BrowserSelect />, instead: <GlazeSelect /> },
  "one-icon-set": { dont: <IconSet mixed />, instead: <IconSet /> },
  "icon-line": { dont: <IconLine uneven />, instead: <IconLine /> },
  "no-emoji": { dont: <Emoji typed />, instead: <Emoji /> },
}
