# Security: wave-11

**Date:** 2026-12-23 · **Branch:** `wave-11` · **Verdict:** Pass, no findings; README says what the
server checks

## Threat model
Wave 11 renders an app's sign-in, account, billing and team pages and posts what the visitor
enters.

- **The visitor** types an email, a password, a code, a name, invite addresses and a confirm word,
  picks a role, a plan and a photo, and can change any field, hidden ones included, before it posts.
- **The data** the app passes (names, emails, devices, places, plans, invoices, step titles, links)
  can come from other people: a teammate's name, an invitee's address, a device string from a
  User-Agent, a link from a CMS.
- **The package** signs no one in, keeps no session or token, sends no email, reads no card and
  makes no network call. Its risks are what it renders from the data, where its links and forms
  go, what a browser autofills or remembers, and what the README leads an app to trust.

## Review
- **HTML and injection:** no `dangerouslySetInnerHTML`, `innerHTML`, `eval` or `Function` in the new
  parts (scanned). Every name, email, device, place, title and amount renders as React text.
  `escapePattern` builds the confirm field's `pattern` from the app's word, escaping every syntax
  character; tested against the `v` flag the browser compiles with, with brackets, a slash, a
  backslash, `$^*+?`, `|`, `&` and non-Latin letters. No `RegExp` is built from the visitor's input.
- **Links:** every new link goes through `safeHref` (forgot link, providers, checklist steps, plan
  actions, Update card, invoices). The server-render tests feed `javascript:alert(1)` to each and
  check nothing runnable reaches the HTML; form `action`s are under React's own block.
- **Passwords:**
  - Every field has its autocomplete token (`current-password`, `new-password`, `username`, `email`,
    `one-time-code`); every new-password form carries a `username` so a password manager saves the
    right login. Spell-check and autocorrect are off on passwords and codes (autocapitalise too
    on passwords), so neither is sent to a spelling service.
  - A password is never written back to the page after a failed post (tested in the server HTML:
    the field's value is empty).
  - Show password is a toggle the visitor presses; the field never starts shown.
  - The rules count characters (code points); the browser's `minlength` counts UTF-16 units, which
    are never fewer, so the browser never blocks a password the rules accept. The server checks
    with `unmetRules`.
- **Codes:** `cleanCode` keeps only digits (for `text`: drops spaces and dashes and upper-cases),
  cut to the length; the field has
  no `maxlength`, so a spaced paste before the script reaches the server whole for it to clean.
  `onComplete` never posts by itself unless the app makes it.
- **CSRF:** `formFields` (the app's token) sits inside every new form, the per-row forms of
  SessionList, MemberList and InviteList and the ConfirmPanel included; tested in each post.
- **Account enumeration:** the forms show only the app's `message`. The README tells the app to
  answer a sign-in link, a reset and a sign-up the same way whether or not the address has an
  account, and SignUpForm takes a honeypot.
- **Authorisation:** MemberList hides the controls the visitor may not use (`canEdit`, never their
  own Remove); `ConfirmDelete`'s `pattern` only stops a slip. The README says to check every role
  change, removal and deletion on the server: hidden fields (`member`, `session`, `invite`, `plan`)
  can be changed by the visitor.
- **Files:** AvatarField's `accept="image/*"` is a hint; the README says to check type and size on
  the server. The preview is a `blob:` URL made only for an `image/*` file, revoked on a new file,
  the form's reset and unmount. RecoveryCodes' download is a text Blob made in the browser from the
  app's codes, revoked after the click; nothing is sent.
- **Cards:** PaymentMethod renders text only ("Visa ending 4242"); no card or bank field exists in
  the package. The README sends card entry to the payment provider's own page or script.
- **Clipboard:** Copy all writes the codes the app passed, on the visitor's press only.
- **CSP:** the account forms write no `style` attribute (native checkboxes, tested in the server
  HTML); UsageMeters draws Meter's width, as before; AvatarField's preview needs `img-src blob:`.
  All in the README.
- **Privacy:** no storage, cookies, telemetry or network calls in the new parts. Stories and tests
  use invented names, towns, `.example` addresses and no phone numbers.
- **Dependencies:** unchanged since `main`.

## Residual risks (the app's)
- The server must check everything the README lists: password rules, the code, invite addresses,
  the confirm word, roles and ownership, the uploaded file, and give the same answer for known and
  unknown addresses.
- Rate limits on sign-in, codes and invites are the app's.
