import { CircleCheckIcon, FolderCodeIcon } from "lucide-react"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@amit-kap/glaze/components/alert"
import { Badge } from "@amit-kap/glaze/components/badge"
import { Button } from "@amit-kap/glaze/components/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@amit-kap/glaze/components/empty"
import { Progress } from "@amit-kap/glaze/components/progress"
import { Skeleton } from "@amit-kap/glaze/components/skeleton"
import { Spinner } from "@amit-kap/glaze/components/spinner"
import { StatusDot } from "@amit-kap/glaze/components/status-dot"
import { toast } from "@amit-kap/glaze/components/toast"

import type { Cell } from "./cell"

function AlertCell() {
  return (
    <Alert>
      <CircleCheckIcon />
      <AlertTitle>Payment successful</AlertTitle>
      <AlertDescription>
        Your receipt is on its way to your inbox.
      </AlertDescription>
    </Alert>
  )
}

function ToastCell() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast.add({
          title: "Event created",
          description: "Thursday, December 17 at 9:00 AM",
        })
      }
    >
      Show toast
    </Button>
  )
}

function ProgressCell() {
  return <Progress value={65} aria-label="Upload" className="w-46" />
}

function SkeletonCell() {
  return (
    <div className="flex items-center gap-4">
      <Skeleton className="size-12 rounded-pill" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-60" />
        <Skeleton className="h-4 w-50" />
      </div>
    </div>
  )
}

function SpinnerCell() {
  return <Spinner />
}

// Not the "busy" dot: it pulses, and on a page of demos that draws the eye.
function StatusDotCell() {
  return (
    <span className="flex items-center gap-2 text-body">
      <StatusDot state="active" />
      Active
    </span>
  )
}

function BadgeCell() {
  return <Badge>Paid</Badge>
}

function EmptyCell() {
  return (
    <Empty className="flex-row p-0 text-start">
      <EmptyMedia variant="icon" className="mb-0">
        <FolderCodeIcon />
      </EmptyMedia>
      <EmptyHeader className="items-start gap-1">
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>Create your first project.</EmptyDescription>
      </EmptyHeader>
      <Button>Create project</Button>
    </Empty>
  )
}

export const feedbackCells: Cell[] = [
  { id: "alert", demo: AlertCell, cols: 2 },
  { id: "toast", demo: ToastCell },
  { id: "progress", demo: ProgressCell },
  { id: "skeleton", demo: SkeletonCell, cols: 2 },
  { id: "spinner", demo: SpinnerCell },
  { id: "status-dot", demo: StatusDotCell },
  { id: "badge", demo: BadgeCell, cols: 2 },
  { id: "empty", demo: EmptyCell, cols: 2 },
]
