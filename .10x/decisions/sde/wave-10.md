# SDE: wave-10

**Branch:** `wave-10` (from `main` at `eb416b3`) · **Spec:** `specs/2026-12-21-wave-10-design.md` ·
**ADR:** ADR-021

## W0 Spike (2026-12-21)
- **T0.1 `data-theme="system"`: works, built.**
  - `tokens.css`: the `dark` custom variant gains a `prefers-color-scheme: dark` branch for
    `[data-theme='system']`, and the dark token block has a twin under the same media query.
  - `base.css`: `color-scheme: dark` for it. `site.css`: the dark footer's twin.
  - `test/theme-system.test.mjs` keeps every twin equal to its `.dark` original, so the tokens
    are written twice and checked, with no build step.
  - The contrast tool already reads a `prefers-color-scheme: dark` block as dark, so a brand's
    "system" block is checked too.
  - Compiled CSS: the library uses the `dark:` variant in only 4 rules; each has its twin.
  - Sweep of all 188 stories in Chromium, computed colours of every element (11 properties),
    elements matched by identity:
    - "system" on a dark device equals `data-theme="dark"`;
    - "system" on a light device equals light;
    - no theme on a dark device stays light;
    - dark differs from light (the harness works). 0 differences.
  - `npm run check` green: 654 tests.
- **T0.2 the search dialog:** the size question is settled by measurement (strategy). Modal and
  Dialog add 0 kB to `/site`, and SearchField with Pagination, LinkCard and Badge 1.9 kB. The
  keyboard model (arrows, typing back into the field, newest answer wins) is built and tested in
  T3.3; no prototype was needed to decide.
- **T0.3 a `<details>` language menu in SiteHeader's `end`:** checked in Chromium with the
  hydration harness and Storybook's CSS. The menu has a 44px icon summary, with its words only from
  640px.
  - Alone, the language menu fits at 320 and 390 with 200% text; so does the cart link alone.
  - **Both together push the menu button past the edge at 320 and 390 with 200% text** (it ends at
    424px), the project's 390px bar.
  - The open panel, right-aligned to its summary, starts 17px off the left at 200%.
  - **Decision for T4.2:**
    - SiteHeader gains `menuEnd` (default none): content at the end of its phone menu.
    - The README's recipe puts LanguageSwitch `list` there, and the `menu` LanguageSwitch in `end`
      from 768px (`className="max-md:hidden"`).
    - On phones the open panel is placed within the screen (`fixed`, 1rem from each side).
    - ADR-021's update records it.
