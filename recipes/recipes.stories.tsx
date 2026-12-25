import type { Meta, StoryObj } from '@storybook/react-vite'
import { IntegrationsPage } from './integrations'
import { JobApplicationPage } from './job-application'
import { recipes } from './pages'
import { SearchResultsPage } from './search-results'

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
export const SearchResults = story('search-results')
export const SearchNothingFound: Story = {
  name: 'Search results, nothing found',
  render: () => <SearchResultsPage query="raku firing" hits={[]} total={0} />,
}
export const Author = story('author')
export const Sitemap = story('sitemap')
export const Accessibility = story('accessibility')
export const Press = story('press')
export const Trust = story('trust')
export const Integrations = story('integrations')
export const IntegrationsFiltered: Story = {
  name: 'Integrations, one kind',
  render: () => <IntegrationsPage kind="accounting" />,
}
export const Job = story('job')
export const JobApplication = story('job-application')
export const JobApplicationErrors: Story = {
  name: 'Job application, after a failed send',
  render: () => (
    <JobApplicationPage
      errors={{ email: 'Add the email we can answer you at.', cv: 'Add your CV as a PDF or Word file.' }}
      defaultValues={{
        name: 'Alva Moss',
        message: 'I answered studio owners for three years at a booking tool.',
      }}
      message="Two things to fix before we can read it."
      tone="danger"
    />
  ),
}
export const PricingCalculator = story('pricing-calculator')
export const Quotes = story('quotes')
