import { act, render, screen } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { createRef, useState, type ReactElement } from 'react'
import { hydrateRoot, type Root } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import { useForm } from 'react-hook-form'
import { CheckboxFieldContext } from 'react-aria-components'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { TimeSlots } from '../dates/TimeSlots.js'
import { FormCheckbox } from '../react-hook-form/fields.js'
import { RatingInput } from '../site/RatingInput.js'
import { Checkbox, CheckboxGroup } from './Checkbox.js'
import { FileUpload } from './FileUpload.js'
import { Radio, RadioGroup } from './Radio.js'
import { RangeSlider, Slider } from './Slider.js'
import { Switch } from './Switch.js'

/*
  A visitor who ticks or picks before the page's script runs: the server's HTML, a click on the
  native input (as the browser does it, with no script), then the script hydrates the page. The
  choice must still show and still post.
*/
const pages: { container: HTMLElement; root: Root }[] = []
afterEach(() => {
  for (const { container, root } of pages.splice(0)) {
    act(() => root.unmount())
    container.remove()
  }
})

async function beforeScript(ui: ReactElement, choose: (form: HTMLFormElement) => void) {
  const page = <form>{ui}</form>
  const container = document.createElement('div')
  container.innerHTML = renderToString(page)
  document.body.append(container)
  const form = container.querySelector('form')!
  choose(form)
  const recoverable = vi.fn()
  await act(async () => {
    pages.push({ container, root: hydrateRoot(container, page, { onRecoverableError: recoverable }) })
  })
  // a render after hydration, as any state change brings
  await act(async () => {})
  expect(recoverable).not.toHaveBeenCalled()
  return form
}
const tick = (form: HTMLFormElement, selector: string) =>
  form.querySelector<HTMLInputElement>(selector)!.click()
const posted = (form: HTMLFormElement) =>
  [...new FormData(form).entries()].map(([k, v]) => `${k}=${String(v)}`)

describe('a choice made before the script stays', () => {
  it('Checkbox', async () => {
    const form = await beforeScript(
      <Checkbox name="news" value="yes">
        Send me news
      </Checkbox>,
      (f) => tick(f, 'input[name=news]'),
    )
    expect(form.querySelector<HTMLInputElement>('input[name=news]')!.checked).toBe(true)
    expect(form.querySelector('[data-slot=checkbox]')).toHaveAttribute('data-selected')
    expect(posted(form)).toEqual(['news=yes'])
  })

  it('Checkbox, untick of one ticked by default', async () => {
    const form = await beforeScript(
      <Checkbox name="news" value="yes" defaultSelected>
        Send me news
      </Checkbox>,
      (f) => tick(f, 'input[name=news]'),
    )
    expect(form.querySelector('[data-slot=checkbox]')).not.toHaveAttribute('data-selected')
    expect(posted(form)).toEqual([])
  })

  it('Switch', async () => {
    const form = await beforeScript(<Switch name="alerts">Alerts</Switch>, (f) =>
      tick(f, 'input[name=alerts]'),
    )
    expect(form.querySelector('[data-slot=switch]')).toHaveAttribute('data-selected')
    expect(posted(form)).toEqual(['alerts=on'])
  })

  it('CheckboxGroup', async () => {
    const form = await beforeScript(
      <CheckboxGroup name="days" label="Days">
        <Checkbox value="mon">Monday</Checkbox>
        <Checkbox value="tue">Tuesday</Checkbox>
        <Checkbox value="wed">Wednesday</Checkbox>
      </CheckboxGroup>,
      (f) => {
        tick(f, 'input[value=tue]')
        tick(f, 'input[value=wed]')
      },
    )
    const selected = [...form.querySelectorAll('[data-slot=checkbox][data-selected]')].map(
      (e) => e.textContent,
    )
    expect(selected).toEqual(['Tuesday', 'Wednesday'])
    expect(posted(form)).toEqual(['days=tue', 'days=wed'])
  })

  it('RadioGroup', async () => {
    const form = await beforeScript(
      <RadioGroup name="size" label="Size" defaultValue="s">
        <Radio value="s">Small</Radio>
        <Radio value="m">Medium</Radio>
        <Radio value="l">Large</Radio>
      </RadioGroup>,
      (f) => tick(f, 'input[value=m]'),
    )
    expect(form.querySelector('[data-slot=radio][data-selected]')).toHaveTextContent('Medium')
    expect(posted(form)).toEqual(['size=m'])
  })

  it('RatingInput', async () => {
    const form = await beforeScript(<RatingInput label="Your rating" />, (f) => tick(f, 'input[value="4"]'))
    expect(form.querySelector<HTMLInputElement>('input[value="4"]')!.checked).toBe(true)
    expect(posted(form)).toEqual(['rating=4'])
  })

  it('TimeSlots', async () => {
    const form = await beforeScript(
      <TimeSlots name="time" label="Time" slots={['09:00', '10:30', '14:00']} groups={false} />,
      (f) => tick(f, 'input[value="10:30"]'),
    )
    expect(form.querySelector<HTMLInputElement>('input[value="10:30"]')!.checked).toBe(true)
    expect(posted(form)).toEqual(['time=10:30'])
  })
})

describe('Tab enters a radio group on the radio picked now', () => {
  /*
    React Aria's roving tabindex marks the server's choice; before the script the inputs carry
    none, so the browser's own rule sends Tab to the radio checked now. Once the script runs, the
    same inputs take React Aria's tabindex, on the kept choice.
  */
  async function picked(ui: ReactElement, value: string) {
    let input: HTMLInputElement | null = null
    let before: (string | null)[] = []
    const form = await beforeScript(ui, (f) => {
      before = [...f.querySelectorAll('input[type=radio]')].map((i) => i.getAttribute('tabindex'))
      input = f.querySelector<HTMLInputElement>(`input[value="${value}"]`)
      input!.click()
    })
    const after = Object.fromEntries(
      [...form.querySelectorAll<HTMLInputElement>('input[type=radio]')].map((i) => [i.value, i.tabIndex]),
    )
    return { before, after, same: form.querySelector(`input[value="${value}"]`) === input }
  }

  it('RadioGroup', async () => {
    const { before, after, same } = await picked(
      <RadioGroup name="size" label="Size" defaultValue="s">
        <Radio value="s">Small</Radio>
        <Radio value="m">Medium</Radio>
        <Radio value="l">Large</Radio>
      </RadioGroup>,
      'm',
    )
    expect(before).toEqual([null, null, null])
    expect(after).toEqual({ s: -1, m: 0, l: -1 })
    expect(same).toBe(true)
  })

  it('TimeSlots', async () => {
    const { before, after, same } = await picked(
      <TimeSlots
        name="time"
        label="Time"
        slots={['09:00', '10:30', '14:00']}
        groups={false}
        defaultValue="09:00"
      />,
      '14:00',
    )
    expect(before).toEqual([null, null, null])
    expect(after).toEqual({ '09:00': -1, '10:30': -1, '14:00': 0 })
    expect(same).toBe(true)
  })

  it('RatingInput', async () => {
    const { before, after, same } = await picked(<RatingInput label="Your rating" defaultValue={2} />, '5')
    expect(before).toEqual([null, null, null, null, null])
    expect(after).toEqual({ '1': -1, '2': -1, '3': -1, '4': -1, '5': 0 })
    expect(same).toBe(true)
  })

  it('a group the script draws first has React Aria’s tabindex from the start', () => {
    render(
      <RadioGroup name="size" label="Size" defaultValue="m">
        <Radio value="s">Small</Radio>
        <Radio value="m">Medium</Radio>
      </RadioGroup>,
    )
    expect(screen.getByRole('radio', { name: 'Small' })).toHaveAttribute('tabindex', '-1')
    expect(screen.getByRole('radio', { name: 'Medium' })).toHaveAttribute('tabindex', '0')
  })
})

describe('and nothing else changes', () => {
  it('a box the app holds tells the app, once', async () => {
    const seen = vi.fn()
    function News() {
      const [on, setOn] = useState(false)
      return (
        <Checkbox
          name="news"
          isSelected={on}
          onChange={(v) => {
            setOn(v)
            seen(v)
          }}
        >
          Send me news
        </Checkbox>
      )
    }
    const form = await beforeScript(<News />, (f) => tick(f, 'input[name=news]'))
    expect(seen.mock.calls).toEqual([[true]])
    expect(posted(form)).toEqual(['news=on'])
  })

  it('a RadioGroup the app holds tells the app', async () => {
    const seen = vi.fn()
    function Size() {
      const [size, setSize] = useState('s')
      return (
        <RadioGroup
          name="size"
          label="Size"
          value={size}
          onChange={(v) => {
            setSize(v)
            seen(v)
          }}
        >
          <Radio value="s">Small</Radio>
          <Radio value="m">Medium</Radio>
        </RadioGroup>
      )
    }
    const form = await beforeScript(<Size />, (f) => tick(f, 'input[value=m]'))
    expect(seen.mock.calls).toEqual([['m']])
    expect(posted(form)).toEqual(['size=m'])
  })

  it('React Hook Form gets the tick', async () => {
    const seen = vi.fn()
    function NewsForm() {
      const { control, watch } = useForm<{ news: boolean }>({ defaultValues: { news: false } })
      seen(watch('news'))
      return (
        <FormCheckbox control={control} name="news">
          Send me news
        </FormCheckbox>
      )
    }
    const form = await beforeScript(<NewsForm />, (f) => tick(f, 'input[name=news]'))
    expect(seen).toHaveBeenLastCalledWith(true)
    expect(posted(form)).toEqual(['news=on'])
  })

  it('a read-only box is not taken', async () => {
    const form = await beforeScript(
      <Checkbox name="news" isReadOnly>
        Send me news
      </Checkbox>,
      (f) => tick(f, 'input[name=news]'),
    )
    expect(form.querySelector('[data-slot=checkbox]')).not.toHaveAttribute('data-selected')
    expect(posted(form)).toEqual([])
  })

  it('a form reset after the script puts the box back', async () => {
    const form = await beforeScript(<Checkbox name="news">Send me news</Checkbox>, (f) =>
      tick(f, 'input[name=news]'),
    )
    await act(async () => form.reset())
    expect(form.querySelector('[data-slot=checkbox]')).not.toHaveAttribute('data-selected')
    expect(posted(form)).toEqual([])
  })

  it('a box first drawn by the script calls nothing, and clicks as before', async () => {
    const seen = vi.fn()
    render(
      <Checkbox name="news" defaultSelected onChange={seen}>
        Send me news
      </Checkbox>,
    )
    expect(seen).not.toHaveBeenCalled()
    await userEvent.click(screen.getByText('Send me news'))
    expect(seen.mock.calls).toEqual([[false]])
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })

  it('a box whose state a React Aria part gives keeps it', () => {
    render(
      <CheckboxFieldContext.Provider value={{ isSelected: true }}>
        <Checkbox>Row 1</Checkbox>
      </CheckboxFieldContext.Provider>,
    )
    expect(screen.getByRole('checkbox')).toBeChecked()
  })

  it('the app’s inputRef still reaches the input', () => {
    const box = createRef<HTMLInputElement>()
    const toggle = createRef<HTMLInputElement>()
    const radio = createRef<HTMLInputElement>()
    render(
      <>
        <Checkbox inputRef={box}>Box</Checkbox>
        <Switch inputRef={toggle}>Toggle</Switch>
        <RadioGroup label="One" defaultValue="a">
          <Radio value="a" inputRef={radio}>
            A
          </Radio>
        </RadioGroup>
      </>,
    )
    expect(box.current?.type).toBe('checkbox')
    expect(toggle.current?.getAttribute('role')).toBe('switch')
    expect(radio.current?.type).toBe('radio')
  })
})

/*
  A file input's files can't be set in jsdom: the test gives the input its own `files`, and a small
  DataTransfer stands in, so the part's write after the script lands where the test can read it.
*/
class FakeTransfer {
  private list: File[] = []
  items = { add: (file: File) => void this.list.push(file) }
  get files() {
    return this.list
  }
}
const giveFiles = (input: HTMLInputElement, files: File[]) =>
  Object.defineProperty(input, 'files', { value: files, writable: true, configurable: true })

describe('FileUpload with a name, before the script', () => {
  afterEach(() => vi.unstubAllGlobals())
  const cv = () => new File(['%PDF-1.7'], 'cv.pdf', { type: 'application/pdf' })
  const field = (
    <FileUpload label="Your CV" name="cv" accept={['application/pdf']} isRequired description="A PDF" />
  )

  it('the server sends the browser’s own file input, labelled, and no drop zone', () => {
    const html = document.createElement('div')
    html.innerHTML = renderToString(<form>{field}</form>)
    const inputs = html.querySelectorAll<HTMLInputElement>('input[type=file]')
    expect(inputs).toHaveLength(1)
    const input = inputs[0]!
    expect(input.name).toBe('cv')
    expect(input.hidden).toBe(false)
    expect(input.required).toBe(true)
    expect(input.accept).toBe('application/pdf')
    expect(input.tabIndex).toBe(0)
    const label = html.querySelector(`#${CSS.escape(input.getAttribute('aria-labelledby')!)}`)
    expect(label?.textContent).toContain('Your CV')
    expect(html.querySelector(`#${CSS.escape(input.getAttribute('aria-describedby')!)}`)?.textContent).toBe(
      'A PDF',
    )
    expect(html.querySelector('[data-slot=file-upload-drop]')).toBeNull()
    expect(html.innerHTML).not.toMatch(/style=/)
  })

  it('a file picked before the script is kept, and the same input hides behind the drop zone', async () => {
    vi.stubGlobal('DataTransfer', FakeTransfer)
    let before: HTMLInputElement | null = null
    const file = cv()
    const form = await beforeScript(field, (f) => {
      before = f.querySelector<HTMLInputElement>('input[name=cv]')
      giveFiles(before!, [file])
    })
    const input = form.querySelector<HTMLInputElement>('input[name=cv]')!
    expect(input).toBe(before)
    expect(input.hidden).toBe(true)
    expect(input.tabIndex).toBe(-1)
    expect(form.querySelector('[data-slot=file-upload-drop]')).not.toBeNull()
    expect(form.querySelector('[data-slot=file-upload-item]')?.textContent).toContain('cv.pdf')
    expect([...(input.files as unknown as File[])]).toEqual([file])
    expect(form.querySelectorAll('input[type=file][name=cv]')).toHaveLength(1)
  })

  it('a file of the wrong type picked before the script is refused and no longer posts', async () => {
    vi.stubGlobal('DataTransfer', FakeTransfer)
    const photo = new File(['x'], 'me.png', { type: 'image/png' })
    const form = await beforeScript(field, (f) => giveFiles(f.querySelector('input[name=cv]')!, [photo]))
    expect(form.querySelector('[data-slot=file-upload-refused]')?.textContent).toContain('me.png')
    expect(form.querySelector('[data-slot=file-upload-item]')).toBeNull()
    expect([...(form.querySelector<HTMLInputElement>('input[name=cv]')!.files as unknown as File[])]).toEqual(
      [],
    )
  })

  it('without a name nothing changes: the drop zone from the start, nothing named to post', () => {
    const html = document.createElement('div')
    html.innerHTML = renderToString(<FileUpload label="Photos" />)
    expect(html.querySelector('[data-slot=file-upload-drop]')).not.toBeNull()
    // React Aria's FileTrigger keeps its own unnamed input for the picker
    expect(html.querySelectorAll('input[type=file][name]')).toHaveLength(0)
  })
})

describe('Slider and RangeSlider post under a name', () => {
  it('Slider posts its value, with or without the script', async () => {
    const ui = <Slider label="Bookings" name="bookings" minValue={0} maxValue={500} defaultValue={300} />
    expect(renderToString(<form>{ui}</form>)).toMatch(/name="bookings"/)
    const form = await beforeScript(ui, () => {})
    expect(posted(form)).toEqual(['bookings=300'])
  })

  it('RangeSlider posts both values, the lower first', async () => {
    const form = await beforeScript(
      <RangeSlider label="Price" name="price" minValue={0} maxValue={100} defaultValue={[10, 40]} />,
      () => {},
    )
    expect(posted(form)).toEqual(['price=10', 'price=40'])
  })
})
