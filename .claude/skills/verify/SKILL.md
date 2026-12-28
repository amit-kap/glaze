---
name: verify
description: Check a finished change in the real showcase or Studio, in a hidden browser. Use before committing a change to what Glaze does or shows.
---

# Verify a change in Glaze

The browser stays hidden. Never use `--headed` or `--ui`.

1. Write a scratch test, `e2e/scratch-verify.spec.ts`, that does what the item's `Done when:` says in the showcase or Studio, with real mouse and keyboard input. Run `npx playwright test scratch-verify`.
2. If the change is visible, save screenshots in `test-results/`, in light and dark, and look at them.
3. Delete the scratch test.
4. Run `npm run test:e2e`, about two minutes. `Verify:` does not run these tests.

Try one thing near the change that could have broken. Then report pass or fail, with what you did and what you saw.

Judge only this change. It does not replace `Verify:`.
