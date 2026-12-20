import { render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { TagInput } from './TagInput.js'

const tagNames = () => screen.queryAllByRole('row').map((r) => r.textContent)

describe('TagInput', () => {
  it('adds a tag on Enter and on a comma, trimmed, and names the tags by the label', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<TagInput label="Skills" onChange={onChange} />)
    const input = screen.getByRole('textbox', { name: 'Skills' })
    await user.type(input, '  pottery {Enter}glazing,')
    expect(onChange).toHaveBeenLastCalledWith(['pottery', 'glazing'])
    expect(tagNames()).toEqual(['pottery', 'glazing'])
    expect(input).toHaveValue('')
    expect(screen.getByRole('grid', { name: 'Skills' })).toBeInTheDocument()
    expect(document.querySelector('[data-slot="tag-input-live"]')).toHaveTextContent('glazing added')
  })

  it('adds every word of a paste', async () => {
    const user = userEvent.setup()
    render(<TagInput label="Skills" />)
    await user.click(screen.getByRole('textbox'))
    await user.paste('wheel, kiln,\nglaze')
    expect(tagNames()).toEqual(['wheel', 'kiln', 'glaze'])
  })

  it('refuses duplicates in any case and tags past maxTags, and says why', async () => {
    const user = userEvent.setup()
    render(<TagInput label="Skills" defaultValue={['Clay']} maxTags={2} />)
    const input = screen.getByRole('textbox')
    await user.type(input, 'clay{Enter}')
    expect(tagNames()).toEqual(['Clay'])
    const notice = () => document.querySelector('[data-slot="tag-input-notice"]')
    expect(notice()).toHaveTextContent('Already added')
    expect(input).toHaveValue('clay')
    expect(input).toHaveAccessibleDescription('Already added')
    await user.clear(input)
    expect(notice()).toBeNull()
    await user.type(input, 'wheel{Enter}kiln{Enter}')
    expect(tagNames()).toEqual(['Clay', 'wheel'])
    expect(notice()).toHaveTextContent('Up to 2 tags')
  })

  it('keeps case variants with allowsDuplicates', async () => {
    const user = userEvent.setup()
    render(<TagInput label="Codes" allowsDuplicates defaultValue={['AB']} />)
    await user.type(screen.getByRole('textbox'), 'ab{Enter}')
    expect(tagNames()).toEqual(['AB', 'ab'])
  })

  it('refuses a tag with validate', async () => {
    const user = userEvent.setup()
    render(
      <TagInput label="Invite" validate={(t) => (t.includes('@') ? true : `${t} is not an email address`)} />,
    )
    const input = screen.getByRole('textbox')
    await user.type(input, 'kadri{Enter}')
    expect(tagNames()).toEqual([])
    expect(document.querySelector('[data-slot="tag-input-notice"]')).toHaveTextContent(
      'kadri is not an email address',
    )
    await user.clear(input)
    await user.type(input, 'kadri@savi.example{Enter}')
    expect(tagNames()).toEqual(['kadri@savi.example'])
  })

  it('steps back into the tags with Backspace and removes the last one, then returns to the input', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<TagInput label="Skills" defaultValue={['wheel', 'kiln']} onChange={onChange} />)
    const input = screen.getByRole('textbox')
    await user.click(input)
    await user.keyboard('{Backspace}')
    expect(screen.getByRole('row', { name: 'kiln' })).toHaveFocus()
    await user.keyboard('{Backspace}')
    expect(onChange).toHaveBeenLastCalledWith(['wheel'])
    expect(document.querySelector('[data-slot="tag-input-live"]')).toHaveTextContent('kiln removed')
    expect(screen.getByRole('row', { name: 'wheel' })).toHaveFocus()
    await user.keyboard('{Delete}')
    expect(onChange).toHaveBeenLastCalledWith([])
    expect(input).toHaveFocus()
  })

  it('removes a tag with its button, named for the tag', async () => {
    const user = userEvent.setup()
    render(<TagInput label="Skills" defaultValue={['wheel', 'kiln']} />)
    await user.click(screen.getByRole('button', { name: 'Remove wheel' }))
    expect(tagNames()).toEqual(['kiln'])
  })

  it('posts one value per tag', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <TagInput label="Skills" name="skills" defaultValue={['wheel']} />
      </form>,
    )
    await user.type(screen.getByRole('textbox'), 'kiln{Enter}')
    const data = new FormData(container.querySelector('form')!)
    expect(data.getAll('skills')).toEqual(['wheel', 'kiln'])
  })

  it('requires a tag only while there are none', async () => {
    const user = userEvent.setup()
    render(<TagInput label="Skills" isRequired />)
    const input = screen.getByRole('textbox')
    expect(input).toBeRequired()
    await user.type(input, 'wheel{Enter}')
    expect(input).not.toBeRequired()
  })

  it('lets Enter submit the form when nothing is typed', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((e: { preventDefault(): void }) => e.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <TagInput label="Skills" />
        <button type="submit">Save</button>
      </form>,
    )
    await user.type(screen.getByRole('textbox'), 'wheel{Enter}')
    expect(onSubmit).not.toHaveBeenCalled()
    await user.keyboard('{Enter}')
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('picks a suggestion by keyboard and leaves out the ones already added', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <TagInput
        label="Towns"
        suggestions={['Tallinn', 'Tartu', 'Pärnu', 'Tapa']}
        defaultValue={['Tapa']}
        onChange={onChange}
      />,
    )
    const input = screen.getByRole('combobox', { name: 'Towns' })
    await user.type(input, 'ta')
    const list = screen.getByRole('listbox')
    expect(
      within(list)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['Tallinn', 'Tartu'])
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    expect(onChange).toHaveBeenLastCalledWith(['Tapa', 'Tartu'])
    expect(input).toHaveValue('')
    await user.type(input, 'parn')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    await user.keyboard('{Enter}')
    expect(onChange).toHaveBeenLastCalledWith(['Tapa', 'Tartu', 'parn'])
  })

  it('passes axe with tags, help and an error', async () => {
    const { container } = render(
      <TagInput
        label="Skills"
        description="Press Enter or a comma after each"
        defaultValue={['wheel', 'kiln']}
        isInvalid
        errorMessage="Add one more"
      />,
    )
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription(
      'Press Enter or a comma after each Add one more',
    )
    await expectNoAxeViolations(container)
  })
})
