import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Toolbar, ToolbarSeparator } from './Toolbar.js'
import { ToolbarAction } from './ToolbarAction.js'

const meta = { title: 'Foundations/Toolbar More menu', component: Toolbar } satisfies Meta<typeof Toolbar>
export default meta
type Story = StoryObj<typeof meta>

const glyph = (d: string) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d={d} />
  </svg>
)
const icons = {
  undo: glyph('M5.5 4 2.5 7l3 3M2.5 7h7a4 4 0 0 1 0 8h-2'),
  redo: glyph('M10.5 4l3 3-3 3M13.5 7h-7a4 4 0 0 0 0 8h2'),
  bold: glyph('M4.5 3h4.5a2.5 2.5 0 0 1 0 5H4.5zM4.5 8h5a2.5 2.5 0 0 1 0 5h-5z'),
  italic: glyph('M10 3H6.5M9.5 13H6M9 3 7 13'),
  underline: glyph('M4.5 3v4.5a3.5 3.5 0 0 0 7 0V3M3.5 14h9'),
  link: glyph(
    'M7 9a3 3 0 0 0 4.2 0l2-2a3 3 0 0 0-4.2-4.2l-.5.5M9 7a3 3 0 0 0-4.2 0l-2 2a3 3 0 0 0 4.2 4.2l.5-.5',
  ),
  list: glyph('M6 4h7M6 8h7M6 12h7M3 4h.01M3 8h.01M3 12h.01'),
}

function Editor() {
  const [marks, setMarks] = useState<string[]>(['bold'])
  const flip = (id: string) => setMarks((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]))
  return (
    <Toolbar aria-label="Text" overflow="menu" className="rounded-box border border-line p-1">
      <ToolbarAction id="undo" label="Undo" icon={icons.undo} />
      <ToolbarAction id="redo" label="Redo" icon={icons.redo} />
      <ToolbarSeparator />
      {(['bold', 'italic', 'underline'] as const).map((id) => (
        <ToolbarAction
          key={id}
          id={id}
          label={id[0]!.toUpperCase() + id.slice(1)}
          icon={icons[id]}
          isSelected={marks.includes(id)}
          onAction={() => flip(id)}
        />
      ))}
      <ToolbarSeparator />
      <ToolbarAction id="link" label="Add a link" icon={icons.link} />
      <ToolbarAction id="list" label="Bulleted list" icon={icons.list} />
      <ToolbarAction id="publish" label="Publish" keep />
    </Toolbar>
  )
}

export const MoreMenu: Story = {
  name: 'More menu',
  render: () => (
    <div className="grid gap-6">
      {[600, 360, 240].map((width) => (
        <div key={width} className="min-w-0" style={{ maxWidth: width }}>
          <p className="mb-2 text-small text-muted">{width}px</p>
          <Editor />
        </div>
      ))}
    </div>
  ),
}
