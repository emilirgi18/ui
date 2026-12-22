import { act } from '@testing-library/react'
import type { ReactNode } from 'react'
import { hydrateRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach } from 'vitest'

// What a visitor chooses and types between the server's HTML and the page's script. React keeps it
// in the DOM while it hydrates; a part takes it then, or its next render puts each input back.

const mounted: { page: HTMLElement; root?: Root }[] = []
afterEach(() => {
  // unmounted too, so a dialog a test left open (and React Aria hiding the rest) goes with it
  for (const { page, root } of mounted.splice(0)) {
    act(() => root?.unmount())
    page.remove()
  }
})

/** The server's HTML, changed by `visitor` before the script runs, then hydrated. */
export async function hydrate(ui: ReactNode, visitor: (page: HTMLElement) => void) {
  const page = document.createElement('div')
  page.innerHTML = renderToString(ui)
  document.body.append(page)
  const entry: { page: HTMLElement; root?: Root } = { page }
  mounted.push(entry)
  visitor(page)
  await act(async () => {
    entry.root = hydrateRoot(page, ui)
  })
  // the render after hydration, which would put every input back
  await act(async () => {})
  return page
}

/** Types into an input as a visitor would before the script: only the DOM changes. */
export const type = (input: HTMLInputElement | HTMLTextAreaElement | null | undefined, text: string) => {
  if (!input) throw new Error('no input')
  input.value = text
}
