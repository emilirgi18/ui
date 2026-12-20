import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { TextField } from '../forms/TextField.js'
import { Heading } from '../foundations/Typography.js'
import { ProgressList, ProgressListItem } from './ProgressList.js'
import { Wizard, WizardButtons, WizardPanel, WizardPanels, WizardStep, WizardStepList } from './Wizard.js'

const meta = { title: 'Navigation/Wizard, ProgressList', component: Wizard } satisfies Meta<typeof Wizard>
export default meta
type Story = StoryObj<typeof meta>

function OpenAShop() {
  const [sent, setSent] = useState('')
  return (
    <form
      className="grid max-w-2xl gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        setSent([...new FormData(e.currentTarget).keys()].join(', '))
      }}
    >
      <Wizard aria-label="Open a shop">
        <WizardStepList>
          <WizardStep id="shop">Your shop</WizardStep>
          <WizardStep id="pay">Payments</WizardStep>
          <WizardStep id="ship">Delivery</WizardStep>
          <WizardStep id="review">Review</WizardStep>
        </WizardStepList>
        <WizardPanels>
          <WizardPanel id="shop" className="grid gap-4">
            <Heading level={2}>Your shop</Heading>
            <TextField label="Shop name" name="shop" defaultValue="Savi pottery" />
            <TextField label="Town" name="town" defaultValue="Tartu" />
          </WizardPanel>
          <WizardPanel id="pay" className="grid gap-4">
            <Heading level={2}>Payments</Heading>
            <TextField label="Account holder" name="holder" defaultValue="Kadri Lepp" />
          </WizardPanel>
          <WizardPanel id="ship" className="grid gap-4">
            <Heading level={2}>Delivery</Heading>
            <TextField label="Pickup point" name="pickup" defaultValue="Kalamaja" />
          </WizardPanel>
          <WizardPanel id="review" className="grid gap-4">
            <Heading level={2}>Review</Heading>
            <p className="text-body text-muted">Every step's fields post together when you open the shop.</p>
          </WizardPanel>
        </WizardPanels>
        <WizardButtons
          finishLabel="Open the shop"
          onNext={() => new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 300))}
        />
      </Wizard>
      {sent ? <p className="text-small text-muted">Posted: {sent}</p> : null}
    </form>
  )
}

export const Wizards: Story = { name: 'Wizard', render: () => <OpenAShop /> }

export const Lists: Story = {
  name: 'ProgressList',
  render: () => (
    <div className="grid max-w-3xl gap-10">
      <ProgressList aria-label="Order 1042" currentStep="packed">
        <ProgressListItem id="placed" title="Order placed" time="Mon 10:24" />
        <ProgressListItem id="paid" title="Paid" description="By card" time="Mon 10:25" />
        <ProgressListItem id="packed" title="Packed" description="At the Kalamaja shop" />
        <ProgressListItem id="sent" title="On its way" />
        <ProgressListItem id="delivered" title="Delivered" />
      </ProgressList>
      <ProgressList aria-label="Application" currentStep="review" orientation="horizontal">
        <ProgressListItem id="sent" title="Sent" time="12 Dec" />
        <ProgressListItem id="review" title="In review" />
        <ProgressListItem id="answer" title="Answer" />
      </ProgressList>
    </div>
  ),
}
