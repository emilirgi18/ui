# SDE: wave-11

**Branch:** `wave-11` (from `main` at `fa73f06`) · **Spec:** approved 2026-12-23 · **ADR:** ADR-022

## W0 Spike (2026-12-23)
A scratch page (`w11/spike/`) driven in Chromium 149 (Playwright) and Firefox (BiDi), at 320px, with
text at 100% and 200%.
- **T0.1 OneTimeCode's boxes:** one input over six drawn boxes (spans behind it, `aria-hidden`).
  Every length is in the field's own `ch`: box 2ch, gap 0.75ch, `letter-spacing` = step − 1ch,
  `padding-left` = (box − 1ch) / 2. Each character's centre sits within 0.1px of its box's centre in
  both browsers at both text sizes; the input never scrolls.
  - **Found:** at 200% text the six boxes were 454px wide, past a 320px phone. Fixed in the spike:
    the field's font size is `min(1.5rem, 100cqi / (n × 2.75 − 0.75) / 0.62)` inside an
    `inline-size` container (a monospace `ch` is at most 0.62em in the font stack). At 320px with
    200% text the field is 279px wide and still aligned.
  - **For W1:** a browser's autofill paints the input's background over the boxes; keep it
    transparent (a long `background-color` transition, the usual way).
- **T0.2 `pattern`:** `escapePattern` escapes `\ ^ $ . * + ? ( ) [ ] { } |` and `/`. Thirteen words
  (`a.b`, `(x)`, `[y]`, `a|b`, `a-b`, `a/b`, `Õunapuu`, `a\b`, `{1}`, `$^*+?`, `Mari & Jaan`,
  `ü-ß ÿ`, `Savi Studio`) each match only themselves (not with a character more, not with the first
  changed), with no pattern error in either browser.
- **T0.3 The interval switch:** `:has(input[name=interval][value=yearly]:checked)` swaps the shown
  price with no script in both browsers.
- **T0.4 Size:** every React Aria part the wave uses (TextField, Button, Checkbox, Meter) is already
  in the app set, so it grows by the wave's own code only. Measured after each batch.

## W1 Fields and frame (2026-12-23)
- **T1.1:** `Moment`, `readMoment`, `longDate` and `dateTimeText` moved to `lib/iso-dates.ts`;
  `site/dates.ts` imports and re-exports them, so no site file changed. ESLint's layer rule gains
  `account` (imports `foundations` and every app folder; nothing imports it) and `site` now has its
  own rule (it may not import `account` or `react-hook-form`). Probed: `forms` and `site` importing
  `account` fail; `account` importing `forms` and `feedback` passes. `src/styles/account.css`,
  imported by `styles.css`, exported as `./account.css` (and skipped by attw like the other CSS).
- **T1.2 PasswordField** (`forms`), with `password-rules.ts` (pure: `ruleMet`, `unmetRules`,
  `rulesMinLength`, exported for the app's server check). `has` kinds by Unicode class (`\p{Nd}`,
  `\p{Ll}`, `\p{Lu}`, a symbol is anything but a letter, a digit or a space); `minLength` counts
  code points; a `test` that throws is not met. The rules list is the field's description (one
  `Text slot="description"` holding the app's description and the list), each line with a check
  or an open circle and "met" or "not met" for screen readers. Show is an icon ToggleButton
  ("Show password", `aria-pressed`, the same name both ways so the visible state never contradicts
  it), `preventFocusOnPress` so a pointer leaves focus and the caret in the input, the caret
  restored after the type switch. Caps Lock from `getModifierState` on key down and up, cleared on
  blur, in a `role="status"` paragraph that is `sr-only` while empty (no flex gap). Never
  spell-checked, auto-capitalised or auto-corrected.
- **T1.3 OneTimeCode** (`forms`): `cleanCode` (numeric keeps digits; text drops spaces and dashes
  and upper-cases; cut to `length`); `onComplete` once per full code, again after a box is emptied
  and filled. A code filled before the script is cleaned when it arrives (`useTypedBeforeScript`
  with the cleaning `take`). Boxes from the spike, with a box of 2.5ch, a gap of 0.75ch, height
  `max(2em, 44px)`; lengths 3–12 (`data-length`).
- **T1.4 Honeypot** moved to `forms` (git mv); Booking, ContactForm and SignupForm import it from
  there; `/site` re-exports it; the main entry exports it too.
- **T1.5 AuthLayout** (`account`, server-safe): `centre` (a card on `surface-2` from 640px; on a
  phone the form on `surface` at full width) and `split` (the aside from 1024px); `as` `main`
  (default) or `div`; the brand link through `safeHref`.
- **Icons:** Eye, EyeOff, Circle, Copy, Download, Card.
- **T1.6:** `password-and-code.test.tsx` (13 tests: rules, description read as typed, Show keeps
  focus and the caret, Caps Lock, server HTML, before-script text for both fields, paste of
  "123 456", `onComplete` once, text codes, axe); the "wave 11 batch 1" server-render block (no
  inline style, no `javascript:` link, `minLength` and the tokens in the HTML, no button before the
  script). Stories: "Forms/PasswordField, OneTimeCode" (5), "Account/AuthLayout" (2).
- **Browsers** (Storybook, Chromium and Firefox, 320 at 100% and 200%, 390, 1440): every code box
  within 0.1px of its character in both; nothing past the edge; no console errors.
- **Found and fixed:** an 8-box code at 320px with 200% text was 33px tall: the boxes now have a
  44px floor. The AuthLayout story's footer link in the action colour failed contrast on the grey
  ground: the story uses TextLink (ink); the README will say so.
- **Checks:** `npm run check` exit 0: 766 tests; check-dist 96 client and 119 server-safe modules;
  a11y 217 stories × 2 themes, 0 violations. Sizes: app set 235.95 kB (line raised 236 → 237, the
  owner's rule); PasswordField + OneTimeCode 23.9 (line 25); AuthLayout 9.1 (line 10).

## W2 Sign-in forms (2026-12-23)
- **T2.1 `account/form-parts.tsx`:** `AccountFormProps` (the shared contract), `useFieldErrors`
  (an error stands until its field is edited; a new answer shows them again), `AccountFormShell`
  (the `<form>`, `formFields` first, the first `input`/`select` with `aria-invalid` takes focus after
  errors arrive, `ActionSettled`), `FormMessage` (status, or alert for `danger`), `SubmitButton`
  (full width; pending from `useFormStatus`, only on the pressed button when it has `name`/`value`),
  `FormCheckbox`, `Providers`. `ActionSettled` moved from `site` to `lib/action-settled.tsx` so both
  layers share it (four site imports changed, nothing else).
- **Deviation: `FormCheckbox`, a native box drawn like Checkbox.** React Aria's Checkbox writes
  inline styles on its hidden input (the README lists them as a CSP exception) and sets a tick made
  before the script back on hydration. Sign-in pages are where strict CSPs are most common, so the
  account forms use a native checkbox (`peer-checked` look, as CookieSettings' switches): no inline
  style, `required` checked by the browser, a tick before the script kept. Found by the
  server-render block (inline-style check) and the hydration test.
- **T2.2 SignInForm:** `email` (`type="email"`, `autoComplete="username"`), `password`
  (`current-password`), `remember=yes` (opt-in), "Forgot password?" (`forgotHref`, a plain link
  through `safeHref`, 44px on touch), `password={false}` for a sign-in link ("Email me a sign-in
  link"). Providers above in their own `<form>` (posting `provider` and `formFields` to
  `providerAction` or `action`), so the main form's required fields don't block them; one with
  `href` is a ButtonLink through `safeHref`; an "or" rule under them.
- **T2.3 SignUpForm:** `name` (opt-in, `autoComplete="name"`), `email` (`autoComplete="email"`, so
  a browser's saved address fills it), `password` (`new-password`, `rules`), `terms=yes` (required,
  its error under it and in its description), `honeypot`.
- **T2.4 ForgotPasswordForm** (`email`); **ResetPasswordForm** (`password`, `new-password`, rules;
  `email` adds a hidden, read-only `username` input; the token goes in `formFields`).
- **T2.5 VerifyCodeForm:** OneTimeCode (`code`, `sentTo` as its description), Verify
  (`intent=verify`, the first submit button so Enter verifies), "Send a new code"
  (`intent=resend`, `formNoValidate`, ghost).
- **T2.6:** `account-auth.test.tsx` (14 tests: every form's posted fields with a React action and
  hidden fields, tokens, errors and focus, the message's role, providers in their own form and
  inert links, server HTML with no password value, before-script text and tick, axe on each form);
  the "wave 11 batch 2" server-render block (no inline style, two forms each with the token,
  `remember` ticked from `defaultValues`, `required` terms, the hidden `username`,
  `formNoValidate`). jsdom ignores `formnovalidate`, so the empty resend is left to the browsers
  (W5's no-script check). Stories: "Account/Sign-in forms" (8, each in AuthLayout).
- **Browsers** (Chromium and Firefox, 320 at 100% and 200%, 390, 1440): nothing past the edge, no
  console errors; the code boxes aligned.
- **Checks:** `npm run check` all steps pass but the app set line: 782 tests; check-dist 102 client
  and 119 server-safe modules. App set 237.3 kB (line raised 237 → 238, the owner's rule);
  sign-in forms with AuthLayout 28.88 (line 30). a11y 225 stories × 2 themes, 0 violations.

## W3 Onboarding and security (2026-12-23)
- **T3.1 OnboardingChecklist** (server-safe): "{n} of {total} done" names a native `<progress>`
  (styled through its pseudo-elements: no inline style, no script, unlike ProgressBar's inline
  width); each step a done mark or an open circle with "Done:" or "To do:" for screen readers; an
  open step's link (`buttonProps`, `safeHref`) is described by its title, so five "Start" links stay
  apart; `complete` once all are done; `dismissAction` posts `intent=dismiss`. Ids from an `id`
  prop, as CookieSettings does (no hooks in a server-safe part).
- **T3.2 PasswordChangeForm:** `currentPassword`, `newPassword` (rules), the hidden `username`
  (`UsernameField`, shared with ResetPasswordForm).
- **T3.3 SessionList** (server-safe): each other session a small form (`intent=revoke`,
  `session`); its button reads "Sign out" and is named "Sign out on {device}"; "This device" a
  success Badge; "Last active {date}" through `dateTimeText` in the app's `locale` and `timeZone`
  (a value that isn't a date shows as written); "Sign out of all other devices" only when there are
  others.
- **T3.4 RecoveryCodes:** a monospace two-column list named "Recovery codes"; Copy all
  (`copyText`, "Copied" or the failure in a status line) and Download (a `Blob` and an `<a
  download>`, revoked after) once hydrated; `fileHeading` as the file's first line.
- **T3.5 AvatarField:** a visible native file input (its own button and file name, so the chosen
  file shows before the script too) labelled "Change photo", `accept="image/*"`, the hint as its
  description; a `blob:` preview once hydrated, revoked on a new file, the form's reset or
  unmount; "Remove photo" a submit button (`intent=remove-avatar`, `formNoValidate`).
- **T3.6 `pattern.ts`, `confirm.tsx`, ConfirmDelete** (server-safe): `escapePattern` (syntax
  characters and `/`), `ConfirmPanel` (a `<details>` whose summary looks like a danger-outline
  button, a panel with what will be lost, the `confirm` field with `pattern`, `required`, no
  autocomplete or spell-check, and the danger submit), ConfirmDelete posting `intent=delete`, open
  when the app sends a message. `FormMessage` moved to `account/message.tsx` (server-safe) so the
  server-safe parts share it.
- **Found and fixed:** the hidden "To do: " ran into the title ("To do:Add your stock") because its
  space sat inside the visually hidden span: the space now sits outside it.
- **T3.7:** `account-security.test.tsx` (13 tests: counts, bar, links, dismiss; password change;
  sessions in the visitor's zone and both sign-outs; copy and download; the avatar preview, reset
  and remove; `escapePattern` against the `v` flag; the confirm panel, the pattern blocking a wrong
  word, the post; axe on each); the "wave 11 batch 3" server-render block (no inline style, the
  `<progress>`, two session forms, no buttons for the codes, a closed `<details>` with the escaped
  pattern). Stories: "Account/Onboarding and security" (4: two checklists, a security page in
  SettingsSections, the open confirm).
- **Browsers** (Chromium and Firefox, 320 at 100% and 200%, 390, 1440): nothing past the edge, no
  console errors.
- **Checks:** `npm run check` all steps pass but the app set line: 797 tests; check-dist 105 client
  and 125 server-safe modules. App set 239.88 kB (line raised 238 → 240, the owner's rule); the
  three server-safe parts 12.03 (line 13); account and security parts 29.48 (line 31). a11y 229
  stories × 2 themes, 0 violations.

## W4 Billing and team (2026-12-23)
- **T4.1 `role-select.tsx`** (server-safe): a native `<select>` drawn like Select (chevron, 44px
  on touch), shared by MemberList and InviteForm, so a role posts with its form before the script.
- **T4.2 PlanCard** (server-safe): the name as a heading (level 2 by default), the app's price
  text, a status badge with a dot and a word (Active, Trial ends {date}, Past due, Cancels {date};
  it wraps when narrow), the features with a check each, the app's links (`safeHref`; the first
  outlined, the rest ghost).
- **T4.3 PaymentMethod** (server-safe): "{brand} ending {last4}", "Expires {date}" as the app
  writes it, an Expired badge, the app's Update link. Text only: no card field, ever.
- **T4.4 InvoiceList** (server-safe): a table with a hidden caption; date, number (under the date
  on a phone), amount, status badge with a word, and a View link named "View invoice {number}";
  "No invoices yet." when empty. It scrolls inside its box when the screen is too narrow (a data
  table may: WCAG 1.4.10).
- **T4.5 PlanPicker** (server-safe): native radio cards (`plan`, required, each named by its plan
  and described by its price, words and features), "Current plan" and the app's badge; with two to
  four `intervals`, a segmented switch (`interval`) whose choice shows each plan's price through
  `:has` in `account.css`; one interval is posted hidden. Clicking Yearly checked in Chromium and
  Firefox.
- **T4.6 UsageMeters** (server-safe, not client as planned: it uses no hook, and check-dist says
  so): a Meter each, "{used} of {limit} {unit}" in the visitor's number format, "Resets {date}".
- **T4.7 MemberList:** avatar, name, email, "You" on the visitor's row (never removable here); the
  role a RoleSelect with Save, and Remove a ConfirmPanel (`intent=remove`, no word to type).
  **Deviation from the spec:** the spec had a role change post at once once the page runs. A select
  that posts on change posts each role a keyboard passes through on some systems and changes the
  page on input (WCAG 3.2.2), so Save shows before the script and, after it, once the role has
  changed; the form's reset (React's, after the post) takes it away again. `canEdit` (list or
  member) shows the roles as words only.
- **T4.8 InviteForm:** `emails` (`type="email" multiple`, one field, "Separate addresses with
  commas."; the browser drops the spaces round the commas, so the app splits on commas) and `role`
  (RoleSelect with its own error line); errors focus the first field. **InviteList**
  (server-safe): the address, the role, "Sent {date}" or Expired, and a small form per invite with
  Resend and Revoke (`intent`, `invite`), each named with the address.
- **`dayText`** in `lib/iso-dates.ts`: the day alone, an instant read in the visitor's zone, for
  the trial's end, invoices, resets and invites (sessions keep the time).
- **Found and fixed:**
  - The invoice table's hidden "View" header escaped its scroll box (an absolute element whose
    containing block was outside it) and widened the page at 320 and 200%: the box is now
    `relative`.
  - Prices: the `block` utility beat the switch's `display: none` (utilities come in a later layer
    than components), so every price showed: the prices now stack from their parent and carry no
    display utility (noted in `account.css`).
  - The plan status badge did not wrap and a 160px role select overflowed at 320 and 200%; Remove
    took a whole line on phones (now only when open).
- **T4.9:** `account-team.test.tsx` (13 tests), `lib/iso-dates.test.ts` (2), the "wave 11 batch 4"
  server-render block (2: no runnable `javascript:` URL, no inline style but Meter's width, the
  picker's checked inputs, Save in the server HTML, the multiple email field, the invite forms).
  Stories: "Account/Billing and team" (5: billing page, plan statuses, choose a plan, team page,
  read-only team).
- **Browsers** (Chromium and Firefox, 320 at 100% and 200%, 390, 1440): nothing past the edge
  after the fixes, no console errors.
- **Checks:** `npm run check` passes after the line: 814 tests; check-dist 107 client and 132
  server-safe modules. App set 242.62 kB (line raised 240 → 243, the owner's rule; under 260);
  the five server-safe parts 12.66 (line 14); billing and team parts 30.58 (line 32). a11y 234
  stories × 2 themes, 0 violations.

## W5 Release prep (2026-12-23)
- **README:** "Accounts and onboarding" (a sign-in page in `AuthLayout`; what every form takes; a
  table of each part's posted fields and autocomplete tokens; what to check again on the server:
  passwords with `unmetRules`, codes with `cleanCode`, invite addresses, who may do what, answers
  that never tell who has an account, the avatar's `multipart/form-data`; what works before and
  after the script; prices and cards as text; `account.css`). The table gains an Account row and
  the new fields and helpers; the CSP section names `UsageMeters` (Meter's width), `AvatarField`'s
  `blob:` preview and the account forms' native checkboxes.
- **ADR-022** "Update 2026-12-23: built"; a minor changeset (`wave-11-accounts-and-onboarding.md`).
- **Before the script** (`w11/h`: the dist's parts rendered on a small server):
  - Chromium with JavaScript off: every form posts its listed fields; the browser holds back a short
    password, unticked terms, an empty code and a wrong confirm word; Resend posts with the code
    empty; the plan picker shows the right prices for Monthly and Yearly and posts both; Members
    sends one Save in the server HTML; RecoveryCodes sends no buttons.
  - Firefox with no script on the page: the same posts (sign-in, sign-up, code, password change,
    sessions, confirm both ways, avatar remove, picker, member remove, invite, invite resend).
- **The hydration harness** (the script held back 2.5s): typed, ticked and chosen before the script
  stays in sign-in (then posts), sign-up (the rules tick for it), the code (six boxes filled), the
  password change, the open confirm (then posts), the plan picker (prices follow), the invite (then
  posts); RecoveryCodes gains its two buttons.
  - **Found and fixed:** MemberList dropped Save once the script ran after a role was chosen
    before it, so the change could not be saved. Each member's role is now its own form that reads
    its select as it mounts (`useTypedBeforeScript`, which now takes a select); a test hydrates
    server HTML with a changed select and fails without the fix.
- **Touch and focus** (24 wave 11 stories): every control outside running text is 44px or more on
  a touch screen (pointer coarse); every Tab stop shows a ring (the code field's ring is its boxes
  in the focus colour, 2px).
- **Geometry against `main`** (the verified wave 10 baselines, every story at 390, 820 and 1440):
  630 existing views, 6 differ at 100% text and the same 6 at 200%, all one span: "Open now" or
  "Closed" in the contact and places stories (the clock-driven status, known noise). Nothing
  scrolls sideways in 702 views at either size. Existing test files only gained lines.
- **Sweeps** of the 24 wave 11 stories: Chromium at 320, 390, 1440 and 390 and 1440 with 200% text
  (120 views) and Firefox at 320, 390 and 1440 (72 views): no sideways scroll or spill, no console
  errors but Storybook's favicon 404. Dark theme looked at in four stories.
- **Checks:** `npm run check:full` exit 0: 815 tests; check-dist 107 client and 132 server-safe
  modules; app set 242.79 kB (line 243); a11y 234 stories × 2 themes, 0 violations.
- **Process slip:** one probe ran `npx tsx`, which fetched tsx 4.23.16 into npm's npx cache
  (`~/.npm/_npx/fd45a72a545557e9`, a folder from July 2026, 12 MB now); nothing in the project
  changed, and the folder was left as it is. Later probes used only what is installed.
