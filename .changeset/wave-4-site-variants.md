---
'@emilirgi/ui': minor
---

Wave 4: more looks for marketing pages. Every default keeps today's look.

- Heroes: new `SplitHero` (words beside a photo, a screen or a video) and `CentredHero` (centred
  words, alone or above a product screen); `PhotoHero calm="centre"`.
- New `SignupForm` (an email field and a button, posting to a URL or a server function) and
  `VideoFrame` (a poster that plays on a press, or a short silent loop with a pause button).
- Header: `SiteHeader over` is see-through over a `PhotoHero` from 1024px and turns solid as the
  hero scrolls away (CSS only); new `AnnouncementBar` above the header; menu panels take `cards`.
- Feature sections: `FeatureGrid layout="list"`, `SectionHead align="centre"`, `Steps variant="line"`;
  new `FeatureRows` and `FigureBand`.
- Quotes: `Quote variant="pull"` and `logo`; new `QuoteRow` for two or three quotes.
- Closing: `ground="brand"`, `photo` and `aside`; `SiteFooter variant="minimal"` with `links`; new
  `ActionBand`.
- A `ground-brand` class puts any box on the brand colour, and `tokens.css` adds `--color-over-ink`
  and `--color-over-fade` for the see-through header.
