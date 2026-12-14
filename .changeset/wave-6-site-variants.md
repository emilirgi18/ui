---
'@emilirgi/ui': minor
---

Wave 6: a site's other pages, for blogs, portfolios, events, careers and the small print. Nothing
that exists changes.

- New `PostList` (cards in a `grid`, the first large with `featured`, or dated `rows`),
  `ArticleHeader` (a post's first screen with its byline and cover) and `Prose` (the look for the
  HTML your Markdown tool writes; sanitise what others can write).
- New `OnThisPage`: a post's contents that marks the heading being read, in view beside the text
  from 1024px and folded above it on a phone.
- New `ProjectGrid`, `TagFilter` (links to each tag's page, the current one marked) and
  `CaseHeader` (a case study's first screen with its facts and results).
- New `EventList` (dates shown in the venue's time zone, the full date read to screen readers) and
  `OpenRoles` (jobs by team with a count in your language).
- New `CookieBar`: Accept and Reject of the same look, posted as a form to your URL or server
  function; while it shows, a focused control scrolls above it and `ActionBar` waits.
- The `/site` size budget goes from 52 to 55 kB; `OnThisPage` and the server-safe parts have
  their own lines.
