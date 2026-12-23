## Inbox

---

## Open items

- **T135** `bug` **KbdGroup may reverse keys in right-to-left**

  `KbdGroup` follows the page direction, so a combination such as ⌘ K may show as K ⌘ (from reading the code, not tried). `ShortcutRecorder` already keeps its keys left to right.

  Done when: in right-to-left a `KbdGroup` shows its keys in the order written.

- **T136** `bug` **Sidebar highlight is 1px off on sub-buttons**

  `SidebarMenuSub` is shifted by 1px with a transform, which the highlight layer's measurement ignores.

  Done when: the highlight on a sidebar sub-button lies exactly on it.

- **T137** `bug` **NumberField may show a value's end on focus**

  `NumberField` selects its text on focus as `ColorField` did before T130, so a number wider than its box may show its end when a script moves focus there (not tried).

  Done when: a long number focused by script shows its start.

---

## Needs input

---

## Parked

---
