# ADR-022: Wave 11 accounts and onboarding in the main entry; forms that post to the app

**Status:** Accepted
**Date:** 2026-12-23
**Feature:** wave-11
**Author:** 10x-Team (Architect + Staff Engineer)

## Context
Wave 11 (spec `2026-12-23-wave-11-design.md`, approved) adds 22 account parts: sign-in and sign-up
(AuthLayout, PasswordField, OneTimeCode and five forms), an onboarding checklist, account and
security parts (password change, sessions, recovery codes, avatar, a delete confirm), billing
(plan card and picker, usage, the card on file, invoices) and team parts (members, invites).

They are app parts, so they belong in the main entry (owner), but each combines several app folders:
a sign-in form uses forms, foundations and feedback; a member list uses forms, data and overlays.
The layer rule (ADR-009, ADR-012) lets an app folder import only `foundations`, `lib` and listed
edges; only `site` may compose every app folder.

Several needs are new to the main entry:
- forms whose fields password managers and phones must fill: autocomplete tokens, a username on
  new-password forms, a code from an SMS;
- a code field that takes "123 456" from a paste;
- destructive steps that must not fire by one slip, before the script too;
- prices for two billing intervals with no script.

The app set line is 236 kB, with 233.87 used.

## Decision
1. **Every wave 11 part goes in the main entry** (owner). The two fields, PasswordField and
   OneTimeCode, go in `src/forms`, because an app uses them in its own forms too; the rest in a new
   `src/account` folder exported by `src/index.ts`. The app set line rises to the measured size after each batch; the owner is asked
   before it passes 260 kB. The sign-in forms, the account parts, the billing parts and the team
   parts each get a size line.
2. **`account` is a composing layer.** Like `site`, it may import every app folder; nothing imports
   it (`site` included, so `/site` stays free of it). The ESLint layer rule gains the folder.
3. **One form contract**, as the site's forms: `action` (a URL or a React action), `method`,
   `formFields`, `message` and `tone`, `errors` per field (the first in error takes focus),
   `defaultValues`, `labels`. Field names are fixed per part and listed in the README. Every form
   posts from server HTML before the script. A password is never filled back.
4. **OneTimeCode is one input** (owner), its boxes drawn in CSS: a monospace font, one `ch` cell per
   character, cell borders from a repeating background. The same HTML works before and after the
   script; once it runs, spaces and dashes are dropped and `onComplete` is called.
5. **PasswordField's rules are data** (owner): `minLength`, `has` (a character kind) or, from client
   code, `test`. A `minLength` rule also sets the input's `minLength`. Show/Hide and the Caps Lock
   note come once the script runs.
6. **Destructive confirms are inline `<details>` panels** (ConfirmDelete, MemberList's Remove). The
   typed word becomes the field's `pattern`, escaped for the `v` flag browsers compile it with, so
   the browser blocks the post until it matches, before the script too. The app checks again.
7. **The plan picker's interval switch is CSS:** native radios, and `:has(:checked)` shows each
   plan's price for the chosen interval.
8. **What the package doesn't draw:** other companies' logos (providers take the app's icon), card
   fields (the card on file is text), QR codes (the app's image).
9. **Honeypot moves to `src/forms`**, so SignUpForm can use it; `/site` re-exports it unchanged.

## Alternatives Considered
| Alternative | Pros | Cons | Why Not |
|---|---|---|---|
| A new `@emilirgi/ui/account` entry | The app set line stays as it is | One more entry to learn; apps import account screens beside the app frame anyway | Owner chose the main entry |
| Account parts spread over `forms`, `data` and `navigation` with new layer edges | No new folder | A dozen new edges; each part's home is a guess | One composing folder is clearer |
| A box per digit for the code (six inputs) | A common look | Paste, autofill, password managers and screen readers need special handling | Owner chose one input |
| A strength meter (zxcvbn) | Catches weak passwords well | About 400 kB | Owner chose the app's rules |
| Destructive confirms in a modal Dialog | A familiar pattern | Needs the script; a second focus trap; buttons that fire before it loads | The `<details>` confirm works before the script and keeps focus in place |
| The interval switch in React state | Simpler CSS | Wrong prices until the script runs | CSS works before and after |

## Consequences

### Positive
- Apps get account screens that work with any backend and with password managers, before the
  script runs.
- The composing layer keeps the app folders' rule intact.

### Negative
- The app set grows (measured in the spike; about 10–20 kB expected).
- Two more `<details>` patterns to keep consistent with OnThisPage, LanguageSwitch and DocsLayout.
- The CSS code boxes depend on a monospace font's `ch` width.

### Risks
- The code boxes misalign in a browser or at a text size: spiked first; the fallback is boxes
  drawn behind a spaced input with wider cells.
- `pattern` with an unescaped word throws or lets anything through: escaped and tested; the app's
  server always checks.
- A form leaks whether an account exists: the README says what to answer for each form.

## Dependencies
- ADR-009 and ADR-012 (the layer rule), ADR-020 and ADR-021 (the forms' contract, `<details>`).
- Constrains: later account recipes (two-step setup) use these parts; a charts wave is unaffected.

## Update 2026-12-23: built
Built as decided on branch `wave-11`. What the build added to the decision:
- **The code boxes** are CSS as spiked (no fallback needed): one input, cells drawn behind it from
  `ch` units and a container query for the font size, a 44px floor. Aligned within 0.1px in
  Chromium and Firefox at 100% and 200% text, 320px included.
- **Native checkboxes in the account forms.** React Aria's Checkbox writes a `style` attribute on
  its hidden input and lost a tick made before the script. The account forms use a native checkbox
  drawn the same way, so they write no `style` attribute and keep the tick.
- **MemberList saves a role with a button, not on change.** The spec had a role change post at once
  after the script. A select that posts on change posts every role a keyboard passes through on
  some systems and changes the page on input (WCAG 3.2.2), so Save shows before the script and,
  after it, once the role has changed (a choice made before the script included).
- **UsageMeters is server-safe**, not a client part: it uses no hook, and Meter is its own client
  part.
- **PlanPicker's switch** hides prices from the components layer, so no utility may set `display`
  on a price (utilities come later and would win); noted in `account.css`.
- **Dates:** `dayText` (the day alone, an instant read in the visitor's zone) for plans, invoices,
  resets and invites; sessions keep the time.
- **Size:** the app set grew from 233.9 kB to 242.6 kB, line 243 kB, under the 260 kB the owner set
  for asking again.
