import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState, type FormEvent } from 'react'
import { SettingsCard } from '../data/SettingsCard.js'
import { Button } from '../foundations/Button.js'
import { AppHeader } from '../navigation/AppHeader.js'
import { AppShell } from '../navigation/AppShell.js'
import { BottomNav } from '../navigation/BottomNav.js'
import { PageHeader } from '../navigation/PageHeader.js'
import { SideNav } from '../navigation/SideNav.js'
import { SaveBar } from './SaveBar.js'
import { SettingsSection } from './SettingsSection.js'
import { Switch } from './Switch.js'
import { TextField } from './TextField.js'

const meta = { title: 'Forms/Settings page', component: SettingsSection } satisfies Meta<
  typeof SettingsSection
>
export default meta
type Story = StoryObj<typeof meta>

const saved = { name: 'Komune', email: 'orders@komune.example', city: 'Tallinn' }

function SettingsPage() {
  const [values, setValues] = useState(saved)
  const [stored, setStored] = useState(saved)
  const [saving, setSaving] = useState(false)
  const dirty = (Object.keys(values) as (keyof typeof saved)[]).some((k) => values[k] !== stored[k])
  const field = (key: keyof typeof saved) => ({
    value: values[key],
    onChange: (value: string) => setValues({ ...values, [key]: value }),
  })
  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    setSaving(true)
    setTimeout(() => {
      setStored(values)
      setSaving(false)
    }, 900)
  }
  return (
    <div className="flex flex-col gap-10 px-4 py-8 lg:px-8">
      <PageHeader title="Settings" description="The workshop's details, as clients see them." />
      <form id="settings" onSubmit={onSubmit} className="flex flex-col">
        <SettingsSection id="workshop" title="Workshop" description="Shown on orders and invoices.">
          <TextField label="Name" {...field('name')} />
          <TextField label="City" {...field('city')} />
        </SettingsSection>
        <SettingsSection id="contact" title="Contact" description="Where clients write to you.">
          <TextField label="Email for orders" type="email" {...field('email')} />
        </SettingsSection>
        <SettingsSection id="notices" title="Notices" description="What we send you, and when.">
          <SettingsCard
            title="Weekly summary"
            description="Every Monday: last week's orders and invoices."
            control={<Switch defaultSelected aria-label="Weekly summary" />}
          />
          <SettingsCard
            tone="danger"
            title="Delete the workshop"
            description="Removes every order, invoice and client for good."
            control={
              <Button size="sm" variant="secondary">
                Delete the workshop
              </Button>
            }
          />
        </SettingsSection>
      </form>
      <SaveBar dirty={dirty} formId="settings" isSaving={saving} onDiscard={() => setValues(stored)} />
    </div>
  )
}

export const Page: Story = {
  args: { id: 'x', title: '' },
  render: () => <SettingsPage />,
}

const icon = (d: string) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
    <path d={d} />
  </svg>
)

export const InTheAppFrame: Story = {
  name: 'In the app frame',
  parameters: { layout: 'fullscreen', sideBySide: false },
  args: { id: 'x', title: '' },
  render: () => (
    <AppShell
      collapsible
      header={<AppHeader brand={{ name: 'Komune', href: '#home' }} />}
      nav={
        <SideNav
          currentHref="#settings"
          items={[
            { id: 'home', label: 'Home', href: '#home', icon: icon('M3 9.5 10 4l7 5.5V16H3z') },
            {
              id: 'settings',
              label: 'Settings',
              href: '#settings',
              icon: icon('M10 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'),
            },
          ]}
        />
      }
      bottomNav={
        <BottomNav
          currentHref="#settings"
          items={[
            { id: 'home', label: 'Home', href: '#home', icon: icon('M3 9.5 10 4l7 5.5V16H3z') },
            {
              id: 'settings',
              label: 'Settings',
              href: '#settings',
              icon: icon('M10 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z'),
            },
          ]}
        />
      }
    >
      <SettingsPage />
    </AppShell>
  ),
}
