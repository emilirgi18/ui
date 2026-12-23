# Engineering Manager: wave-11

**Date:** 2026-12-23 · **Spec:** `.10x/specs/2026-12-23-wave-11-design.md` · **ADR:** ADR-022

The owner asked for the whole wave in one go ("W11 do it the whole W", then "Spec is a go"): the
batches run one after another without a stop, each recorded and committed. The owner is asked only
if the app set would pass 260 kB, and for merging and pushing.

## Plan: W0–W5, 29 tasks (half a day or less each)
| Batch | Task | Depends on |
|---|---|---|
| W0 Spike | T0.1 OneTimeCode's CSS boxes: monospace `ch` cells with a repeating background, at 100% and 200% text, 320px, Chromium and Firefox; caret and selection inside the boxes | — |
| | T0.2 `escapePattern` for the `v` flag: `.`, `(`, `[`, `\|`, `-`, `/`, non-Latin letters; the browser blocks the post until the word matches (Chromium, Firefox) | — |
| | T0.3 The interval switch: `:has(:checked)` on native radios shows the right prices; no script | — |
| | T0.4 The app set with a sign-in form and the account layer (esbuild and size-limit) | — |
| W1 Fields and frame | T1.1 `lib/iso-dates.ts` (moved from `site/dates.ts`, re-exported there); the `account` layer in ESLint; `account.css` | — |
| | T1.2 `password-rules.ts`; PasswordField (rules, Show/Hide, Caps Lock) | T1.1 |
| | T1.3 OneTimeCode (boxes, cleaning, `onComplete`) | T0.1 |
| | T1.4 Honeypot to `forms`, re-exported by `/site` | — |
| | T1.5 AuthLayout (`centre`, `split`) | — |
| | T1.6 Tests, stories, the server-render block; sizes measured | T1.2–T1.5 |
| W2 Sign-in forms | T2.1 `account/form-parts.tsx` (shell, message, submit, focus on error) | — |
| | T2.2 SignInForm (`remember`, `forgotHref`, `password={false}`) and providers | T2.1 |
| | T2.3 SignUpForm (rules, terms, honeypot) | T2.1 |
| | T2.4 ForgotPasswordForm, ResetPasswordForm (hidden username) | T2.1 |
| | T2.5 VerifyCodeForm (`sentTo`, Resend) | T2.1, T1.3 |
| | T2.6 Tests (before the script, failed posts, autocomplete), stories in AuthLayout; sizes | T2.2–T2.5 |
| W3 Onboarding and security | T3.1 OnboardingChecklist (count, bar, steps, complete, dismiss) | — |
| | T3.2 PasswordChangeForm | T2.1 |
| | T3.3 SessionList | T1.1 |
| | T3.4 RecoveryCodes (copy, download) | — |
| | T3.5 AvatarField (file input, preview, remove) | — |
| | T3.6 `pattern.ts`, `confirm.tsx`; ConfirmDelete | T0.2 |
| | T3.7 Tests, stories, server render; sizes | T3.1–T3.6 |
| W4 Billing and team | T4.1 PlanCard, PaymentMethod, InvoiceList | T1.1 |
| | T4.2 PlanPicker (radio cards, the CSS interval switch) | T0.3 |
| | T4.3 UsageMeters | — |
| | T4.4 MemberList (role select posting on change, Save before the script, Remove confirm) | T3.6 |
| | T4.5 InviteForm, InviteList | T2.1 |
| | T4.6 Tests, stories, server render; sizes | T4.1–T4.5 |
| W5 Release prep | T5.1 README (accounts section, every form's field names and server checks), ADR-022 update, changeset, size lines; `npm run check:full`; geometry against `main`; sweeps in Chromium and Firefox at 320 with 200% text | W1–W4 |

## Risks to the plan
- T0.1 may show the CSS boxes drift in Firefox or at 200% text. Fallback: boxes drawn behind a
  wider-spaced input (still one input).
- The app set may pass 260 kB in W4 (MemberList with its select and confirm). The owner is asked
  then; the parts are already measured separately.
