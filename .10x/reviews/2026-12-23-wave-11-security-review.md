# Security review: @emilirgi/ui wave 11

**Date:** 2026-12-23 · **Branch:** wave-11 · **Verdict:** Pass, no findings; README says what the
server checks

| #   | Area           | Finding                                                                                                                                         | Severity | State |
| --- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ----- |
| 1   | HTML           | No raw HTML, `eval` or `Function` in the new parts; every name, email, device and amount renders as text                                        | —        | Pass  |
| 2   | `pattern`      | `escapePattern` escapes every syntax character; tested against the `v` flag; no `RegExp` from the visitor's input                              | —        | Pass  |
| 3   | Links          | Every new link goes through `safeHref`; the server tests feed `javascript:` to each                                                             | —        | Pass  |
| 4   | Passwords      | Autocomplete tokens on every field, `username` beside every new password, never written back after a failed post, no spell-check               | —        | Pass  |
| 5   | Codes          | `cleanCode` for the server; no `maxlength`, so a spaced paste arrives whole                                                                     | —        | Pass  |
| 6   | CSRF           | `formFields` inside every new form, per-row forms and confirm panels included; tested                                                           | —        | Pass  |
| 7   | Enumeration    | The forms show only the app's answer; the README says to answer the same for known and unknown addresses                                        | —        | Pass  |
| 8   | Authorisation  | Hidden controls are a convenience; the README says to check every role change, removal, deletion and hidden id on the server                    | —        | Pass  |
| 9   | Files          | `accept` is a hint (README: check type and size); `blob:` preview revoked on change, reset and unmount; codes download made in the browser       | —        | Pass  |
| 10  | Cards          | Text only; no card or bank field in the package                                                                                                 | —        | Pass  |
| 11  | CSP            | No `style` attribute in the account forms (tested); Meter's width and `img-src blob:` in the README                                             | —        | Pass  |
| 12  | Privacy        | No storage, cookies, telemetry or network calls; stories invented                                                                               | —        | Pass  |
| 13  | Dependencies   | Unchanged since `main`                                                                                                                          | —        | Pass  |

Owner actions: none new. Deleting the `NPM_TOKEN` secret is still open.
