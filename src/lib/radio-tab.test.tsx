import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { tabStopBeforeScript } from './radio-tab.js'

const label = (children: React.ReactNode[]) =>
  renderToString(tabStopBeforeScript(false)!({ className: 'row', children }))

describe('tabStopBeforeScript', () => {
  it('drops the tabindex of the input React Aria nests in the label, and keeps the rest', () => {
    const html = label([
      <span key={undefined}>
        <input type="radio" tabIndex={-1} name="n" value="a" readOnly />
      </span>,
      'Small',
    ])
    expect(html).toBe(
      '<label class="row"><span><input type="radio" readOnly="" name="n" value="a"/></span>Small</label>',
    )
  })

  it('leaves a label alone when the input is not where React Aria puts it', () => {
    const html = label([<b key={undefined}>no input</b>, 'Small'])
    expect(html).toBe('<label class="row"><b>no input</b>Small</label>')
  })

  it('gives React Aria back its own label once the script runs', () => {
    expect(tabStopBeforeScript(true)).toBeUndefined()
  })
})
