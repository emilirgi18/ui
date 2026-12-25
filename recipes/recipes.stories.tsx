import type { Meta, StoryObj } from '@storybook/react-vite'
import { recipes } from './pages'

/** Whole pages built from the package's parts, for one invented company: see README, "Recipes". */
const meta = {
  title: 'Recipes',
  parameters: { layout: 'fullscreen', sideBySide: false },
} satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

const story = (id: string): Story => {
  const recipe = recipes.find((r) => r.id === id)!
  return { name: recipe.name, render: () => <recipe.Page /> }
}

export const About = story('about')
export const Services = story('services')
export const ComingSoon = story('coming-soon')
export const ThankYou = story('thank-you')
export const ServerError = story('server-error')
export const Maintenance = story('maintenance')
