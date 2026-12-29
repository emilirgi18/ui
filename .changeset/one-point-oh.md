---
'@emilirgi/ui': major
---

1.0.0 is the same code as 0.6.2. From here the version follows semver strictly: a change that breaks
your code comes only in a new major version, with what to change written in its notes.

What was checked for 1.0, on 0.6.2's code:

- Every story (301), in light and dark, in Chromium on every change and in WebKit 27.2 (Safari's
  engine): axe with colour contrast, no sideways scroll at 320px, and text at 200%. No violations.
- `Dialog`, `Select`, `DataTable` and the date fields, by keyboard in WebKit and by touch in
  WebKit's iPhone emulation: focus kept in and given back, picking, sorting, selecting, typing and
  choosing dates.
- The published package in a fresh Next.js app, set up from the README alone (with 0.6.1).

What was not: Safari's own app, iOS Safari and any real phone or tablet, and screen readers
listened to by ear (VoiceOver, TalkBack, NVDA, Orca). Keyboard, focus and screen-reader behaviour
come from React Aria, which its own team tests with screen readers. Firefox was last swept with
0.4.0.
