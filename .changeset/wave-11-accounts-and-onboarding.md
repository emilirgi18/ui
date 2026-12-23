---
'@emilirgi/ui': minor
---

Wave 11: accounts and onboarding, in the main entry. Forms and lists for sign-in, settings, billing
and team pages that post to your URL or server function and show what your server answers; the
package never signs anyone in, keeps a session, sends an email or reads a card. Every part works
before the page's script. An app that upgrades and changes nothing looks and works the same.

- Fields: `PasswordField` (your rules, ticked as the visitor types and read as the field's
  description; Show password; a Caps Lock note) and `OneTimeCode` (one field drawn as boxes; a
  pasted "123 456" or "123-456" becomes "123456"; `onComplete` once per full code). Helpers
  `ruleMet`, `unmetRules`, `rulesMinLength` and `cleanCode` check the same on your server.
- Sign-in: `AuthLayout` (centred or split), `SignInForm` (or "Email me a sign-in link"),
  `SignUpForm`, `ForgotPasswordForm`, `ResetPasswordForm` and `VerifyCodeForm`, with the
  autocomplete tokens password managers need and a hidden `username` beside every new password;
  other ways to sign in as links or posts.
- Onboarding and security: `OnboardingChecklist`, `PasswordChangeForm`, `SessionList`,
  `RecoveryCodes` (Copy all and Download once the page runs), `AvatarField` (a native file field and
  a preview) and `ConfirmDelete` (a `<details>` panel; the typed word is the field's `pattern`, with
  `escapePattern` for your own).
- Billing and team: `PlanCard`, `PlanPicker` (radio cards; the monthly or yearly price shows in CSS),
  `UsageMeters`, `PaymentMethod` (text only), `InvoiceList`, `MemberList` (a role select with Save,
  Remove behind a panel), `InviteForm` and `InviteList`.
- `Honeypot` now comes from the main entry too (`@emilirgi/ui/site` still has it).
- Styles in `@emilirgi/ui/account.css`, which `styles.css` takes in. The account forms write no
  `style` attribute; `UsageMeters` draws its fill with `Meter`'s.
- The main entry grows from about 234 kB to 243 kB (brotli) with everything imported, with its own
  lines for the new parts. Pages that import only the parts they use pay for those.
