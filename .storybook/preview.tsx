import type { Decorator, Preview } from '@storybook/react-vite'
import './preview.css'

type Theme = 'light' | 'dark' | 'side'

/** Light, dark, or both side by side (the `.dark` class switches the role colours inside it). */
const withTheme: Decorator = (Story, context) => {
  const theme = (context.globals.theme ?? 'light') as Theme
  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  if (theme !== 'side' || context.viewMode === 'docs' || context.parameters.sideBySide === false)
    return <Story />
  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-2">
      <div className="bg-bg p-6 text-ink">
        <Story />
      </div>
      <div className="dark bg-bg p-6 text-ink">
        <Story />
      </div>
    </div>
  )
}

const preview: Preview = {
  decorators: [withTheme],
  globalTypes: {
    theme: {
      description: 'Colour mode',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
          { value: 'side', title: 'Side by side' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  parameters: {
    layout: 'padded',
    controls: { expanded: true },
    a11y: { test: 'error' },
    options: { storySort: { order: ['Docs', ['Install', 'Theming', 'Colours', 'Motion'], '*'] } },
  },
}
export default preview
