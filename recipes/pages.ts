/* Every recipe page, for the stories and the test. Not needed in an app. */
import type { ComponentType } from 'react'
import { AboutPage } from './about'
import { QuotesPage } from './quotes'
import { PricingCalculatorPage } from './pricing-calculator'
import { JobApplicationPage } from './job-application'
import { JobPage } from './job'
import { TrustPage } from './trust'
import { SitemapPage } from './sitemap'
import { SearchResultsPage } from './search-results'
import { PressPage } from './press'
import { IntegrationsPage } from './integrations'
import { AuthorPage } from './author'
import { AccessibilityPage } from './accessibility'
import { ComingSoonPage } from './coming-soon'
import { MaintenancePage } from './maintenance'
import { ServerErrorPage } from './server-error'
import { ServicesPage } from './services'
import { ThankYouPage } from './thank-you'

export const recipes: { id: string; name: string; file: string; Page: ComponentType }[] = [
  { id: 'about', name: 'About', file: 'about.tsx', Page: AboutPage },
  { id: 'services', name: 'Services', file: 'services.tsx', Page: ServicesPage },
  { id: 'coming-soon', name: 'Coming soon', file: 'coming-soon.tsx', Page: ComingSoonPage },
  { id: 'thank-you', name: 'Thank you', file: 'thank-you.tsx', Page: ThankYouPage },
  { id: 'server-error', name: 'Error 500', file: 'server-error.tsx', Page: ServerErrorPage },
  { id: 'maintenance', name: 'Maintenance', file: 'maintenance.tsx', Page: MaintenancePage },
  { id: 'search-results', name: 'Search results', file: 'search-results.tsx', Page: SearchResultsPage },
  { id: 'author', name: 'Author', file: 'author.tsx', Page: AuthorPage },
  { id: 'sitemap', name: 'Sitemap', file: 'sitemap.tsx', Page: SitemapPage },
  {
    id: 'accessibility',
    name: 'Accessibility statement',
    file: 'accessibility.tsx',
    Page: AccessibilityPage,
  },
  { id: 'press', name: 'Press', file: 'press.tsx', Page: PressPage },
  { id: 'trust', name: 'Trust and data', file: 'trust.tsx', Page: TrustPage },
  { id: 'integrations', name: 'Integrations', file: 'integrations.tsx', Page: IntegrationsPage },
  { id: 'job', name: 'Job detail', file: 'job.tsx', Page: JobPage },
  { id: 'job-application', name: 'Job application', file: 'job-application.tsx', Page: JobApplicationPage },
  {
    id: 'pricing-calculator',
    name: 'Pricing calculator',
    file: 'pricing-calculator.tsx',
    Page: PricingCalculatorPage,
  },
  { id: 'quotes', name: 'Quotes', file: 'quotes.tsx', Page: QuotesPage },
]
