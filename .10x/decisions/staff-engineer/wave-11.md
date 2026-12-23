# Staff Engineer: wave-11

**Date:** 2026-12-23 · **ADR:** ADR-022

## Patterns
- **Files:** one part per file in `src/account` (fields in `src/forms`); tests per group
  (`account-auth.test.tsx`, `account-security.test.tsx`, `account-billing.test.tsx`,
  `account-team.test.tsx`, `password-field.test.tsx`, `one-time-code.test.tsx`); stories per group
  under "Account/…"; a "wave 11 batch N" block in `server-render.test.tsx` per batch, with the `evil`
  links.
- **One form shape** (ADR-022 §3), shared through `account/form-parts.tsx`; each form's field names
  are constants exported for the README and tests.
- **Fields** extend the existing Field parts (label, description, error) and `useTypedText`, so text
  typed before the script stays. A password field never takes `defaultValue` from a form's
  `defaultValues`.
- **Server-safe first:** a part is client only when it needs state, effects or React Aria. The
  check-dist count says which.
- **Strings** in one `labels` object per part; `fill` for `{n}`, `{name}`, `{email}`, `{date}`,
  `{word}`; `Intl.PluralRules` for counts.
- **Dates and money:** dates through the existing `dateTimeText` helpers with `locale` and
  `timeZone` (UTC default); money is the app's text.
- **Status words:** a Badge with an icon or a word, never colour alone; the tones from `feedback/tone`.
- **Touch targets:** 44px under a coarse pointer for every control, as wave 10 did.

## Cross-cutting
- **Autocomplete tokens** on every field; `name` fixed; `spellCheck={false}` and `autoCapitalize`
  off on email, code and password fields.
- **Security:** `safeHref` on every link; no HTML from data; `pattern` built only through
  `escapePattern`; passwords never in server HTML after a post.
- **CSP:** no inline styles; the avatar preview's `blob:` URL is documented.
- **No new dependencies;** React Aria stays at ~1.23.
