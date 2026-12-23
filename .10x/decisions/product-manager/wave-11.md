# Product Manager: wave-11

**Date:** 2026-12-23 · **Spec:** `.10x/specs/2026-12-23-wave-11-design.md` (approved)

## Users
- **App builders** using the package for a SaaS app or an internal tool, who need the account
  screens to look like the rest of their app and work with their own backend.
- **Their visitors:** people signing in on a phone with a password manager, people pasting a code
  from an email or SMS, people using a keyboard or a screen reader, people on a slow connection
  before the script has loaded.

## User stories
- As a visitor, I sign in and my password manager fills both fields and offers to save a new
  password, on every form.
- As a visitor, I paste "123 456" from a message and the code field takes it; my phone offers the
  code from the SMS.
- As a visitor choosing a password, I see each of the app's rules tick as I type, and I'm told when
  Caps Lock is on.
- As a visitor on a slow connection, I can sign in, verify a code, change a setting or delete
  something before the page's script runs.
- As a new user, I see what's left to set up and how far I've got.
- As an account owner, I see where I'm signed in and sign out of other devices; I keep my recovery
  codes; I can't delete my account by one slip of the finger.
- As a billing admin, I see my plan, its status, my usage and my invoices, and change plan monthly
  or yearly.
- As a team admin, I invite people by email with a role, change roles, resend or revoke invites, and
  remove a member only after confirming.
- As an app builder, every form posts fixed names to my URL or server function, with my CSRF field,
  and shows my answer.

## Scope
The spec's 22 parts in four groups (owner: all four). Not in scope: anything that signs in, sends,
stores, checks codes, takes payments or draws QR codes.

## Success criteria
- Each form posts its listed fields from server HTML (no script), in Chromium and Firefox.
- Password managers: every field has its autocomplete token; new-password forms carry a username.
- OneTimeCode takes pasted codes with spaces or dashes, and its boxes line up at 100% and 200% text
  in Chromium and Firefox.
- No existing story moves; every existing test passes unchanged.
- axe clean in light and dark; 44px touch targets; a focus ring on every control.
- The app set stays under 260 kB, or the owner decides.
