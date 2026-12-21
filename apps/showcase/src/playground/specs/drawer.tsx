import { Button } from "@amit-kap/glaze/components/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@amit-kap/glaze/components/drawer"
import { jsxElement, jsxProp, jsxText } from "../code"
import { definePlayground } from "../types"

const controls = {
  swipeDirection: {
    type: "enum",
    label: "Side",
    options: ["up", "right", "down", "left"],
    names: { up: "Top", right: "Right", down: "Bottom", left: "Left" },
    default: "down",
  },
  title: { type: "text", label: "Title", default: "Move goal" },
  description: {
    type: "text",
    label: "Description",
    default: "Set your daily activity goal.",
    multiline: true,
  },
  showSwipeHandle: { type: "boolean", label: "Swipe handle", default: false },
  closeButton: { type: "boolean", label: "Close button", default: false },
  modal: { type: "boolean", label: "Modal", default: true },
  footer: { type: "boolean", label: "Footer", default: true },
} as const

export default definePlayground({
  controls,
  render(values) {
    const { swipeDirection, showSwipeHandle, modal } = values
    return (
      <Drawer
        key={`${swipeDirection}-${modal}`}
        swipeDirection={swipeDirection}
        showSwipeHandle={showSwipeHandle}
        modal={modal}
      >
        <DrawerTrigger render={<Button variant="outline" />}>
          Open drawer
        </DrawerTrigger>
        <DrawerContent showCloseButton={values.closeButton}>
          <DrawerHeader>
            <DrawerTitle>{values.title}</DrawerTitle>
            <DrawerDescription>{values.description}</DrawerDescription>
          </DrawerHeader>
          {values.footer && (
            <DrawerFooter>
              <Button>Submit</Button>
              <DrawerClose render={<Button variant="outline" />}>
                Cancel
              </DrawerClose>
            </DrawerFooter>
          )}
        </DrawerContent>
      </Drawer>
    )
  },
  code(values) {
    const { swipeDirection, showSwipeHandle, modal } = values
    return jsxElement(
      "Drawer",
      [
        ...(swipeDirection === "down"
          ? []
          : [jsxProp("swipeDirection", swipeDirection)]),
        ...(showSwipeHandle ? ["showSwipeHandle"] : []),
        ...(modal ? [] : ["modal={false}"]),
      ],
      [
        jsxElement(
          "DrawerTrigger",
          ['render={<Button variant="outline" />}'],
          ["Open drawer"]
        ),
        jsxElement(
          "DrawerContent",
          values.closeButton ? ["showCloseButton"] : [],
          [
            jsxElement(
              "DrawerHeader",
              [],
              [
                jsxElement("DrawerTitle", [], [jsxText(values.title)]),
                jsxElement(
                  "DrawerDescription",
                  [],
                  [jsxText(values.description)]
                ),
              ]
            ),
            ...(values.footer
              ? [
                  jsxElement(
                    "DrawerFooter",
                    [],
                    [
                      jsxElement("Button", [], ["Submit"]),
                      jsxElement(
                        "DrawerClose",
                        ['render={<Button variant="outline" />}'],
                        ["Cancel"]
                      ),
                    ]
                  ),
                ]
              : []),
          ]
        ),
      ]
    )
  },
})
