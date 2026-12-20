import { render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useForm, type DefaultValues } from 'react-hook-form'
import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { DateField } from '../dates/DateField.js'
import { Checkbox } from '../forms/Checkbox.js'
import { ComboBoxItem } from '../forms/ComboBox.js'
import { Radio } from '../forms/Radio.js'
import { SelectItem } from '../forms/Select.js'
import { expectNoAxeViolations } from '../test/axe.js'
import {
  FormCheckbox,
  FormCheckboxGroup,
  FormColorField,
  FormComboBox,
  FormField,
  FormFileUpload,
  FormNumberField,
  FormRadioGroup,
  FormSelect,
  FormSwitch,
  FormTagInput,
  FormTextArea,
  FormTextField,
} from './index.js'

type Order = {
  name: string
  note: string
  cups: number | null
  glaze: string | null
  town: string | null
  terms: boolean
  gift: boolean
  extras: string[]
  delivery: string | null
  tags: string[]
  colour: string
  files: File[]
  date: string | null
}

const empty: Order = {
  name: '',
  note: '',
  cups: null,
  glaze: null,
  town: null,
  terms: false,
  gift: false,
  extras: [],
  delivery: null,
  tags: [],
  colour: '',
  files: [],
  date: null,
}

const towns = [
  { id: 'trt', name: 'Tartu' },
  { id: 'prn', name: 'Pärnu' },
]

function OrderForm({
  onSubmit,
  defaults = empty,
  mode = 'onSubmit',
}: {
  onSubmit: (values: Order) => void
  defaults?: DefaultValues<Order>
  mode?: 'onSubmit' | 'onBlur'
}) {
  const { control, handleSubmit } = useForm<Order>({ defaultValues: defaults, mode })
  return (
    <form onSubmit={handleSubmit((values) => onSubmit(values))} className="grid gap-4">
      <FormTextField control={control} name="name" label="Name" rules={{ required: 'Enter your name' }} />
      <FormTextArea control={control} name="note" label="Note" />
      <FormNumberField
        control={control}
        name="cups"
        label="Cups"
        rules={{ required: 'Enter how many cups', min: { value: 1, message: 'At least one cup' } }}
      />
      <FormSelect control={control} name="glaze" label="Glaze" rules={{ required: 'Choose a glaze' }}>
        <SelectItem id="moss">Moss</SelectItem>
        <SelectItem id="ash">Ash</SelectItem>
      </FormSelect>
      <FormComboBox control={control} name="town" label="Town" items={towns}>
        {(t) => <ComboBoxItem id={t.id}>{t.name}</ComboBoxItem>}
      </FormComboBox>
      <FormCheckbox control={control} name="terms" rules={{ required: 'Accept the terms' }}>
        I accept the terms
      </FormCheckbox>
      <FormSwitch control={control} name="gift">
        Gift wrap
      </FormSwitch>
      <FormCheckboxGroup control={control} name="extras" label="Extras">
        <Checkbox value="lid">Lid</Checkbox>
        <Checkbox value="saucer">Saucer</Checkbox>
      </FormCheckboxGroup>
      <FormRadioGroup control={control} name="delivery" label="Delivery">
        <Radio value="post">Post</Radio>
        <Radio value="pickup">Pick up</Radio>
      </FormRadioGroup>
      <FormTagInput
        control={control}
        name="tags"
        label="Tags"
        rules={{ validate: (tags) => tags.length > 0 || 'Add a tag' }}
      />
      <FormColorField control={control} name="colour" label="Colour" />
      <FormFileUpload control={control} name="files" label="Sketch" multiple />
      <FormField
        control={control}
        name="date"
        rules={{ required: 'Choose a date' }}
        render={(props) => <DateField {...props} label="Date" />}
      />
      <button type="submit">Send</button>
    </form>
  )
}

describe('React Hook Form adapter', () => {
  it('shows each rule’s message on submit, focuses the first invalid field and sends nothing', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    render(<OrderForm onSubmit={onSubmit} />)
    await user.click(screen.getByRole('button', { name: 'Send' }))
    const name = screen.getByRole('textbox', { name: 'Name' })
    await waitFor(() => expect(name).toHaveFocus())
    expect(onSubmit).not.toHaveBeenCalled()
    expect(name).toHaveAttribute('aria-invalid', 'true')
    expect(name).toHaveAccessibleDescription('Enter your name')
    for (const message of [
      'Enter how many cups',
      'Choose a glaze',
      'Accept the terms',
      'Add a tag',
      'Choose a date',
    ])
      expect(screen.getByText(message)).toBeInTheDocument()
    // a checkbox's message sits under it and describes it
    expect(screen.getByRole('checkbox', { name: 'I accept the terms' })).toHaveAccessibleDescription(
      'Accept the terms',
    )
    // React Hook Form validates; the browser shows no bubbles
    expect(name).not.toBeRequired()
  })

  it('moves focus to the next invalid field once the first is fixed', async () => {
    const user = userEvent.setup()
    render(<OrderForm onSubmit={vi.fn()} />)
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Liis Tamm')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Cups' })).toHaveFocus())
    expect(screen.queryByText('Enter your name')).toBeNull()
  })

  it('focuses a Select, a checkbox, a TagInput and a /dates field when each is the first invalid', async () => {
    const user = userEvent.setup()
    const filled = { ...empty, name: 'Liis Tamm', cups: 2 }
    const { unmount } = render(<OrderForm onSubmit={vi.fn()} defaults={filled} />)
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(screen.getByRole('button', { name: /Glaze/ })).toHaveFocus())
    unmount()

    const { unmount: unmount2 } = render(
      <OrderForm onSubmit={vi.fn()} defaults={{ ...filled, glaze: 'moss' }} />,
    )
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(screen.getByRole('checkbox', { name: 'I accept the terms' })).toHaveFocus())
    unmount2()

    const { unmount: unmount3 } = render(
      <OrderForm onSubmit={vi.fn()} defaults={{ ...filled, glaze: 'moss', terms: true }} />,
    )
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Tags' })).toHaveFocus())
    unmount3()

    render(
      <OrderForm onSubmit={vi.fn()} defaults={{ ...filled, glaze: 'moss', terms: true, tags: ['gift'] }} />,
    )
    await user.click(screen.getByRole('button', { name: 'Send' }))
    const date = screen.getByRole('group', { name: 'Date' })
    await waitFor(() => expect(date).toContainElement(document.activeElement as HTMLElement))
  })

  it('sends values of each part’s kind', async () => {
    const user = userEvent.setup({ applyAccept: false })
    const onSubmit = vi.fn()
    const { container } = render(
      <OrderForm onSubmit={onSubmit} defaults={{ ...empty, date: '2027-03-12' }} />,
    )
    await user.type(screen.getByRole('textbox', { name: 'Name' }), 'Liis Tamm')
    await user.type(screen.getByRole('textbox', { name: 'Note' }), 'Leave at the door')
    await user.type(screen.getByRole('textbox', { name: 'Cups' }), '6')
    await user.click(screen.getByRole('button', { name: /Glaze/ }))
    await user.click(within(await screen.findByRole('listbox')).getByRole('option', { name: 'Ash' }))
    await user.type(screen.getByRole('combobox', { name: 'Town' }), 'parn')
    await user.keyboard('{ArrowDown}{Enter}')
    await user.click(screen.getByRole('checkbox', { name: 'I accept the terms' }))
    await user.click(screen.getByRole('switch', { name: 'Gift wrap' }))
    await user.click(screen.getByRole('checkbox', { name: 'Saucer' }))
    await user.click(screen.getByRole('radio', { name: 'Pick up' }))
    await user.type(screen.getByRole('textbox', { name: 'Tags' }), 'gift{Enter}blue{Enter}')
    await user.type(screen.getByRole('textbox', { name: 'Colour' }), '1F6FEB')
    await user.tab()
    const sketch = new File(['x'], 'sketch.png', { type: 'image/png' })
    await user.upload(container.querySelector<HTMLInputElement>('input[type="file"]:not([name])')!, sketch)
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0]![0]).toEqual({
      name: 'Liis Tamm',
      note: 'Leave at the door',
      cups: 6,
      glaze: 'ash',
      town: 'prn',
      terms: true,
      gift: true,
      extras: ['saucer'],
      delivery: 'pickup',
      tags: ['gift', 'blue'],
      colour: '#1f6feb',
      files: [sketch],
      date: '2027-03-12',
    })
  })

  it('keeps an emptied number as null, so required still holds', async () => {
    const user = userEvent.setup()
    render(<OrderForm onSubmit={vi.fn()} defaults={{ ...empty, name: 'Liis Tamm', cups: 3 }} />)
    const cups = screen.getByRole('textbox', { name: 'Cups' })
    await user.clear(cups)
    await user.tab()
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(await screen.findByText('Enter how many cups')).toBeInTheDocument()
  })

  it('validates a part without onBlur when focus leaves it (mode onBlur)', async () => {
    const user = userEvent.setup()
    render(<OrderForm onSubmit={vi.fn()} mode="onBlur" />)
    await user.click(screen.getByRole('textbox', { name: 'Tags' }))
    expect(screen.queryByText('Add a tag')).toBeNull()
    await user.tab()
    expect(await screen.findByText('Add a tag')).toBeInTheDocument()
  })

  it('passes axe with every message shown', async () => {
    const user = userEvent.setup()
    const { container } = render(<OrderForm onSubmit={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: 'Send' }))
    await screen.findByText('Enter your name')
    await expectNoAxeViolations(container)
  })

  it('renders on the server, its box adding no layout and no inline style', () => {
    const html = renderToString(<OrderForm onSubmit={() => {}} />)
    expect(html).toContain('<div data-slot="form-field" class="contents">')
    expect(html).toContain('Name')
  })
})
