import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@amit-kap/glaze/components/table"
import { jsxElement, jsxProp } from "../code"
import { definePlayground } from "../types"

const INVOICES = [
  ["INV001", "Paid", "$250.00"],
  ["INV002", "Pending", "$150.00"],
  ["INV003", "Unpaid", "$350.00"],
  ["INV004", "Paid", "$450.00"],
  ["INV005", "Paid", "$550.00"],
  ["INV006", "Pending", "$200.00"],
  ["INV007", "Unpaid", "$300.00"],
  ["INV008", "Paid", "$100.00"],
]

const totalOf = (rows: string[][]) =>
  `$${rows.reduce((sum, row) => sum + Number(row[2].slice(1)), 0).toLocaleString("en-US")}.00`

const controls = {
  count: { type: "number", label: "Rows", default: 4, min: 2, max: 8 },
  caption: { type: "boolean", label: "Caption", default: false },
  footer: { type: "boolean", label: "Footer", default: false },
  selected: { type: "boolean", label: "Selected row", default: false },
} as const

export default definePlayground({
  controls,
  render({ count, caption, footer, selected }) {
    const rows = INVOICES.slice(0, count)
    return (
      <div className="w-full max-w-md">
        <Table>
          {caption && <TableCaption>Recent invoices</TableCaption>}
          <TableHeader>
            <TableRow>
              <TableHead>Invoice</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-end">Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(([invoice, status, amount], index) => (
              <TableRow
                key={invoice}
                data-state={selected && index === 1 ? "selected" : undefined}
              >
                <TableCell>{invoice}</TableCell>
                <TableCell>{status}</TableCell>
                <TableCell className="text-end">{amount}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          {footer && (
            <TableFooter>
              <TableRow>
                <TableCell colSpan={2}>Total</TableCell>
                <TableCell className="text-end">{totalOf(rows)}</TableCell>
              </TableRow>
            </TableFooter>
          )}
        </Table>
      </div>
    )
  },
  code({ count, caption, footer, selected }) {
    const rows = INVOICES.slice(0, count)
    const end = jsxProp("className", "text-end")
    const cell = (text: string, props: string[] = []) =>
      jsxElement("TableCell", props, [text])
    return jsxElement(
      "Table",
      [],
      [
        ...(caption
          ? [jsxElement("TableCaption", [], ["Recent invoices"])]
          : []),
        jsxElement(
          "TableHeader",
          [],
          [
            jsxElement(
              "TableRow",
              [],
              [
                "<TableHead>Invoice</TableHead>",
                "<TableHead>Status</TableHead>",
                jsxElement("TableHead", [end], ["Amount"]),
              ]
            ),
          ]
        ),
        jsxElement(
          "TableBody",
          [],
          rows.map(([invoice, status, amount], index) =>
            jsxElement(
              "TableRow",
              selected && index === 1
                ? [jsxProp("data-state", "selected")]
                : [],
              [cell(invoice), cell(status), cell(amount, [end])]
            )
          )
        ),
        ...(footer
          ? [
              jsxElement(
                "TableFooter",
                [],
                [
                  jsxElement(
                    "TableRow",
                    [],
                    [cell("Total", ["colSpan={2}"]), cell(totalOf(rows), [end])]
                  ),
                ]
              ),
            ]
          : []),
      ]
    )
  },
})
