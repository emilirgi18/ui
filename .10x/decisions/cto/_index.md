# CTO decisions

Principles for everything in this repo:
- Buy behaviour, build the look. Accessibility, focus and keyboard handling come from React Aria;
  our code is tokens, styling and composition.
- One package, versioned and published, not code copied between projects.
- Public and MIT. Nothing goes in that we may not redistribute.

| Feature | File | State |
|---|---|---|
| ui-package | [ui-package.md](ui-package.md) | Decided 2026-12-11 |
| wave-1 | [wave-1.md](wave-1.md) | Decided 2026-12-12 |
| wave-2 | [wave-2.md](wave-2.md) | Decided 2026-12-12 |
| wave-3 | [wave-3.md](wave-3.md) | Decided 2026-12-13 |
| wave-4 | [wave-4.md](wave-4.md) | Decided 2026-12-14 |
| wave-5 | [wave-5.md](wave-5.md) | Decided 2026-12-14 |
| wave-6 | [wave-6.md](wave-6.md) | Strategy written 2026-12-14 |
| wave-7 | [wave-7.md](wave-7.md) | Strategy written 2026-12-20 |
| wave-8 | [wave-8.md](wave-8.md) | React Aria's parts in the house look, all in the main entry (owner); React Hook Form adapter entry |
| wave-9 | [wave-9.md](wave-9.md) | Shop and place parts in `/site` (owner); no money maths, no cart state; no new dependency |
| wave-10 | [wave-10.md](wave-10.md) | Docs, help and updates in `/site` (owner); search dialog on the dialog `/site` has (CommandPalette would add 20 kB); no fetch, no storage, no new dependency |
| wave-11 | [wave-11.md](wave-11.md) | Accounts and onboarding in the main entry (owner); own parts on React Aria, forms posting to the app; no auth, payment, strength or QR library |
| wave-12 | [wave-12.md](wave-12.md) | Charts in their own entry `/charts` (owner: own SVG, no new dependency); core and layers; live and canvas; ask past 60 kB |
| wave-13 | [wave-13.md](wave-13.md) | Recipes: 17 pages in the repo, typed and tested, nothing in the package; gaps written down, not patched |
| wave-14 | [wave-14.md](wave-14.md) | Dark ground, touch sizes and the recipes' gaps in one wave; minor; size line watched |
| wave-15 | [wave-15.md](wave-15.md) | Docs site as its own app on npm 0.5.0: the install test, real use and the first production project; 1.0 after it |
