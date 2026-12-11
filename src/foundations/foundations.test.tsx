import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { Col, Grid } from './Grid.js'
import { IconTile } from './IconTile.js'
import { Mark } from './Mark.js'
import { Photo } from './Photo.js'
import { Stack } from './Stack.js'
import { Heading, Label, Text, VisuallyHidden } from './Typography.js'
import { Wrap } from './Wrap.js'

describe('layout', () => {
  it('Wrap is the content column', () => {
    const { container } = render(<Wrap as="main">x</Wrap>)
    expect(container.querySelector('main.wrap')).not.toBeNull()
  })
  it('Col resolves spans and starts per breakpoint', () => {
    const { container } = render(
      <Grid>
        <Col span={{ base: 12, lg: 5 }} start={{ lg: 8 }}>
          x
        </Col>
      </Grid>,
    )
    const col = container.querySelector('.grid-12 > div')!
    expect(col.className.split(' ').sort()).toEqual(['col-span-12', 'lg:col-span-5', 'lg:col-start-8'].sort())
  })
  it('Stack spaces its children', () => {
    const { container } = render(
      <Stack direction="row" gap={6} align="center" wrap>
        x
      </Stack>,
    )
    expect(container.firstElementChild!.className).toBe('flex flex-row gap-6 items-center flex-wrap')
  })
})

describe('type', () => {
  it('Heading picks its tag from the level and its look from the size', async () => {
    const { container } = render(
      <Heading level={2} size="h1" quiet="Second sentence.">
        First sentence.
      </Heading>,
    )
    const h2 = screen.getByRole('heading', { level: 2 })
    expect(h2.className).toContain('text-h1')
    expect(h2).toHaveTextContent('First sentence. Second sentence.')
    expect(h2.querySelector('.text-muted')).toHaveTextContent('Second sentence.')
    await expectNoAxeViolations(container)
  })
  it('Text, Label and VisuallyHidden render their elements', () => {
    render(
      <>
        <Text as="span" size="small" tone="muted">
          meta
        </Text>
        <Label>label</Label>
        <VisuallyHidden>only for screen readers</VisuallyHidden>
      </>,
    )
    expect(screen.getByText('meta').tagName).toBe('SPAN')
    expect(screen.getByText('label').className).toContain('text-label')
    expect(screen.getByText('only for screen readers').className).toBe('sr-only')
  })
})

describe('media', () => {
  it('Photo loads lazily with its size set, and eagerly as a priority', async () => {
    const { container, rerender } = render(
      <Photo
        src="/a.jpg"
        alt="A harbour at dawn"
        width={1600}
        height={900}
        sources={[{ type: 'image/webp', srcSet: '/a.webp 1600w' }]}
        sizes="100vw"
      />,
    )
    const img = screen.getByRole('img', { name: 'A harbour at dawn' })
    expect(img).toHaveAttribute('loading', 'lazy')
    expect(img).toHaveAttribute('width', '1600')
    expect(container.querySelector('picture[data-slot="photo"] > source[type="image/webp"]')).not.toBeNull()
    await expectNoAxeViolations(container)
    rerender(<Photo src="/a.jpg" alt="A harbour at dawn" width={1600} height={900} priority />)
    expect(screen.getByRole('img')).toHaveAttribute('loading', 'eager')
    expect(screen.getByRole('img')).toHaveAttribute('fetchpriority', 'high')
  })
  it('IconTile is decorative unless labelled', () => {
    const { container, rerender } = render(<IconTile src="/logo.svg" />)
    expect(container.querySelector('img')).toHaveAttribute('alt', '')
    rerender(<IconTile src="/logo.svg" label="Postgres" />)
    expect(screen.getByRole('img', { name: 'Postgres' })).toBeInTheDocument()
  })
  it('Mark is hidden unless labelled', () => {
    const { container, rerender } = render(<Mark>E</Mark>)
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
    rerender(<Mark label="Acme">A</Mark>)
    expect(screen.getByRole('img', { name: 'Acme' })).toBeInTheDocument()
  })
})
