import { act } from '@testing-library/react'
import type { ReactNode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { afterEach } from 'vitest'

// What a visitor chooses and types between the server's HTML and the page's script. React keeps it
// in the DOM while it hydrates; a part takes it then, or its next render puts each input back.

const mounted: HTMLElement[] = []
afterEach(() => {
  for (const el of mounted.splice(0)) el.remove()
})

/** The server's HTML, changed by `visitor` before the script runs, then hydrated. */
export async function hydrate(ui: ReactNode, visitor: (page: HTMLElement) => void) {
  const page = document.createElement('div')
  page.innerHTML = renderToString(ui)
  document.body.append(page)
  mounted.push(page)
  visitor(page)
  await act(async () => {
    hydrateRoot(page, ui)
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
