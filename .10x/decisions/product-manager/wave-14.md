# Product manager: wave-14

**Date:** 2026-12-25 · **Spec:** `specs/2026-12-25-wave-14-design.md`

## Who it is for
- The owner: dark mode in their own site's colour.
- Anyone on a phone: every control big enough to hit.
- Anyone building server pages: the props a recipe needed, without a client file or a `<noscript>`.

## Done means
- Dark mode is `#202023` and `#2a2a2e` in one neutral family. Contrast passes in light and dark.
- The touch probe finds nothing under 44px outside running text, in any story.
- Each recipe workaround is replaced by a prop, and the gaps list holds only "no icon set".
- No-script: the job application posts one `cv` entry from FileUpload's own input; a Slider posts
  its value; Pagination links render from a server page.
- Nothing existing changes meaning; NotFound keeps `404`.
