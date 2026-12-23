# CTO: wave-11

**Date:** 2026-12-23 · **Spec:** `.10x/specs/2026-12-23-wave-11-design.md` (approved 2026-12-23,
"Spec is a go")

## Problem
Every app built on the package needs the screens around an account: sign in, sign up, a reset, a
code, the first steps, security, billing and the team. Today each app hand-builds them from
TextField and Button. These screens are where password managers fail to fill or save, codes can't
be pasted, errors leak whether an account exists, destructive buttons fire with one click, and a
form does nothing until the page's script has loaded.

## Build or buy
| Option | Verdict |
|---|---|
| A hosted sign-in UI (Clerk, Auth0 Lock, Firebase UI) | No. Their script, their look, their backend; the package is UI only. An app can still use any of them behind our forms. |
| An auth library's UI kit (Auth.js pages, Supabase Auth UI) | No. Tied to one backend; our forms post fixed names any backend reads. |
| A password strength library (zxcvbn, about 400 kB) | No (owner): the app's rules, ticked live. |
| A QR code library | No. The app's backend makes the TOTP secret and its QR image; a recipe shows it. |
| Payment fields (Stripe Elements and the like) | No. They belong to the payment provider's own script; the package shows the card on file as text. |
| **Our own parts on React Aria (installed) and the main entry's fields, forms posting to the app** | **Yes.** Any backend fits; every part takes the app's data and posts to the app's action. |

## Tech direction
- The main entry (owner), in a new `src/account` composing folder. The app set line rises by what
  the wave adds; the owner is asked before it passes 260 kB.
- Mostly composition of parts the main entry already has (TextField, Checkbox, Button, Select's
  look, Meter, Avatar, Badge, ProgressBar), so the app set should grow by about 10–20 kB. The spike
  measures it.
- No fetch, no storage, no cookies, no new dependency.
