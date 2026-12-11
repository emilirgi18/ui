import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../foundations/Button.js'
import { Checkbox, CheckboxGroup } from '../forms/Checkbox.js'
import { TextField } from '../forms/TextField.js'
import { Dialog, DialogFooter, DialogTrigger, Drawer } from './Dialog.js'

const meta = { title: 'Overlays/Dialog and Drawer', component: Dialog } satisfies Meta<typeof Dialog>
export default meta
type Story = StoryObj<typeof meta>

export const DialogOpen: Story = {
  args: { title: '', children: null },
  render: () => (
    <DialogTrigger defaultOpen>
      <Button variant="secondary">Rename</Button>
      <Dialog title="Rename project">
        {({ close }) => (
          <>
            <TextField label="Name" defaultValue="Atlas" description="Shown to everyone on the team." />
            <DialogFooter>
              <Button variant="ghost" onPress={close}>
                Cancel
              </Button>
              <Button onPress={close}>Save name</Button>
            </DialogFooter>
          </>
        )}
      </Dialog>
    </DialogTrigger>
  ),
}

export const ConfirmOpen: Story = {
  args: { title: '', children: null },
  render: () => (
    <DialogTrigger defaultOpen>
      <Button variant="danger">Delete project</Button>
      <Dialog title="Delete Atlas?" role="alertdialog" size="sm">
        {({ close }) => (
          <>
            <p className="text-muted">Its 14 files and their history go too. This cannot be undone.</p>
            <DialogFooter>
              <Button variant="ghost" onPress={close}>
                Keep it
              </Button>
              <Button variant="danger" onPress={close}>
                Delete project
              </Button>
            </DialogFooter>
          </>
        )}
      </Dialog>
    </DialogTrigger>
  ),
}

export const DrawerOpen: Story = {
  args: { title: '', children: null },
  render: () => (
    <DialogTrigger defaultOpen>
      <Button variant="secondary">Filters</Button>
      <Drawer
        title="Filters"
        footer={({ close }) => (
          <>
            <Button variant="ghost" onPress={close}>
              Clear
            </Button>
            <Button onPress={close}>Show 24 results</Button>
          </>
        )}
      >
        <CheckboxGroup label="Status" defaultValue={['open']}>
          <Checkbox value="open">Open</Checkbox>
          <Checkbox value="review">In review</Checkbox>
          <Checkbox value="done">Done</Checkbox>
        </CheckboxGroup>
      </Drawer>
    </DialogTrigger>
  ),
}
