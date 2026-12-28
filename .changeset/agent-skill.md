---
'@emilirgi/ui': patch
---

The package carries a skill for coding agents in `skill/`. `SKILL.md` says what the types can't:
which part fits a need, what renders on the server and what needs a Client Component, where the
words and dates go, the landmarks, headings and header room the parts already bring, what to check
again on the server, the role colours, and how to check a page before calling it done. `parts.md`
lists every part and function each entry exports, with the first sentence of its doc comment and
"(browser)" on what runs in the browser. `npm run skill` writes it from the published types, and
`npm run check` fails when it is out of date. The README's "With a coding agent" shows how to link
it into a project's `.claude/skills` or point an `AGENTS.md` at it. `buttonVariants`,
`iconButtonVariants` and `badgeVariants` have doc comments.
