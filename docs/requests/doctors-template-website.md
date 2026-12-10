# Requests from doctors-template-website

Full detail of Glaze backlog items that came from doctors-template-website (`~/Personal/Projects/Develop/doctors-template-website`). The backlog line holds the summary; this file holds what, where, why, and the suggested fix. Search it by ID; don't read it whole.

## T13 Logical utilities so components work in RTL

- **What:** the site is Hebrew (`dir="rtl"`) and renders Glaze components at build time, with no JavaScript. Physical left/right classes and direction-blind transforms show wrong in RTL.
- **Where:** audit of button, badge, card, separator, field, label, input, textarea, native-select and checkbox found them already logical. The direction-blind ones were the Switch thumb, and the Breadcrumb, Pagination, Carousel, DataTable, DropdownMenu and ContextMenu arrows and buttons.
- **Suggested fix:** `ps-`/`pe-`/`inset-s`/`inset-e` for sides, and `rtl:` for transforms and arrow icons. `e2e/rtl.spec.ts` measures each page under `dir="ltr"` and `dir="rtl"`.
