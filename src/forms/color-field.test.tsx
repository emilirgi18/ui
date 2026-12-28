import { render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { ColorField } from './ColorField.js'
import { normalizeHex } from './hex.js'

const brand = [{ color: '#1f6feb', label: 'Harbour blue' }, { color: '#2da44e', label: 'Moss' }, '#cf222e']

describe('normalizeHex', () => {
  it('takes three accepted forms and refuses the rest', () => {
    expect(normalizeHex('1f6feb')).toBe('#1f6feb')
    expect(normalizeHex(' #1F6FEB ')).toBe('#1f6feb')
    expect(normalizeHex('#1f6')).toBe('#11ff66')
    expect(normalizeHex('blue')).toBeNull()
    expect(normalizeHex('#1f6fe')).toBeNull()
    expect(normalizeHex('')).toBeNull()
  })
})

describe('ColorField', () => {
  it('shows #rrggbb once you leave the field and reports it', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<ColorField label="Brand colour" onChange={onChange} />)
    const input = screen.getByRole('textbox', { name: 'Brand colour' })
    await user.type(input, '1F6FEB')
    await user.tab()
    expect(input).toHaveValue('#1f6feb')
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenLastCalledWith('#1f6feb')
    expect(screen.getByRole('img')).toBeInTheDocument()
  })

  it('refuses anything else in words on leaving, and clears it once fixed', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<ColorField label="Brand colour" onChange={onChange} />)
    const input = screen.getByRole('textbox')
    await user.type(input, 'blue')
    expect(screen.queryByText('Enter a colour like #1f6feb')).not.toBeInTheDocument()
    await user.tab()
    expect(screen.getByText('Enter a colour like #1f6feb')).toBeInTheDocument()
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Enter a colour like #1f6feb')
    expect(onChange).not.toHaveBeenCalled()
    await user.clear(input)
    await user.type(input, '#1f6{Enter}')
    expect(input).toHaveValue('#11ff66')
    expect(onChange).toHaveBeenLastCalledWith('#11ff66')
    await user.tab()
    expect(screen.queryByText('Enter a colour like #1f6feb')).not.toBeInTheDocument()
  })

  it('with aria validation, refuses on leaving and clears as soon as it is fixed', async () => {
    const user = userEvent.setup()
    render(<ColorField label="Brand colour" validationBehavior="aria" />)
    const input = screen.getByRole('textbox')
    await user.type(input, '1f')
    expect(screen.queryByText('Enter a colour like #1f6feb')).not.toBeInTheDocument()
    await user.tab()
    expect(screen.getByText('Enter a colour like #1f6feb')).toBeInTheDocument()
    await user.type(input, '6')
    expect(screen.queryByText('Enter a colour like #1f6feb')).not.toBeInTheDocument()
  })

  it('sets the value from a swatch, named by its label or the colour', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<ColorField label="Brand colour" swatches={brand} defaultValue="#2da44e" onChange={onChange} />)
    const list = screen.getByRole('listbox', { name: 'Preset colours' })
    expect(list).toBeInTheDocument()
    expect(screen.getByRole('option', { name: /Moss/ })).toHaveAttribute('aria-selected', 'true')
    await user.click(screen.getByRole('option', { name: /Harbour blue/ }))
    expect(onChange).toHaveBeenLastCalledWith('#1f6feb')
    expect(screen.getByRole('textbox')).toHaveValue('#1f6feb')
    expect(screen.getAllByRole('option')).toHaveLength(3)
  })

  it('posts #rrggbb under its name', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <ColorField label="Brand colour" name="brand" />
      </form>,
    )
    await user.type(screen.getByRole('textbox'), '1F6FEB')
    expect(new FormData(container.querySelector('form')!).get('brand')).toBe('#1f6feb')
  })

  it('follows a controlled value', async () => {
    const user = userEvent.setup()
    function Controlled() {
      const [hex, setHex] = useState('#cf222e')
      return (
        <>
          <ColorField label="Brand colour" value={hex} onChange={setHex} />
          <button type="button" onClick={() => setHex('#2da44e')}>
            Moss
          </button>
        </>
      )
    }
    render(<Controlled />)
    const input = screen.getByRole('textbox')
    expect(input).toHaveValue('#cf222e')
    await user.click(screen.getByRole('button', { name: 'Moss' }))
    expect(input).toHaveValue('#2da44e')
  })

  it('blocks the submit with a bad colour', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((e: { preventDefault(): void }) => e.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <ColorField label="Brand colour" name="brand" />
        <button type="submit">Save</button>
      </form>,
    )
    await user.type(screen.getByRole('textbox'), 'nope')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('passes axe with swatches and help', async () => {
    const { container } = render(
      <ColorField
        label="Brand colour"
        description="Used for buttons"
        swatches={brand}
        defaultValue="#1f6feb"
      />,
    )
    await expectNoAxeViolations(container)
  })
})
