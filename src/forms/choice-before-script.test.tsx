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
import { Radio, RadioGroup } from './Radio.js'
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
