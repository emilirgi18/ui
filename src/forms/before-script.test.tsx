import { useForm } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'
import { FormTextField } from '../react-hook-form/fields.js'
import { Booking } from '../site/Booking.js'
import { ContactForm } from '../site/ContactForm.js'
import { SignupForm } from '../site/SignupForm.js'
import { hydrate, type } from '../test/hydrate.js'
import { ColorField } from './ColorField.js'
import { NumberField } from './NumberField.js'
import { SearchField } from './SearchField.js'
import { TextArea, TextField } from './TextField.js'

// Text typed before the page's script runs stays when it arrives: React keeps it in the DOM while it
// hydrates, and React Aria's next render would set each input back to the field's own state.

const input = (page: HTMLElement, name: string) =>
  page.querySelector<HTMLInputElement | HTMLTextAreaElement>(`[name="${name}"]`)

describe('form fields keep what was typed before the script', () => {
  it('TextField, TextArea and SearchField, left to themselves', async () => {
    const page = await hydrate(
      <form>
        <TextField name="name" label="Name" />
        {/* empty to start: React writes a textarea's starting text back as it hydrates (README) */}
        <TextArea name="note" label="Note" />
        <SearchField name="q" label="Search" />
      </form>,
      (p) => {
        type(input(p, 'name'), 'Mari Tamm')
        type(input(p, 'note'), 'A table by the window, please')
        type(input(p, 'q'), 'mugs')
      },
    )
    expect(input(page, 'name')?.value).toBe('Mari Tamm')
    expect(input(page, 'note')?.value).toBe('A table by the window, please')
    expect(input(page, 'q')?.value).toBe('mugs')
    // the clear button follows the text it now has
    expect(page.querySelector('[data-slot="search-field"]')).not.toHaveAttribute('data-empty')
  })

  it('a field the app controls hands the text to onChange once', async () => {
    const onChange = vi.fn()
    const onSearch = vi.fn()
    const page = await hydrate(
      <form>
        <TextField name="name" label="Name" value="" onChange={onChange} />
        <SearchField name="q" label="Search" value="" onChange={onSearch} />
      </form>,
      (p) => {
        type(input(p, 'name'), 'Mari')
        type(input(p, 'q'), 'jug')
      },
    )
    expect(onChange.mock.calls).toEqual([['Mari']])
    expect(onSearch.mock.calls).toEqual([['jug']])
    expect(input(page, 'name')).toBeTruthy()
  })

  it('NumberField and ColorField take a typed value and post it once the script runs', async () => {
    const shown = (p: HTMLElement, slot: string) =>
      p.querySelector<HTMLInputElement>(`[data-slot="${slot}"] input[data-slot="input"]`)
    const page = await hydrate(
      <form>
        <NumberField name="guests" label="Guests" defaultValue={2} maxValue={8} />
        <NumberField name="nights" label="Nights" defaultValue={1} maxValue={14} />
        <ColorField name="accent" label="Accent" defaultValue="#22304a" />
      </form>,
      (p) => {
        type(shown(p, 'number-field'), '5')
        type(
          p.querySelectorAll<HTMLInputElement>('[data-slot="number-field"] input[data-slot="input"]')[1],
          '30',
        )
        type(shown(p, 'color-field'), '8A9A5B')
      },
    )
    const form = new FormData(page.querySelector('form')!)
    expect(shown(page, 'number-field')?.value).toBe('5')
    expect(form.get('guests')).toBe('5')
    // settled as leaving the field would: clamped to the most
    expect(form.get('nights')).toBe('14')
    expect(shown(page, 'color-field')?.value).toBe('#8a9a5b')
    expect(form.get('accent')).toBe('#8a9a5b')
  })

  it('ContactForm, SignupForm and Booking', async () => {
    const page = await hydrate(
      <>
        <ContactForm action="/contact" />
        <SignupForm action="/signup" label="Email" />
        <Booking
          availability={[{ date: '2027-03-11', slots: ['09:00'] }]}
          timeZone="Europe/Tallinn"
          today="2027-03-10"
          action="/book"
        />
      </>,
      (p) => {
        const [contact, signup, booking] = [...p.querySelectorAll('form')]
        type(contact?.querySelector('[name="name"]'), 'Mari Tamm')
        type(contact?.querySelector('[name="email"]'), 'mari@studio.example')
        type(contact?.querySelector('[name="message"]'), 'Do you fire on Sundays?')
        type(signup?.querySelector('input[type="email"]'), 'news@studio.example')
        type(booking?.querySelector('[name="name"]'), 'Jaan Kask')
        type(booking?.querySelector('[name="note"]'), 'Two of us')
      },
    )
    const [contact, signup, booking] = [...page.querySelectorAll('form')]
    expect(new FormData(contact!).get('name')).toBe('Mari Tamm')
    expect(new FormData(contact!).get('email')).toBe('mari@studio.example')
    expect(new FormData(contact!).get('message')).toBe('Do you fire on Sundays?')
    expect(signup?.querySelector<HTMLInputElement>('input[type="email"]')?.value).toBe('news@studio.example')
    expect(new FormData(booking!).get('name')).toBe('Jaan Kask')
    expect(new FormData(booking!).get('note')).toBe('Two of us')
  })

  it('a React Hook Form field takes the text into the form', async () => {
    let read: () => unknown = () => undefined
    function Order() {
      const { control, getValues } = useForm<{ name: string }>({ defaultValues: { name: '' } })
      read = () => getValues('name')
      return <FormTextField control={control} name="name" label="Name" />
    }
    const page = await hydrate(<Order />, (p) => type(p.querySelector('input'), 'Mari'))
    expect(page.querySelector('input')?.value).toBe('Mari')
    expect(read()).toBe('Mari')
  })

  it('nothing typed: nothing changes, and no onChange', async () => {
    const onChange = vi.fn()
    const page = await hydrate(
      <form>
        <TextField name="name" label="Name" defaultValue="Mari" />
        <TextField name="city" label="City" value="Tartu" onChange={onChange} />
        <SearchField name="q" label="Search" />
      </form>,
      () => {},
    )
    expect(input(page, 'name')?.value).toBe('Mari')
    expect(input(page, 'city')?.value).toBe('Tartu')
    expect(input(page, 'q')?.value).toBe('')
    expect(onChange).not.toHaveBeenCalled()
  })
})
