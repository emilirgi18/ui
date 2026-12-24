# Product Manager: wave-12

**Date:** 2026-12-24 · **Spec:** `.10x/specs/2026-12-24-wave-12-design.md` (approved)

The roadmap's "Charts" row (2026-12-20) supersedes "Never: charts" in `ui-package.md`.

## Users
- **App builders** with dashboards, reports, admin pages and monitoring screens, who want charts that
  look like the rest of their app, take the rows their API gives, and need no second library.
- **Their readers:** people on a phone, people using a keyboard or a screen reader, colour-blind
  readers, people printing a report, people on a slow connection before the script has loaded, and
  people watching a live screen.

## User stories
- As an app builder, I pass the rows my API returns, name the fields, and get a chart; long rows
  split into series by a field; repeated dates are summed.
- As an app builder, I set currency, percent or units, the locale and the time zone once, and the
  axes, readout and table all agree.
- As an app builder, I mix bars, a line and a goal on one axis when no ready-made fits.
- As an app builder, I stream rows into a chart that keeps the last hour; my readers can pause it.
- As an app builder, I draw 50,000 points and the page stays responsive.
- As a reader, I compare growth of two measures of different size fairly (`index`), never on two
  y-axes.
- As a reader, I point at or tab to any value and read it; the same values are in a table.
- As a keyboard or screen-reader user, I move through a chart with the arrow keys and hear each
  value.
- As a colour-blind reader or in high-contrast mode, I can tell series apart without colour.
- As a reader on a slow connection, I see the chart and can open its table before the script runs.

## Scope (owner)
All four extra groups; pie and donut (up to 6 parts plus "Other"); our own SVG; live and very large
data; core plus layers plus ready-mades; one wave in batches; `index` in place of two y-axes.

## Success criteria
- Every chart in the spec renders on the server, works before the script, and passes the gates in
  spec §5.
- An app draws any chart in the spec with its own rows, with no data reshaping beyond naming fields.
- `/charts` stays under 60 kB brotli, or the owner agrees a new line.
- Nothing in the main entry changes for an app that imports no chart.
