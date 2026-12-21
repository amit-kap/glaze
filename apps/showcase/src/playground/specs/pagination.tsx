import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@amit-kap/glaze/components/pagination"
import { jsxElement, jsxProp } from "../code"
import { stay } from "../preview"
import { definePlayground, type Value, type Values } from "../types"

const controls = {
  count: { type: "number", label: "Pages", default: 3, min: 2, max: 10 },
  current: {
    type: "number",
    label: "Current page",
    default: 1,
    min: 1,
    max: 10,
  },
  arrows: { type: "boolean", label: "Previous and next", default: true },
  ellipsis: {
    type: "boolean",
    label: "Ellipsis",
    default: false,
    when: (values: Record<string, Value>) => (values.count as number) > 3,
  },
} as const

// The pages shown, null standing for those left out: the first, the last and
// the ones beside the current page.
function pages({ count, current, ellipsis }: Values<typeof controls>) {
  const at = Math.min(current, count)
  const all = Array.from({ length: count }, (_, index) => index + 1)
  if (!ellipsis || count <= 3) return { at, list: all as (number | null)[] }
  const kept = all.filter(
    (page) => page === 1 || page === count || Math.abs(page - at) <= 1
  )
  return {
    at,
    list: kept.flatMap((page, index) =>
      index && page - kept[index - 1] > 1 ? [null, page] : [page]
    ),
  }
}

export default definePlayground({
  controls,
  render(values) {
    const { at, list } = pages(values)
    return (
      <Pagination>
        <PaginationContent>
          {values.arrows && (
            <PaginationItem>
              <PaginationPrevious href="#" onClick={stay} />
            </PaginationItem>
          )}
          {list.map((page, index) => (
            <PaginationItem key={page ?? `gap-${index}`}>
              {page === null ? (
                <PaginationEllipsis />
              ) : (
                <PaginationLink href="#" isActive={page === at} onClick={stay}>
                  {page}
                </PaginationLink>
              )}
            </PaginationItem>
          ))}
          {values.arrows && (
            <PaginationItem>
              <PaginationNext href="#" onClick={stay} />
            </PaginationItem>
          )}
        </PaginationContent>
      </Pagination>
    )
  },
  code(values) {
    const { at, list } = pages(values)
    const item = (child: string) => jsxElement("PaginationItem", [], [child])
    const href = jsxProp("href", "#")
    return jsxElement(
      "Pagination",
      [],
      [
        jsxElement(
          "PaginationContent",
          [],
          [
            ...(values.arrows
              ? [item(jsxElement("PaginationPrevious", [href], []))]
              : []),
            ...list.map((page) =>
              item(
                page === null
                  ? "<PaginationEllipsis />"
                  : jsxElement(
                      "PaginationLink",
                      [href, ...(page === at ? ["isActive"] : [])],
                      [String(page)]
                    )
              )
            ),
            ...(values.arrows
              ? [item(jsxElement("PaginationNext", [href], []))]
              : []),
          ]
        ),
      ]
    )
  },
})
