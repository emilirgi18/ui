import axe from 'axe-core'
import { expect } from 'vitest'

/**
 * Runs axe-core on a rendered container and fails with a readable list of violations.
 * `color-contrast` is off: jsdom has no layout or computed colours. Contrast is checked on the tokens
 * (bin/contrast-core.mjs) and in a real browser over every Storybook story (scripts/a11y-stories.mjs).
 */
export async function expectNoAxeViolations(container: Element = document.body) {
  const result = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  })
  const lines = result.violations.flatMap((v) =>
    v.nodes.map((n) => `${v.id}: ${v.help}\n    ${n.target.join(' ')}\n    ${n.failureSummary ?? ''}`),
  )
  expect(lines, lines.join('\n')).toEqual([])
}
