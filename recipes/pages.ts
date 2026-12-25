/* Every recipe page, for the stories and the test. Not needed in an app. */
import type { ComponentType } from 'react'
import { AboutPage } from './about'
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
]
