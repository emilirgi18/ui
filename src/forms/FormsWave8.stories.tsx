import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useState } from 'react'
import { Button } from '../foundations/Button.js'
import { ColorField } from './ColorField.js'
import { FileUpload, type FileStatus } from './FileUpload.js'
import { TagInput } from './TagInput.js'

const meta = {
  title: 'Forms/FileUpload, TagInput, ColorField',
  component: FileUpload,
} satisfies Meta<typeof FileUpload>
export default meta
type Story = StoryObj<typeof meta>

const sample = (name: string, size: number, type: string) =>
  new File([new Uint8Array(size)], name, { type, lastModified: 1 })

/** A 16px chequered PNG, so the thumbnail has something to show. */
const photo = (name: string) =>
  new File(
    [
      Uint8Array.from(
        atob(
          'iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAIAAACQkWg2AAAAJUlEQVR4nGM4kqQLRx8eXYAjXOIMg1ADMYqQxQejhkEYrCMxHgAgCPqQI9Uw7gAAAABJRU5ErkJggg==',
        ),
        (c) => c.charCodeAt(0),
      ),
    ],
    name,
    {
      type: 'image/png',
      lastModified: 1,
    },
  )

/** The app's own upload, pretended: each new file climbs to 100%, the second one fails. */
function SentAtOnce() {
  const [files, setFiles] = useState<File[]>([
    sample('floor-plan.pdf', 2_400_000, 'application/pdf'),
    sample('menu-draft.docx', 38_000, 'application/msword'),
  ])
  const [progress, setProgress] = useState(35)
  useEffect(() => {
    const timer = setInterval(() => setProgress((p) => (p >= 100 ? 100 : p + 5)), 400)
    return () => clearInterval(timer)
  }, [])
  const status = (file: File): FileStatus =>
    file.name === 'menu-draft.docx' ? { error: 'The server refused it. Try again.' } : { progress }
  return (
    <FileUpload
      label="Documents"
      description="Sent as soon as you add them"
      multiple
      value={files}
      onChange={setFiles}
      status={status}
    />
  )
}

export const FileUploads: Story = {
  name: 'FileUpload',
  render: () => (
    <div className="grid max-w-lg gap-8">
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault()
        }}
      >
        <FileUpload
          label="Floor plans"
          description="PDF or Word, up to 5 MB each, at most 3"
          name="plans"
          multiple
          accept={['application/pdf', '.docx']}
          maxSize={5_000_000}
          maxFiles={3}
          isRequired
        />
        <div>
          <Button type="submit">Send the plans</Button>
        </div>
      </form>
      <FileUpload
        label="Shop photos"
        multiple
        previews
        accept={['image/*']}
        defaultValue={[photo('counter.png'), photo('window.png')]}
      />
      <SentAtOnce />
      <FileUpload label="CV" isInvalid errorMessage="Add your CV to apply" />
      <FileUpload label="Contract" isDisabled />
    </div>
  ),
}

export const TagInputs: Story = {
  name: 'TagInput',
  render: () => (
    <div className="grid max-w-lg gap-8">
      <TagInput
        label="Skills"
        description="Press Enter or a comma after each"
        defaultValue={['wheel throwing', 'glazing']}
        maxTags={5}
        name="skills"
      />
      <TagInput
        label="Delivery towns"
        suggestions={['Tallinn', 'Tartu', 'Pärnu', 'Narva', 'Viljandi', 'Kärdla', 'Haapsalu']}
        defaultValue={['Tartu']}
        placeholder="Start typing a town"
      />
      <TagInput
        label="Invite by email"
        validate={(t) => (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t) ? true : `${t} is not an email address`)}
        defaultValue={['kadri@savi.example']}
      />
      <TagInput label="Labels" isInvalid errorMessage="Add at least one label" isRequired />
      <TagInput label="Archived labels" defaultValue={['winter', 'sale']} isDisabled />
    </div>
  ),
}

export const ColorFields: Story = {
  name: 'ColorField',
  render: () => (
    <div className="grid max-w-sm gap-8">
      <ColorField
        label="Brand colour"
        description="Used for buttons and links"
        defaultValue="#1f6feb"
        name="brand"
        swatches={[
          { color: '#1f6feb', label: 'Harbour blue' },
          { color: '#1a7f37', label: 'Moss' },
          { color: '#cf222e', label: 'Brick' },
          { color: '#9a6700', label: 'Amber' },
          { color: '#24292f', label: 'Slate' },
        ]}
      />
      <ColorField label="Accent" />
      <ColorField
        label="Badge colour"
        defaultValue="nope"
        isInvalid
        errorMessage="Enter a colour like #1f6feb"
      />
      <ColorField label="Locked colour" defaultValue="#24292f" isDisabled />
    </div>
  ),
}
