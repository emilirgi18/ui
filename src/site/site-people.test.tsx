import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Gallery, type GalleryPhoto } from './Gallery.js'
import { LogoRow } from './LogoRow.js'
import { PeopleRow } from './PeopleRow.js'

const photos: GalleryPhoto[] = ['dawn', 'meadow', 'dusk'].map((id) => ({
  id,
  src: `/g/${id}-800.jpg`,
  full: `/g/${id}-2000.jpg`,
  alt: `Hills at ${id}`,
  width: 800,
  height: 600,
}))

describe('LogoRow wall', () => {
  it('up to 24 logos without boxes; a row stays a row by default', async () => {
    const names = Array.from({ length: 24 }, (_, i) => `Company ${i + 1}`)
    const { container } = render(
      <LogoRow
        variant="wall"
        logos={names.map((name, i) => ({ name, logo: '/logo.svg', href: i === 0 ? '/c1' : undefined }))}
      />,
    )
    const wall = container.querySelector('[data-slot="logo-row"]')!
    expect(wall).toHaveAttribute('data-variant', 'wall')
    expect(within(wall as HTMLElement).getAllByRole('listitem')).toHaveLength(24)
    expect(screen.getByRole('link', { name: 'Company 1' })).toHaveAttribute('href', '/c1')
    expect(container.querySelector('.rounded-box')).toBeNull()
    await expectNoAxeViolations(container)

    const { container: row } = render(<LogoRow logos={[{ name: 'Kalda', logo: '/k.svg' }]} />)
    expect(row.querySelector('[data-slot="logo-row"]')).toHaveAttribute('data-variant', 'row')
  })
})

describe('PeopleRow bio', () => {
  it('the bio shows under the name and role, outside the link', async () => {
    const { container } = render(
      <PeopleRow
        people={[
          {
            id: 'liis',
            name: 'Liis Kask',
            role: 'Founder',
            photo: { src: '/liis.jpg', alt: '', width: 800, height: 1000 },
            href: '/liis',
            bio: 'Cuts every oak board herself.',
          },
          {
            id: 'jaan',
            name: 'Jaan Mets',
            role: 'Wood',
            photo: { src: '/jaan.jpg', alt: '', width: 800, height: 1000 },
          },
        ]}
      />,
    )
    const link = screen.getByRole('link', { name: 'Liis Kask Founder' })
    const bio = screen.getByText('Cuts every oak board herself.')
    expect(bio).toHaveAttribute('data-slot', 'person-bio')
    expect(link).not.toContainElement(bio)
    expect(container.querySelectorAll('[data-slot="person-bio"]')).toHaveLength(1)
    await expectNoAxeViolations(container)
  })
})

describe('Gallery', () => {
  it('each tile is a link to its large image, named by its alt', async () => {
    const { container } = render(<Gallery photos={photos} />)
    const tiles = screen.getAllByRole('link')
    expect(tiles.map((t) => t.getAttribute('href'))).toEqual(photos.map((p) => p.full))
    expect(tiles[0]).toHaveAccessibleName('Hills at dawn Open larger')
    expect(screen.queryByRole('dialog')).toBeNull()
    await expectNoAxeViolations(container)
  })

  it('a press opens the dialog; arrows and buttons move and wrap; the move is announced', async () => {
    const user = userEvent.setup()
    render(<Gallery photos={photos} labels={{ count: 'Photo {index} of {total}' }} />)
    await user.click(screen.getAllByRole('link')[1]!)
    const dialog = await screen.findByRole('dialog', { name: 'Photos' })
    expect(within(dialog).getByRole('img', { name: 'Hills at meadow' })).toHaveAttribute(
      'src',
      '/g/meadow-2000.jpg',
    )
    await user.keyboard('{ArrowRight}')
    expect(within(dialog).getByRole('img', { name: 'Hills at dusk' })).toBeInTheDocument()
    expect(dialog.querySelector('[data-slot="gallery-live"]')).toHaveTextContent(
      'Photo 3 of 3: Hills at dusk',
    )
    await user.click(within(dialog).getByRole('button', { name: 'Next photo' }))
    expect(within(dialog).getByRole('img', { name: 'Hills at dawn' })).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Previous photo' }))
    expect(within(dialog).getByRole('img', { name: 'Hills at dusk' })).toBeInTheDocument()
  })

  it('Escape closes it and focus returns to the tile of the photo last shown', async () => {
    const user = userEvent.setup()
    render(<Gallery photos={photos} />)
    const tiles = screen.getAllByRole('link')
    await user.click(tiles[0]!)
    await screen.findByRole('dialog')
    await user.keyboard('{ArrowRight}{ArrowRight}')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(tiles[2]).toHaveFocus())
  })

  it('a press with a modifier key stays a link', () => {
    render(<Gallery photos={photos} />)
    const tile = screen.getAllByRole('link')[0]!
    // record what the gallery did with each press, then stop jsdom from following the link
    const leftAlone: boolean[] = []
    const record = (event: MouseEvent) => {
      leftAlone.push(!event.defaultPrevented)
      event.preventDefault()
    }
    document.addEventListener('click', record)
    for (const key of ['ctrlKey', 'metaKey', 'shiftKey', 'altKey'] as const) {
      fireEvent.click(tile, { button: 0, [key]: true })
    }
    document.removeEventListener('click', record)
    expect(leftAlone).toEqual([true, true, true, true])
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
