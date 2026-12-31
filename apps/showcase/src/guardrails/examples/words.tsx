// The pictures for Type, Color, Accessibility, Navigation, Forms and Spacing.
// A "don't" is drawn with inline styles, since the classes for it are the ones
// the token check forbids.

import { FileTextIcon } from "lucide-react"

import { Badge } from "@amit-kap/glaze/components/badge"
import { Button } from "@amit-kap/glaze/components/button"
import { Field, FieldLabel } from "@amit-kap/glaze/components/field"
import { Input } from "@amit-kap/glaze/components/input"
import { ListRow, ListRowLabel } from "@amit-kap/glaze/components/list-row"
import { Switch } from "@amit-kap/glaze/components/switch"
import { cn } from "@amit-kap/glaze/lib/utils"
import { Panel, Photo, type Examples } from "./kit"

const PEOPLE = ["Maya Levi", "Noam Bar", "Dana Katz"]

function Plan({ odd = false }: { odd?: boolean }) {
  const size = (fontSize: number) => (odd ? { fontSize } : undefined)
  return (
    <Panel>
      <div className="flex flex-col">
        <span className={odd ? "" : "text-title"} style={size(21)}>
          Billing
        </span>
        <span
          className={cn("text-muted-foreground", !odd && "text-body")}
          style={size(11)}
        >
          Pro plan, monthly
        </span>
      </div>
      <div className="flex items-baseline justify-between">
        <span
          className={cn("text-muted-foreground", !odd && "text-caption")}
          style={size(15)}
        >
          Next invoice
        </span>
        <span className={odd ? "" : "text-body"} style={size(17)}>
          4 January
        </span>
      </div>
    </Panel>
  )
}

function Weights({ all = false }: { all?: boolean }) {
  const weight = (fontWeight: number) => (all ? { fontWeight } : undefined)
  return (
    <Panel className="gap-1">
      <span className="text-title font-medium" style={weight(800)}>
        Pro plan
      </span>
      <span style={weight(700)}>$12 a month</span>
      <span className="text-muted-foreground" style={weight(600)}>
        Unlimited projects
      </span>
      <span className="text-muted-foreground" style={weight(300)}>
        Priority support
      </span>
    </Panel>
  )
}

function Team({ title }: { title: string }) {
  return (
    <Panel>
      <span className="font-medium">{title}</span>
      <div className="flex flex-col gap-1 text-muted-foreground">
        <span>Maya Levi</span>
        <span>Noam Bar</span>
      </div>
    </Panel>
  )
}

function Invoice({ faded = false }: { faded?: boolean }) {
  return (
    <Panel className="gap-0">
      <span className="font-medium">Payment received</span>
      <span
        className="text-muted-foreground"
        style={faded ? { opacity: 0.7 } : undefined}
      >
        Invoice 204, $48
      </span>
      <span
        className="text-muted-foreground"
        style={faded ? { opacity: 0.4 } : undefined}
      >
        2 minutes ago
      </span>
    </Panel>
  )
}

function Alerts({ pasted = false }: { pasted?: boolean }) {
  const blue = pasted ? { backgroundColor: "#2563eb" } : undefined
  return (
    <Panel>
      <div className="flex items-center justify-between">
        <span>Notifications</span>
        <Switch defaultChecked aria-label="Notifications" style={blue} />
      </div>
      <Button className="self-start">Save</Button>
    </Panel>
  )
}

function Rows({ gray = false }: { gray?: boolean }) {
  return (
    <div className="flex w-60 max-w-full flex-col gap-2">
      {["bg-card", "bg-muted"].map((surface) => (
        <div
          key={surface}
          className={cn("rounded-container border p-1", surface)}
        >
          <ListRow
            className={gray ? undefined : "bg-hover-fill"}
            style={gray ? { backgroundColor: "#f5f5f5" } : undefined}
          >
            <ListRowLabel>Drafts</ListRowLabel>
          </ListRow>
          <ListRow>
            <ListRowLabel>Sent</ListRowLabel>
          </ListRow>
        </div>
      ))}
    </div>
  )
}

function Builds({ words = false }: { words?: boolean }) {
  return (
    <Panel>
      {(
        [
          ["Website", "success", "bg-success", "Passed"],
          ["Mac app", "destructive", "bg-destructive", "Failed"],
        ] as const
      ).map(([name, variant, dot, word]) => (
        <div key={name} className="flex h-5 items-center justify-between">
          <span>{name}</span>
          {words ? (
            <Badge variant={variant}>{word}</Badge>
          ) : (
            <span className={cn("size-2 rounded-pill", dot)} />
          )}
        </div>
      ))}
    </Panel>
  )
}

function Contrast({ faint = false }: { faint?: boolean }) {
  return (
    <div className="grid w-60 max-w-full grid-cols-2 overflow-clip rounded-container border">
      {["light", "dark"].map((mode) => (
        <div
          key={mode}
          data-theme="nova"
          className={cn(mode, "flex flex-col bg-background p-4 text-body")}
        >
          <span>Storage</span>
          <span
            className="text-muted-foreground"
            style={faint ? { color: "#8f8f8f", opacity: 0.6 } : undefined}
          >
            4 GB left
          </span>
        </div>
      ))}
    </div>
  )
}

/** A button as it looks with keyboard focus. */
const FOCUSED = "border-ring outline-1 outline-ring outline-solid"

function Focus({ shown = false }: { shown?: boolean }) {
  return (
    <Panel className="flex-row">
      <Button variant="outline">Cancel</Button>
      <Button variant="outline" className={shown ? FOCUSED : undefined}>
        Share
      </Button>
      <Button variant="outline">Copy</Button>
    </Panel>
  )
}

function Files({ cut = false }: { cut?: boolean }) {
  return (
    <Panel className="p-2">
      <div className={cut ? "overflow-clip" : undefined}>
        {["Invoices", "Contracts", "Receipts"].map((name, index) => (
          <ListRow
            key={name}
            className={index === 0 ? "ring-2 ring-ring" : undefined}
          >
            <ListRowLabel>{name}</ListRowLabel>
          </ListRow>
        ))}
      </div>
    </Panel>
  )
}

function Address({ labels = false }: { labels?: boolean }) {
  return (
    <Panel>
      {[
        ["City", "Haifa"],
        ["Last name", "Paris"],
      ].map(([label, value]) =>
        labels ? (
          <Field key={label} className="gap-1">
            <FieldLabel>{label}</FieldLabel>
            <Input defaultValue={value} />
          </Field>
        ) : (
          <Input key={label} defaultValue={value} placeholder={label} />
        )
      )}
    </Panel>
  )
}

function Menu({ marked = false }: { marked?: boolean }) {
  return (
    <Panel className="gap-0 p-1">
      {["Overview", "Members", "Billing"].map((name) => (
        <ListRow key={name} selected={marked && name === "Members"}>
          <ListRowLabel>{name}</ListRowLabel>
        </ListRow>
      ))}
    </Panel>
  )
}

/** The same small phone, before and after a tap on the field. */
function Phone({ zoomed = false }: { zoomed?: boolean }) {
  return (
    <div className="h-36 w-48 overflow-clip rounded-container border bg-card">
      <div
        className="flex origin-top-left flex-col gap-1 p-4"
        style={zoomed ? { transform: "scale(1.5)" } : undefined}
      >
        <span className="text-body font-medium">Project name</span>
        <Input
          defaultValue="Atlas"
          aria-label="Project name"
          className="border-ring"
          style={{ fontSize: zoomed ? 12 : 16 }}
        />
      </div>
    </div>
  )
}

function BrowserPopup() {
  return (
    <div
      className="flex w-60 max-w-full flex-col gap-4 p-4 shadow-modal"
      style={{
        backgroundColor: "#fff",
        color: "#222",
        borderRadius: 10,
        fontFamily: "system-ui",
        fontSize: 13,
      }}
    >
      <span>acme.com says: Delete it?</span>
      <div className="flex justify-end gap-2">
        {["Cancel", "OK"].map((label) => (
          <span
            key={label}
            className="px-3 py-1"
            style={{
              backgroundColor: label === "OK" ? "#0a66d8" : "#dcdcdc",
              color: label === "OK" ? "#fff" : "#222",
              borderRadius: 5,
            }}
          >
            {label}
          </span>
        ))}
      </div>
    </div>
  )
}

function OwnDialog() {
  return (
    <Panel className="border-transparent bg-popover shadow-modal ring-1 ring-foreground/10">
      <div className="flex flex-col gap-1">
        <span className="text-title font-medium">Delete Atlas?</span>
        <span className="text-muted-foreground">
          You can restore it for 30 days.
        </span>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button variant="destructive">Delete</Button>
      </div>
    </Panel>
  )
}

/** People with the distance between them drawn and named. */
function Steps({ gaps }: { gaps: readonly number[] }) {
  return (
    <Panel className="gap-0">
      {PEOPLE.map((name, index) => (
        <div key={name}>
          {index > 0 && (
            <div
              className="flex items-center bg-mark-2/15 px-1 text-micro text-muted-foreground"
              style={{ height: gaps[index - 1] }}
            >
              {gaps[index - 1]}
            </div>
          )}
          <span className="block">{name}</span>
        </div>
      ))}
    </Panel>
  )
}

function Gap({ margins = false }: { margins?: boolean }) {
  return (
    <Panel className={margins ? "gap-0" : "gap-2"}>
      {PEOPLE.map((name) => (
        <div key={name} className={margins ? "bg-mark-2/15 pb-2" : undefined}>
          <div className="rounded-item bg-muted px-2 py-1">{name}</div>
        </div>
      ))}
    </Panel>
  )
}

function Article({ pulled = false }: { pulled?: boolean }) {
  return (
    <Panel className="gap-0 overflow-clip p-0">
      <Photo className="h-20 w-full" />
      <div
        className="relative flex flex-col gap-1 p-4"
        style={pulled ? { marginTop: -44 } : undefined}
      >
        <span className="text-title font-medium">
          A weekend walk along the coast of Haifa
        </span>
        <span className="flex items-center gap-1 text-caption text-muted-foreground">
          <FileTextIcon className="size-3" />6 min read
        </span>
      </div>
    </Panel>
  )
}

export const WORDS: Examples = {
  "text-sizes": { dont: <Plan odd />, instead: <Plan /> },
  weights: { dont: <Weights all />, instead: <Weights /> },
  "sentence-case": {
    dont: <Team title="TEAM MEMBERS" />,
    instead: <Team title="Team members" />,
  },
  "two-text-colors": { dont: <Invoice faded />, instead: <Invoice /> },
  "theme-colors": { dont: <Alerts pasted />, instead: <Alerts /> },
  "shared-fills": { dont: <Rows gray />, instead: <Rows /> },
  "color-alone": { dont: <Builds />, instead: <Builds words /> },
  contrast: { dont: <Contrast faint />, instead: <Contrast /> },
  "focus-ring": { dont: <Focus />, instead: <Focus shown /> },
  "focus-cut": { dont: <Files cut />, instead: <Files /> },
  "field-label": { dont: <Address />, instead: <Address labels /> },
  "current-page": { dont: <Menu />, instead: <Menu marked /> },
  "phone-fields": { dont: <Phone zoomed />, instead: <Phone /> },
  "own-dialogs": { dont: <BrowserPopup />, instead: <OwnDialog /> },
  "spacing-steps": {
    dont: <Steps gaps={[17, 11]} />,
    instead: <Steps gaps={[12, 12]} />,
  },
  "container-gap": { dont: <Gap margins />, instead: <Gap /> },
  "negative-margin": { dont: <Article pulled />, instead: <Article /> },
}
