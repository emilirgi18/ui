import type { Meta, StoryObj } from '@storybook/react-vite'
import { SettingsSection } from '../forms/SettingsSection.js'
import { AvatarField } from './AvatarField.js'
import { ConfirmDelete } from './ConfirmDelete.js'
import { OnboardingChecklist, type OnboardingStep } from './OnboardingChecklist.js'
import { PasswordChangeForm } from './PasswordChangeForm.js'
import { RecoveryCodes } from './RecoveryCodes.js'
import { SessionList, type Session } from './SessionList.js'

const meta = {
  title: 'Account/Onboarding and security',
  component: OnboardingChecklist,
} satisfies Meta<typeof OnboardingChecklist>
export default meta
type Story = StoryObj<typeof meta>

const steps: OnboardingStep[] = [
  { id: 'shop', title: 'Connect your shop', done: true, href: '#' },
  {
    id: 'stock',
    title: 'Add your stock',
    description: 'Import a CSV or add items one by one.',
    done: true,
    href: '#',
  },
  {
    id: 'team',
    title: 'Invite your team',
    description: 'Give each person a role.',
    done: false,
    href: '#',
    actionLabel: 'Invite people',
  },
  { id: 'pay', title: 'Set up payouts', done: false, href: '#', actionLabel: 'Add a bank account' },
  { id: 'order', title: 'Take your first order', done: false, href: '#', actionLabel: 'Open the till' },
]

/** Two of five done: a count, a bar, and a link for each open step. */
export const Onboarding: Story = {
  args: { steps, dismissAction: '#' },
  render: (args) => (
    <div className="max-w-2xl">
      <OnboardingChecklist {...args} />
    </div>
  ),
}

/** Every step done: the app's words. */
export const OnboardingComplete: Story = {
  args: {
    steps: steps.map((s) => ({ ...s, done: true })),
    complete: 'You’re all set. Ladu is ready for your first order.',
    dismissAction: '#',
  },
  render: (args) => (
    <div className="max-w-2xl">
      <OnboardingChecklist {...args} />
    </div>
  ),
}

const sessions: Session[] = [
  {
    id: 's1',
    device: 'Firefox on Linux',
    place: 'Tartu, Estonia',
    lastActive: '2027-03-12T09:00:00Z',
    current: true,
  },
  { id: 's2', device: 'Safari on iPhone', place: 'Pärnu, Estonia', lastActive: '2027-03-11T22:30:00Z' },
  { id: 's3', device: 'Chrome on Windows', place: 'Viljandi, Estonia', lastActive: '2027-02-28T14:05:00Z' },
]

/** A security page: profile photo, password, recovery codes, where you're signed in, and deleting the account. */
export const SecurityPage: Story = {
  args: { steps },
  render: () => (
    <div className="flex max-w-3xl flex-col gap-10">
      <SettingsSection id="photo" title="Profile photo">
        <form action="#" className="flex flex-col gap-4">
          <AvatarField name="Mari Tamm" removable hint="JPG or PNG, up to 5 MB." />
        </form>
      </SettingsSection>
      <SettingsSection id="password" title="Password" description="Use at least 12 characters.">
        <PasswordChangeForm
          action="#"
          email="mari@ladu.example"
          rules={[
            { label: 'At least 12 characters', minLength: 12 },
            { label: 'A number', has: 'number' },
          ]}
        />
      </SettingsSection>
      <SettingsSection
        id="codes"
        title="Recovery codes"
        description="Sign in with one of these if you lose your phone."
      >
        <RecoveryCodes
          codes={[
            'a1b2-c3d4',
            'e5f6-g7h8',
            'i9j0-k1l2',
            'm3n4-o5p6',
            'q7r8-s9t0',
            'u1v2-w3x4',
            'y5z6-a7b8',
            'c9d0-e1f2',
          ]}
          fileName="ladu-recovery-codes.txt"
          fileHeading="Ladu recovery codes for mari@ladu.example"
        />
      </SettingsSection>
      <SettingsSection id="sessions" title="Where you’re signed in">
        <SessionList sessions={sessions} action="#" timeZone="Europe/Tallinn" />
      </SettingsSection>
      <SettingsSection id="delete" title="Delete account" description="This can’t be undone.">
        <ConfirmDelete action="#" word="mari@ladu.example">
          Your shop, its stock and every order go, and your team loses access. Invoices stay with your
          accountant’s copies only.
        </ConfirmDelete>
      </SettingsSection>
    </div>
  ),
}

/** The delete panel open, as after a failed post. */
export const ConfirmDeleteOpen: Story = {
  args: { steps },
  render: () => (
    <div className="max-w-xl">
      <ConfirmDelete
        action="#"
        word="Savi Studio"
        labels={{ open: 'Delete workspace' }}
        open
        tone="danger"
        message="That name doesn’t match. Type it as shown."
      >
        Every order and invoice in Savi Studio goes.
      </ConfirmDelete>
    </div>
  ),
}
