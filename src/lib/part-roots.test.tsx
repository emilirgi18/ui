/// <reference types="vite/client" />
// Every part says it is one: its outer element carries data-slot. Prose (site.css) styles the plain
// elements of an article and leaves alone anything inside an element with data-slot, so a part
// without one would take the article's lists, links and margins. Each story is rendered, React's
// tree walked, and each part's outer elements read.
import { composeStories } from '@storybook/react-vite'
import { cleanup, render } from '@testing-library/react'
import type { ComponentType } from 'react'
import { afterAll, beforeAll, expect, it, vi } from 'vitest'
import * as charts from '../charts/index.js'
import * as main from '../index.js'
import * as rhf from '../react-hook-form/index.js'
import * as site from '../site/index.js'

/** Layout: no look of their own, so Prose and the page's styles read through them. */
const LAYOUT = new Set([
  'Wrap',
  'Grid',
  'Col',
  'Stack',
  'ButtonRow',
  'Section',
  'SectionGroup',
  'SectionFill',
  'RuledRow',
])
/** React Aria's own part, given as it is: it only renders inside a Wizard, which is marked. */
const INSIDE = new Set(['WizardPanels'])
const NOT_PARTS = new Set(['ToastQueue'])

const parts = new Map<unknown, string>()
for (const [name, value] of Object.entries({ ...main, ...site, ...charts, ...rhf }))
  if (
    /^[A-Z]/.test(name) &&
    !NOT_PARTS.has(name) &&
    (typeof value === 'function' || (typeof value === 'object' && value && '$$typeof' in value))
  )
    parts.set(value, name)
const nameOf = (type: unknown) =>
  parts.get(type) ??
  parts.get((type as { render?: unknown })?.render) ??
  parts.get((type as { type?: unknown })?.type)

/** React Aria's own hidden helpers: focus guards, a form's hidden input, a field's hidden copy. */
const HIDDEN =
  '[data-focus-scope-start], [data-focus-scope-end], input[type="hidden"], [aria-hidden="true"][style*="clip"]'
type Fiber = { tag: number; type: unknown; child: Fiber | null; sibling: Fiber | null; stateNode: unknown }
const HOST = 5
/** A fiber's outer elements: the first element down each branch, past React Aria's hidden ones. */
function outer(fiber: Fiber, out: Element[] = []) {
  for (let c = fiber.child; c; c = c.sibling) {
    const el = c.stateNode
    if (c.tag !== HOST) outer(c, out)
    // a collection's hidden copy is built in React Aria's own document, not of real elements
    else if (!(el instanceof Element)) continue
    else if (el.tagName === 'TEMPLATE' || el.matches(HIDDEN)) continue
    else out.push(el)
  }
  return out
}

const found = new Map<string, Set<string>>()
const seen = new Set<string>()
function walk(fiber: Fiber | null, container: Element, story: string) {
  for (let c = fiber; c; c = c.sibling) {
    const name = nameOf(c.type)
    if (name) {
      seen.add(name)
      for (const el of outer(c)) {
        // in a portal (an overlay on body) Prose never reaches it; a chart's layers sit in its svg
        if (!container.contains(el) || (el instanceof SVGElement && el.ownerSVGElement)) continue
        if (el.hasAttribute('data-slot') || LAYOUT.has(name) || INSIDE.has(name)) continue
        ;(found.get(name) ?? found.set(name, new Set()).get(name)!).add(
          `<${el.tagName.toLowerCase()}> in ${story}`,
        )
      }
    }
    walk(c.child, container, story)
  }
}

const original = globalThis.IntersectionObserver
beforeAll(() => {
  // jsdom has none; a DataTable and a ListView watch their ends with one
  globalThis.IntersectionObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  } as unknown as typeof IntersectionObserver
  // a FileUpload story shows chosen pictures; Vitest's jsdom can't read a File's bytes for a real URL
  vi.spyOn(URL, 'createObjectURL').mockImplementation(() => 'blob:story')
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
})
afterAll(() => {
  globalThis.IntersectionObserver = original
  vi.restoreAllMocks()
})

it('marks every part with data-slot on its outer element', () => {
  const files = import.meta.glob('../**/*.stories.tsx', { eager: true })
  for (const [file, module] of Object.entries(files)) {
    for (const [name, Story] of Object.entries(
      composeStories(module as Parameters<typeof composeStories>[0]),
    ) as [string, ComponentType][]) {
      const story = `${file.replace(/^\.\.\//, '')} ${name}`
      const { container } = render(<Story />)
      const key = Object.keys(container).find((k) => k.startsWith('__reactContainer'))
      // the container keeps the fiber from when the root was made; its root's current tree is the live one
      const root = (container as unknown as Record<string, { stateNode: { current: Fiber } }>)[key!]
      walk(root!.stateNode.current.child, container, story)
      cleanup()
    }
  }
  expect([...found].map(([name, where]) => `${name}: ${[...where][0]}`)).toEqual([])
  // a part no story renders goes unchecked
  const unseen = [...new Set(parts.values())].filter((n) => !seen.has(n) && !LAYOUT.has(n)).sort()
  expect(unseen).toEqual([])
}, 60_000)
