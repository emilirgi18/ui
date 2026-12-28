import { act, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { TextField } from '../forms/TextField.js'
import { expectNoAxeViolations } from '../test/axe.js'
import { ProgressList, ProgressListItem } from './ProgressList.js'
import {
  Wizard,
  WizardButtons,
  WizardPanel,
  WizardPanels,
  WizardStep,
  WizardStepList,
  type WizardButtonsProps,
} from './Wizard.js'

function Setup(props: Partial<WizardButtonsProps> & { completedSteps?: string[]; incomplete?: boolean }) {
  const { completedSteps, incomplete, ...buttons } = props
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        buttons.onFinish?.()
      }}
      data-testid="form"
    >
      <Wizard
        aria-label="Open a shop"
        completedSteps={completedSteps}
        allowsSelectingIncompleteSteps={incomplete}
      >
        <WizardStepList>
          <WizardStep id="shop">Shop</WizardStep>
          <WizardStep id="pay">Payments</WizardStep>
          <WizardStep id="done">Review</WizardStep>
        </WizardStepList>
        <WizardPanels>
          <WizardPanel id="shop">
            <h2>Your shop</h2>
            <TextField label="Shop name" name="shop" defaultValue="Savi" />
          </WizardPanel>
          <WizardPanel id="pay">
            <h2>Payments</h2>
            <TextField label="Account" name="account" defaultValue="EE00" />
          </WizardPanel>
          <WizardPanel id="done">
            <h2>Review</h2>
          </WizardPanel>
        </WizardPanels>
        <WizardButtons {...buttons} onFinish={undefined} />
      </Wizard>
    </form>
  )
}

const step = (name: RegExp) => screen.getByRole('tab', { name })

describe('Wizard', () => {
  it('locks the steps after the next one and marks the current step', () => {
    render(<Setup />)
    expect(step(/Shop/)).toHaveAttribute('aria-current', 'step')
    expect(step(/Payments/)).toHaveAttribute('aria-disabled', 'true')
    expect(step(/Review/)).toHaveAttribute('aria-disabled', 'true')
    expect(step(/Payments/)).toHaveAccessibleName('Not completed Payments')
    expect(screen.queryByRole('button', { name: 'Previous' })).not.toBeInTheDocument()
  })

  it('moves on with Next, marks the step done and focuses the new heading', async () => {
    const user = userEvent.setup()
    render(<Setup />)
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(step(/Payments/)).toHaveAttribute('aria-current', 'step')
    expect(step(/Shop/)).toHaveAccessibleName('Completed Shop')
    expect(screen.getByRole('heading', { name: 'Payments' })).toHaveFocus()
    expect(screen.getByText('Step 2 of 3: Payments')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Previous' }))
    expect(step(/Shop/)).toHaveAttribute('aria-current', 'step')
    expect(step(/Payments/)).not.toHaveAttribute('aria-disabled')
  })

  it('focuses the new panel itself when it has no heading', async () => {
    const user = userEvent.setup()
    render(
      <Wizard aria-label="Open a shop">
        <WizardStepList>
          <WizardStep id="shop">Shop</WizardStep>
          <WizardStep id="pay">Payments</WizardStep>
        </WizardStepList>
        <WizardPanels>
          <WizardPanel id="shop">
            <TextField label="Shop name" name="shop" />
          </WizardPanel>
          <WizardPanel id="pay" data-testid="pay">
            <TextField label="Account" name="account" />
          </WizardPanel>
        </WizardPanels>
        <WizardButtons />
      </Wizard>,
    )
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByTestId('pay')).toHaveFocus()
    expect(screen.getByTestId('pay')).toHaveAttribute('tabindex', '-1')
  })

  it('stays when onNext refuses, and moves once it accepts, even after waiting', async () => {
    const user = userEvent.setup()
    let accept = false
    const onNext = vi.fn(async () => accept)
    render(<Setup onNext={onNext} />)
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(onNext).toHaveBeenCalledWith('shop')
    expect(step(/Shop/)).toHaveAttribute('aria-current', 'step')
    accept = true
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(step(/Payments/)).toHaveAttribute('aria-current', 'step')
  })

  it("keeps every step's fields in the form and submits on the last step", async () => {
    const user = userEvent.setup()
    const submitted = vi.fn()
    function Finish() {
      const [data, setData] = useState<string>('')
      return (
        <>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              setData(JSON.stringify([...new FormData(e.currentTarget).entries()]))
              submitted()
            }}
          >
            <Wizard aria-label="Open a shop">
              <WizardStepList>
                <WizardStep id="shop">Shop</WizardStep>
                <WizardStep id="pay">Payments</WizardStep>
              </WizardStepList>
              <WizardPanels>
                <WizardPanel id="shop">
                  <TextField label="Shop name" name="shop" defaultValue="Savi" />
                </WizardPanel>
                <WizardPanel id="pay">
                  <TextField label="Account" name="account" defaultValue="EE00" />
                </WizardPanel>
              </WizardPanels>
              <WizardButtons finishLabel="Open the shop" />
            </Wizard>
          </form>
          <output>{data}</output>
        </>
      )
    }
    render(<Finish />)
    const panels = document.querySelectorAll('[data-slot="wizard-panel"]')
    expect(panels).toHaveLength(2)
    expect(panels[1]).toHaveAttribute('inert')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('button', { name: 'Open the shop' }))
    expect(submitted).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status')).toHaveTextContent('[["shop","Savi"],["account","EE00"]]')
  })

  it('calls onFinish on the last step instead of submitting', async () => {
    const user = userEvent.setup()
    const onFinish = vi.fn()
    render(
      <Wizard aria-label="Survey" defaultSelectedStep="b" allowsSelectingIncompleteSteps>
        <WizardStepList>
          <WizardStep id="a">One</WizardStep>
          <WizardStep id="b">Two</WizardStep>
        </WizardStepList>
        <WizardPanels>
          <WizardPanel id="a">One</WizardPanel>
          <WizardPanel id="b">Two</WizardPanel>
        </WizardPanels>
        <WizardButtons onFinish={onFinish} />
      </Wizard>,
    )
    await user.click(screen.getByRole('button', { name: 'Finish' }))
    expect(onFinish).toHaveBeenCalledTimes(1)
  })

  it('lets the app mark steps done, and opens any step with allowsSelectingIncompleteSteps', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Setup completedSteps={['shop', 'pay']} />)
    expect(step(/Review/)).not.toHaveAttribute('aria-disabled')
    await user.click(step(/Review/))
    expect(step(/Review/)).toHaveAttribute('aria-current', 'step')
    unmount()
    render(<Setup incomplete />)
    await user.click(step(/Review/))
    expect(step(/Review/)).toHaveAttribute('aria-current', 'step')
  })

  it('folds the steps behind one line that opens them', async () => {
    const user = userEvent.setup()
    render(<Setup />)
    const fold = screen.getByRole('button', { name: 'Step 1 of 3: Shop' })
    expect(fold).toHaveAttribute('aria-expanded', 'false')
    await user.click(fold)
    expect(fold).toHaveAttribute('aria-expanded', 'true')
    expect(document.getElementById(fold.getAttribute('aria-controls')!)).toContainElement(
      screen.getByRole('tablist'),
    )
  })

  it('passes axe', async () => {
    const { container } = render(<Setup />)
    await expectNoAxeViolations(container)
  })
})

describe('ProgressList', () => {
  function Order({ current }: { current: string }) {
    return (
      <ProgressList aria-label="Order 1042" currentStep={current}>
        <ProgressListItem id="placed" title="Order placed" time="10:24" />
        <ProgressListItem id="packed" title="Packed" description="At the Kalamaja shop" />
        <ProgressListItem id="sent" title="On its way" />
      </ProgressList>
    )
  }

  it('reads the steps before the current one as completed and marks the current one', () => {
    render(<Order current="packed" />)
    const list = screen.getByRole('list', { name: 'Order 1042' })
    const items = within(list).getAllByRole('listitem')
    expect(items.map((li) => li.getAttribute('aria-current'))).toEqual([null, 'step', null])
    expect(within(items[0]!).getByRole('img')).toHaveAccessibleName('Completed Order placed 10:24')
    expect(within(items[1]!).getByRole('img').getAttribute('aria-labelledby')).toBeTruthy()
    expect(items[0]).toHaveAttribute('data-completed')
    expect(items[2]).not.toHaveAttribute('data-completed')
  })

  it('passes axe', async () => {
    let container!: HTMLElement
    await act(async () => {
      container = render(<Order current="sent" />).container
    })
    await expectNoAxeViolations(container)
  })
})
