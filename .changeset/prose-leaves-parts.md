---
'@emilirgi/ui': minor
---

`Prose` styles an article's plain HTML and leaves the package's parts alone: a chart, Breadcrumbs,
Pagination, a Card or a Button inside it keeps the look it has in an app, where before it took the
article's lists, links, margins and line height for every property it did not set itself. The text
a part holds for you takes Prose's look again: a `Callout`'s or an `Alert`'s body, a
`Disclosure`'s panel, a `TabPanel`, a `Card` and an `FAQ` answer mark it with `data-prose-text`.

Breaking: `Prose` tells a part by `data-slot` on its outer element. A component of your own inside
`Prose` still takes its look; give its outer element a `data-slot` to keep its own, and
`data-prose-text` to a box whose text `Prose` should style again. To carry the mark, these parts'
outer elements have a `data-slot` they lacked: `heading`, `text`, `label` and `visually-hidden`
(Typography), `breadcrumbs`, `pagination`, `tab-list`, `tab-panel`, `table-frame` (Table's
scrolling box), `avatar-group`, `skeleton-text`, `dialog-footer`, `save-bar-status`,
`toast-region`, `faq-frame` (FAQ with an `aside`), `footer-body`, and in charts `chart`,
`small-multiples`, `segmented-bar` and `sparkline`. A test renders every story and fails when a
part's outer element has none.
