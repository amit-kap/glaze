## Inbox

- **T138** `bug` **Kbd mirrors a lone bracket in right-to-left**

  A `Kbd` holding only `[` is drawn as `]` in right-to-left, so it names the wrong key (seen in the browser after T135).

  Done when: in right-to-left a `Kbd` shows `[` and `]` as written.

- **T139** `bug` **Empty NumberField shows a typed minus reversed**

  With `value={null}` in right-to-left, the text being typed follows the page direction, so -12 may show as 12- until entered (from reading the code after T137, not tried).

  Done when: a negative number typed into an empty field in right-to-left reads with the minus first.

---

## Open items

---

## Needs input

---

## Parked

---
