import * as React from "react"
import {
  BadgeCheckIcon,
  ChevronRightIcon,
  ChevronsUpDownIcon,
  FileTextIcon,
  MoreHorizontalIcon,
} from "lucide-react"
import { Bar, BarChart, XAxis, YAxis } from "recharts"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@amit-kap/glaze/components/accordion"
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
} from "@amit-kap/glaze/components/avatar"
import { Badge } from "@amit-kap/glaze/components/badge"
import { Button } from "@amit-kap/glaze/components/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@amit-kap/glaze/components/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@amit-kap/glaze/components/carousel"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@amit-kap/glaze/components/chart"
import { CodeBlock } from "@amit-kap/glaze/components/code-block"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@amit-kap/glaze/components/collapsible"
import {
  DataTable,
  type DataTableColumnDef,
} from "@amit-kap/glaze/components/data-table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@amit-kap/glaze/components/dropdown-menu"
import { Field, FieldLabel } from "@amit-kap/glaze/components/field"
import { Input } from "@amit-kap/glaze/components/input"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemMedia,
  ItemTitle,
} from "@amit-kap/glaze/components/item"
import { Kbd, KbdGroup } from "@amit-kap/glaze/components/kbd"
import {
  ListRow,
  ListRowActions,
  ListRowIcon,
  ListRowLabel,
} from "@amit-kap/glaze/components/list-row"
import { Marker, MarkerContent } from "@amit-kap/glaze/components/marker"
import { NumberField } from "@amit-kap/glaze/components/number-field"
import { PropertyRow } from "@amit-kap/glaze/components/property-row"
import { ScrollArea } from "@amit-kap/glaze/components/scroll-area"
import { Switch } from "@amit-kap/glaze/components/switch"
import {
  Table,
  TableBody,
  TableCell as Td,
  TableHead,
  TableHeader,
  TableRow,
} from "@amit-kap/glaze/components/table"

import { stay, type Cell } from "./cell"

const visitors = [
  222, 97, 167, 242, 373, 301, 245, 409, 59, 261, 327, 292, 342, 137, 120, 138,
  446, 364, 243, 89, 137, 224, 138, 387,
].map((count, index) => ({ day: `Apr ${index + 1}`, visitors: count }))

function ChartCell() {
  return (
    <ChartContainer
      config={{ visitors: { label: "Visitors", color: "var(--chart-3)" } }}
      className="aspect-auto size-full"
    >
      <BarChart
        accessibilityLayer
        data={visitors}
        margin={{ top: 8, right: 8, bottom: 0, left: 8 }}
      >
        <XAxis
          dataKey="day"
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          ticks={["Apr 1", "Apr 7", "Apr 13", "Apr 19", "Apr 24"]}
          interval={0}
        />
        <YAxis hide domain={[0, "dataMax"]} />
        <ChartTooltip content={<ChartTooltipContent className="w-36" />} />
        <Bar
          dataKey="visitors"
          fill="var(--color-visitors)"
          radius={[4, 4, 0, 0]}
          isAnimationActive={false}
        />
      </BarChart>
    </ChartContainer>
  )
}

type Payment = {
  email: string
  status: "Paid" | "Pending" | "Failed"
  amount: string
}

const payments: Payment[] = [
  { email: "ada@analytical.io", status: "Paid", amount: "$316.00" },
  { email: "grace@cobol.dev", status: "Pending", amount: "$242.00" },
  { email: "alan@bombe.uk", status: "Paid", amount: "$837.00" },
  { email: "kj@nasa.gov", status: "Failed", amount: "$721.00" },
]

const statusVariant = {
  Paid: "default",
  Pending: "secondary",
  Failed: "destructive",
} as const

const paymentColumns: DataTableColumnDef<Payment>[] = [
  { accessorKey: "email", header: "Email" },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={statusVariant[row.original.status]}>
        {row.original.status}
      </Badge>
    ),
  },
  {
    accessorKey: "amount",
    header: () => <div className="text-end">Amount</div>,
    cell: ({ row }) => <div className="text-end">{row.original.amount}</div>,
  },
]

function DataTableCell() {
  return (
    <DataTable
      columns={paymentColumns}
      data={payments}
      getRowId={(row) => row.email}
      filterColumn="email"
      filterPlaceholder="Filter emails…"
      enablePagination={false}
      className="self-start pt-3"
    />
  )
}

const invoices = [
  ["INV001", "Paid", "Credit Card", "$250.00"],
  ["INV002", "Pending", "PayPal", "$150.00"],
  ["INV003", "Unpaid", "Bank Transfer", "$350.00"],
  ["INV004", "Paid", "Credit Card", "$450.00"],
  ["INV005", "Paid", "PayPal", "$550.00"],
]

function TableCell() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Method</TableHead>
          <TableHead className="text-end">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map(([invoice, status, method, amount]) => (
          <TableRow key={invoice}>
            <Td className="font-medium">{invoice}</Td>
            <Td>{status}</Td>
            <Td>{method}</Td>
            <Td className="text-end">{amount}</Td>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function CardCell() {
  const id = React.useId()
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Login to your account</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => event.preventDefault()}
        >
          <Field>
            <FieldLabel htmlFor={id}>Email</FieldLabel>
            <Input id={id} type="email" placeholder="m@example.com" />
          </Field>
          <Button type="submit">Login</Button>
        </form>
      </CardContent>
    </Card>
  )
}

function AvatarCell() {
  return (
    <AvatarGroup className="-space-x-1">
      {["AK", "GH", "KJ"].map((initials) => (
        <Avatar key={initials}>
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
      ))}
    </AvatarGroup>
  )
}

function KbdCell() {
  return (
    <KbdGroup>
      <Kbd>⌘</Kbd>
      <Kbd>⇧</Kbd>
      <Kbd>P</Kbd>
    </KbdGroup>
  )
}

function ListRowCell() {
  return (
    <ListRow selected>
      <ListRowIcon>
        <FileTextIcon />
      </ListRowIcon>
      <ListRowLabel>Project brief</ListRowLabel>
      <ListRowActions>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="More for Project brief"
              />
            }
          >
            <MoreHorizontalIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuItem>Rename</DropdownMenuItem>
            <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </ListRowActions>
    </ListRow>
  )
}

function MarkerCell() {
  return (
    <Marker variant="separator">
      <MarkerContent>Today</MarkerContent>
    </Marker>
  )
}

function PropertyRowCell() {
  const [radius, setRadius] = React.useState(10)
  return (
    <div className="flex w-full flex-col gap-2 text-body">
      <PropertyRow name="radius">
        <span className="flex-1 text-muted-foreground">Radius</span>
        <NumberField
          size="xs"
          aria-label="Radius"
          unit="px"
          min={0}
          value={radius}
          onValueChange={setRadius}
          className="w-16"
        />
      </PropertyRow>
      <PropertyRow name="shadow">
        <span className="flex-1 text-muted-foreground">Shadow</span>
        <Switch defaultChecked aria-label="Shadow" />
      </PropertyRow>
    </div>
  )
}

function ItemCell() {
  return (
    <Item variant="outline" render={<a href="#" onClick={stay} />}>
      <ItemMedia variant="icon">
        <BadgeCheckIcon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Profile verified</ItemTitle>
      </ItemContent>
      <ItemActions>
        <ChevronRightIcon className="size-4 text-muted-foreground" />
      </ItemActions>
    </Item>
  )
}

const snippet = `import { Badge } from "@amit-kap/glaze/components/badge"
<Badge variant="outline">New</Badge>`

function CodeBlockCell() {
  return <CodeBlock className="w-full">{snippet}</CodeBlock>
}

function CarouselCell() {
  return (
    <Carousel
      opts={{ align: "start" }}
      className="w-full max-w-80"
      aria-label="Numbers"
    >
      <CarouselContent className="-ms-2">
        {[1, 2, 3, 4, 5].map((number) => (
          <CarouselItem key={number} className="basis-1/3 ps-2">
            <div className="p-px">
              <Card className="h-22 items-center justify-center">
                <span className="text-heading font-strong">{number}</span>
              </Card>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className="-inset-s-10" />
      <CarouselNext className="-inset-e-10" />
    </Carousel>
  )
}

const questions = [
  ["Is it accessible?", "Yes. It follows the WAI-ARIA pattern."],
  ["Is it styled?", "Yes. Every value is a theme token."],
  ["Is it animated?", "Yes, and it respects reduced motion."],
]

// An open answer is taller than the cell, so the list scrolls inside it.
function AccordionCell() {
  return (
    <ScrollArea className="size-full">
      <Accordion>
        {questions.map(([question, answer]) => (
          <AccordionItem key={question} value={question}>
            <AccordionTrigger className="py-1.5">{question}</AccordionTrigger>
            <AccordionContent>{answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </ScrollArea>
  )
}

function Repository({ children }: { children: string }) {
  return (
    <div className="rounded-control border px-3 py-1.5 font-mono text-caption">
      {children}
    </div>
  )
}

// As tall as it is when open, so the button stays under the pointer.
function CollapsibleCell() {
  return (
    <div className="h-25 w-full">
      <Collapsible className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-body font-medium">
          2 repositories
          <CollapsibleTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label="Show all repositories"
              />
            }
          >
            <ChevronsUpDownIcon />
          </CollapsibleTrigger>
        </div>
        <Repository>@base-ui/react</Repository>
        <CollapsibleContent>
          <Repository>lucide-react</Repository>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}

export const dataCells: Cell[] = [
  { id: "chart", demo: ChartCell, cols: 3, rows: 2 },
  { id: "data-table", demo: DataTableCell, cols: 3, rows: 2 },
  { id: "table", demo: TableCell, cols: 2, rows: 2 },
  { id: "card", demo: CardCell, rows: 2 },
  { id: "avatar", demo: AvatarCell },
  { id: "kbd", demo: KbdCell },
  { id: "list-row", demo: ListRowCell },
  { id: "marker", demo: MarkerCell },
  { id: "property-row", demo: PropertyRowCell },
  { id: "item", demo: ItemCell },
  { id: "code-block", demo: CodeBlockCell, cols: 2 },
  { id: "carousel", demo: CarouselCell, cols: 2 },
  { id: "accordion", demo: AccordionCell },
  { id: "collapsible", demo: CollapsibleCell },
]
