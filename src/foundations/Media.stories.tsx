import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconTile } from './IconTile.js'
import { Mark } from './Mark.js'
import { Photo } from './Photo.js'
import { Stack } from './Stack.js'

const meta = { title: 'Foundations/Media', component: Photo } satisfies Meta<typeof Photo>
export default meta
type Story = StoryObj<typeof meta>

export const Photograph: Story = {
  args: {
    src: 'demo/hills.svg',
    alt: 'Hills at sunset',
    width: 1600,
    height: 900,
    zoom: true,
    frameClassName: 'aspect-video max-w-2xl rounded-panel',
  },
}

export const LogoTiles: Story = {
  args: { src: '', alt: '', width: 1, height: 1 },
  render: () => (
    <Stack direction="row" gap={4} align="center" wrap>
      <IconTile src="demo/logo-ring.svg" label="Ring" size="sm" />
      <IconTile src="demo/logo-ring.svg" label="Ring" />
      <IconTile src="demo/logo-ring.svg" label="Ring" size="lg" />
      <IconTile src="demo/logo-wordmark.svg" label="Wordmark" size="lg" shape="wide" />
    </Stack>
  ),
}

export const Marks: Story = {
  args: { src: '', alt: '', width: 1, height: 1 },
  render: () => (
    <Stack direction="row" gap={4} align="center">
      <Mark label="Acme">A</Mark>
      <Mark label="Emil" className="size-10 text-body">
        E
      </Mark>
    </Stack>
  ),
}
