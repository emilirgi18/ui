import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { checkFiles, describeAccept, formatFileSize } from './file-rules.js'
import { FileUpload, type FileStatus } from './FileUpload.js'

const file = (name: string, size: number, type: string) =>
  new File([new Uint8Array(size)], name, { type, lastModified: 1 })

const pdf = file('brief.pdf', 2_400_000, 'application/pdf')
const docx = file(
  'notes.docx',
  12_000,
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
)
const big = file('scan.pdf', 12_000_000, 'application/pdf')
const exe = file('setup.exe', 500, 'application/x-msdownload')
const photo = file('shop.jpg', 80_000, 'image/jpeg')

/** FileTrigger's own input, which the Choose button opens. */
const picker = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>('input[type="file"]:not([name])')!

const setup = () => userEvent.setup({ applyAccept: false })

describe('checkFiles', () => {
  it('keeps what fits and says why the rest is refused', () => {
    const { kept, refused } = checkFiles([pdf, exe, big, docx, pdf], {
      accept: ['application/pdf', '.docx'],
      maxSize: 5_000_000,
      maxFiles: 2,
    })
    expect(kept).toEqual([pdf, docx])
    expect(refused.map((r) => [r.file.name, r.reason])).toEqual([
      ['setup.exe', 'type'],
      ['scan.pdf', 'size'],
      ['brief.pdf', 'duplicate'],
    ])
    expect(checkFiles([photo, docx], { maxFiles: 2, kept: [pdf] }).refused).toEqual([
      { file: docx, reason: 'count' },
    ])
  })

  it('matches accept as a file input does: types, wildcards and extensions, any case', () => {
    expect(checkFiles([photo], { accept: ['image/*'] }).kept).toEqual([photo])
    expect(checkFiles([file('A.PDF', 1, '')], { accept: ['.pdf'] }).kept).toHaveLength(1)
    expect(checkFiles([photo], { accept: ['IMAGE/JPEG'] }).kept).toHaveLength(1)
  })

  it('describes sizes and kinds in words', () => {
    expect(formatFileSize(3)).toBe('3 bytes')
    expect(formatFileSize(12_000)).toBe('12 kB')
    expect(formatFileSize(2_400_000)).toBe('2.4 MB')
    expect(formatFileSize(2_400_000, 'de-DE')).toBe('2,4 MB')
    expect(describeAccept(['application/pdf', '.docx'])).toBe('PDF or DOCX')
    expect(describeAccept(['application/pdf', 'application/msword'])).toBe('PDF or Word')
    expect(describeAccept(['image/*'])).toBe('image')
  })
})

describe('FileUpload', () => {
  afterEach(() => vi.restoreAllMocks())

  it('lists picked files with their size and refuses the rest in words', async () => {
    const user = setup()
    const onChange = vi.fn()
    const { container } = render(
      <FileUpload
        label="Documents"
        multiple
        accept={['application/pdf', '.docx']}
        maxSize={5_000_000}
        maxFiles={2}
        onChange={onChange}
      />,
    )
    expect(screen.getByRole('group', { name: 'Documents' })).toBeInTheDocument()
    expect(screen.getByText('Drop files here or')).toBeInTheDocument()
    await user.upload(picker(container), [pdf, exe, big])
    expect(onChange).toHaveBeenLastCalledWith([pdf])
    const list = container.querySelector('[data-slot="file-upload-list"]') as HTMLElement
    expect(within(list).getByText('brief.pdf')).toBeInTheDocument()
    expect(within(list).getByText('2.4 MB')).toBeInTheDocument()
    const refused = container.querySelector('[data-slot="file-upload-refused"]') as HTMLElement
    expect(refused).toHaveTextContent('setup.exe: Only PDF or DOCX files')
    expect(refused).toHaveTextContent('scan.pdf: Too large: 12 MB, the most is 5 MB')
    expect(container.querySelector('[data-slot="file-upload-live"]')).toHaveTextContent(
      '1 file added. setup.exe: Only PDF or DOCX files. scan.pdf: Too large: 12 MB, the most is 5 MB',
    )
    await user.upload(picker(container), [pdf, docx, photo])
    expect(onChange).toHaveBeenLastCalledWith([pdf, docx])
    const now = container.querySelector('[data-slot="file-upload-refused"]') as HTMLElement
    expect(now).toHaveTextContent('brief.pdf: Already added')
    expect(now).toHaveTextContent('shop.jpg: Only PDF or DOCX files')
  })

  it('stops at maxFiles in words', async () => {
    const user = setup()
    const { container } = render(<FileUpload label="Photos" multiple maxFiles={1} />)
    await user.upload(picker(container), [pdf, docx])
    expect(container.querySelector('[data-slot="file-upload-refused"]')).toHaveTextContent(
      'notes.docx: Only 1 file',
    )
  })

  it('keeps one file by default, replaced by the next pick', async () => {
    const user = setup()
    const { container } = render(<FileUpload label="CV" />)
    expect(screen.getByRole('button', { name: 'Choose a file' })).toBeInTheDocument()
    await user.upload(picker(container), pdf)
    await user.upload(picker(container), docx)
    const names = [...container.querySelectorAll('[data-slot="file-upload-item"]')].map(
      (li) => li.querySelector('span')?.textContent,
    )
    expect(names).toEqual(['notes.docx'])
  })

  it('removes a file and moves focus to the next file, then to Choose files', async () => {
    const user = setup()
    const onChange = vi.fn()
    const { container } = render(<FileUpload label="Documents" multiple onChange={onChange} />)
    await user.upload(picker(container), [pdf, docx])
    await user.click(screen.getByRole('button', { name: 'Remove brief.pdf' }))
    expect(onChange).toHaveBeenLastCalledWith([docx])
    expect(screen.getByRole('button', { name: 'Remove notes.docx' })).toHaveFocus()
    expect(container.querySelector('[data-slot="file-upload-live"]')).toHaveTextContent('brief.pdf removed')
    await user.keyboard('{Enter}')
    expect(onChange).toHaveBeenLastCalledWith([])
    expect(screen.getByRole('button', { name: 'Choose files' })).toHaveFocus()
  })

  it('follows a controlled value', async () => {
    const user = setup()
    function Controlled() {
      const [files, setFiles] = useState<File[]>([docx])
      return (
        <>
          <FileUpload label="Documents" multiple value={files} onChange={setFiles} />
          <p data-testid="count">{files.length}</p>
        </>
      )
    }
    const { container } = render(<Controlled />)
    expect(screen.getByText('notes.docx')).toBeInTheDocument()
    await user.upload(picker(container), pdf)
    expect(screen.getByTestId('count')).toHaveTextContent('2')
  })

  it('puts the kept files in a hidden input named for the form', async () => {
    const user = setup()
    const set = vi.fn()
    class FakeTransfer {
      list: File[] = []
      items = { add: (f: File) => this.list.push(f) }
      get files() {
        return this.list
      }
    }
    vi.stubGlobal('DataTransfer', FakeTransfer)
    const own = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'files')!
    vi.spyOn(HTMLInputElement.prototype, 'files', 'set').mockImplementation(function (
      this: HTMLInputElement,
      v,
    ) {
      if (this.name === 'docs') set(v)
      else own.set!.call(this, v)
    })
    const { container } = render(
      <form>
        <FileUpload label="Documents" name="docs" multiple />
      </form>,
    )
    const hidden = container.querySelector<HTMLInputElement>('input[name="docs"]')!
    expect(hidden).toHaveAttribute('hidden')
    expect(hidden).toHaveAttribute('multiple')
    await user.upload(picker(container), [pdf, docx])
    expect(set).toHaveBeenLastCalledWith([pdf, docx])
    vi.unstubAllGlobals()
  })

  it('blocks the submit while required and empty, says why and focuses Choose files', async () => {
    const onSubmit = vi.fn((e: { preventDefault(): void }) => e.preventDefault())
    render(
      <form onSubmit={onSubmit}>
        <FileUpload label="CV" name="cv" isRequired />
        <button type="submit">Send</button>
      </form>,
    )
    await act(async () => {
      screen.getByRole('button', { name: 'Send' }).closest('form')!.requestSubmit()
    })
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText('Add a file')).toBeInTheDocument()
    const choose = screen.getByRole('button', { name: 'Choose a file' })
    expect(choose).toHaveFocus()
    expect(choose).toHaveAccessibleDescription('Add a file')
  })

  it("shows the app's upload progress and errors beside each file", async () => {
    const user = setup()
    const status = (f: File): FileStatus | undefined =>
      f.name === 'brief.pdf' ? { progress: 40 } : { error: 'The server refused it' }
    const { container } = render(<FileUpload label="Documents" multiple status={status} />)
    await user.upload(picker(container), [pdf, docx])
    expect(screen.getByRole('progressbar', { name: 'Uploading brief.pdf' })).toHaveAttribute(
      'aria-valuenow',
      '40',
    )
    expect(screen.getByText('The server refused it')).toBeInTheDocument()
  })

  it('makes thumbnails for images only, freed on remove and when it leaves the page', async () => {
    const user = setup()
    let n = 0
    const create = vi.spyOn(URL, 'createObjectURL').mockImplementation(() => `blob:test/${++n}`)
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const { container, unmount } = render(<FileUpload label="Photos" multiple previews />)
    await user.upload(picker(container), [photo, pdf, file('wall.png', 9_000, 'image/png')])
    expect(create).toHaveBeenCalledTimes(2)
    const imgs = container.querySelectorAll('img[data-slot="file-upload-preview"]')
    expect([...imgs].map((i) => i.getAttribute('src'))).toEqual(['blob:test/1', 'blob:test/2'])
    expect(imgs[0]).toHaveAttribute('alt', '')
    await user.click(screen.getByRole('button', { name: 'Remove shop.jpg' }))
    expect(revoke).toHaveBeenCalledWith('blob:test/1')
    unmount()
    expect(revoke).toHaveBeenCalledWith('blob:test/2')
    expect(revoke).toHaveBeenCalledTimes(2)
  })

  it('makes no thumbnails without previews', async () => {
    const user = setup()
    const create = vi.spyOn(URL, 'createObjectURL')
    const { container } = render(<FileUpload label="Photos" multiple />)
    await user.upload(picker(container), [photo])
    expect(create).not.toHaveBeenCalled()
  })

  it('does nothing while disabled', async () => {
    const onChange = vi.fn()
    const { container } = render(<FileUpload label="Documents" isDisabled onChange={onChange} />)
    expect(screen.getByRole('button', { name: 'Choose a file' })).toBeDisabled()
    fireEvent.change(picker(container), { target: { files: [pdf] } })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('passes axe with files, an error and help', async () => {
    const user = setup()
    const { container } = render(
      <FileUpload
        label="Documents"
        description="PDF or Word, up to 5 MB"
        multiple
        isInvalid
        errorMessage="Add the signed contract"
        status={() => ({ progress: 20 })}
      />,
    )
    await user.upload(picker(container), [pdf])
    expect(screen.getByRole('button', { name: 'Choose files' })).toHaveAccessibleDescription(
      'PDF or Word, up to 5 MB Add the signed contract',
    )
    await expectNoAxeViolations(container)
  })
})
