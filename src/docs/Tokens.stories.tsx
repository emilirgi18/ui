import type { Meta, StoryObj } from '@storybook/react-vite'
import { Swatches, TextOnGrounds, TypeScale } from './Swatches.js'

const meta = { title: 'Docs/Tokens', parameters: { layout: 'padded' } } satisfies Meta
export default meta

export const RoleColours: StoryObj = { render: () => <Swatches /> }
export const TextOnTheGrounds: StoryObj = { render: () => <TextOnGrounds /> }
export const Type: StoryObj = { render: () => <TypeScale /> }
