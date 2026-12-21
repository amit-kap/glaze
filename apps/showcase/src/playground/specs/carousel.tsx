import { Card, CardContent } from "@amit-kap/glaze/components/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@amit-kap/glaze/components/carousel"
import { jsxElement, jsxProp } from "../code"
import { definePlayground, type Values } from "../types"

const controls = {
  orientation: {
    type: "enum",
    label: "Orientation",
    options: ["horizontal", "vertical"],
    names: { horizontal: "Row", vertical: "Column" },
    default: "horizontal",
  },
  perView: {
    type: "enum",
    label: "Slides in view",
    options: ["1", "2", "3"],
    default: "1",
  },
  count: { type: "number", label: "Slides", default: 5, min: 2, max: 8 },
  arrows: { type: "boolean", label: "Arrows", default: true },
  loop: { type: "boolean", label: "Loop", default: false },
} as const

const basisOf = ({ perView }: Values<typeof controls>) =>
  ({ "1": undefined, "2": "basis-1/2", "3": "basis-1/3" })[perView]

const CONTENT_HEIGHT = "h-64"
const ROW_SLIDE = "flex h-48 items-center justify-center"
const COLUMN_SLIDE = "flex h-full items-center justify-center"

export default definePlayground({
  controls,
  render(values) {
    const { orientation, perView, count, arrows, loop } = values
    const column = orientation === "vertical"
    return (
      // The arrows sit outside the carousel: the padding keeps them in view.
      <div className="w-full max-w-sm p-12">
        <Carousel
          // Embla reads its slides and options once.
          key={`${orientation} ${perView} ${count} ${loop}`}
          orientation={orientation}
          opts={loop ? { loop } : undefined}
        >
          <CarouselContent className={column ? CONTENT_HEIGHT : undefined}>
            {Array.from({ length: count }, (_, index) => (
              <CarouselItem key={index} className={basisOf(values)}>
                {/* Room for the card's edge inside the clipped track. */}
                <div className="h-full p-1">
                  <Card className="h-full">
                    <CardContent className={column ? COLUMN_SLIDE : ROW_SLIDE}>
                      <span className="text-heading font-strong">
                        {index + 1}
                      </span>
                    </CardContent>
                  </Card>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          {arrows && <CarouselPrevious />}
          {arrows && <CarouselNext />}
        </Carousel>
      </div>
    )
  },
  code(values) {
    const { orientation, count, arrows, loop } = values
    const basis = basisOf(values)
    const column = orientation === "vertical"
    return jsxElement(
      "Carousel",
      [
        ...(orientation === "horizontal"
          ? []
          : [jsxProp("orientation", orientation)]),
        ...(loop ? ["opts={{ loop: true }}"] : []),
      ],
      [
        jsxElement(
          "CarouselContent",
          column ? [jsxProp("className", CONTENT_HEIGHT)] : [],
          [
            `{Array.from({ length: ${count} }, (_, index) => (\n  ${jsxElement(
              "CarouselItem",
              ["key={index}", ...(basis ? [jsxProp("className", basis)] : [])],
              [
                jsxElement(
                  "div",
                  [jsxProp("className", "h-full p-1")],
                  [
                    jsxElement(
                      "Card",
                      [jsxProp("className", "h-full")],
                      [
                        jsxElement(
                          "CardContent",
                          [
                            jsxProp(
                              "className",
                              column ? COLUMN_SLIDE : ROW_SLIDE
                            ),
                          ],
                          ["{index + 1}"]
                        ),
                      ]
                    ),
                  ]
                ),
              ]
            ).replaceAll("\n", "\n  ")}\n))}`,
          ]
        ),
        ...(arrows ? ["<CarouselPrevious />", "<CarouselNext />"] : []),
      ]
    )
  },
})
