# Handoff

**From:** SDE (wave 5 built) · **To:** QA and Security

- **Wave 5:** built on branch `wave-5` in four commits (W1, W2, W3, W4) after the four planning
  commits on `main`. What was built, the deviations and the checks: `decisions/sde/wave-5.md`.
- **To test:** the price switch (keyboard, hydration, two blocks), the gallery (links without
  script, the dialog, focus back to the last photo, modifier presses), ContactForm's answer
  (errors, refill, focus, success clearing), NotFound, the logo wall and bios.
- **To review:** every new URL prop (server-render test), ContactForm's data path (it sends and
  stores nothing), the external directions link, no new inline style or dependency.
- **Owner's decision on record:** the `/site` limit is 52 kB (the gallery's React Aria dialog).
- **Not to do:** publish. The 0.4.0 Version PR (#7) stays open until wave 6.
