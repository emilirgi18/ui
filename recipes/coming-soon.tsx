/*
  Coming soon: a product that is not out yet, what it will do, and a sign-up for one email when it
  opens. No countdown: nothing on the page moves.
  Parts: CentredHero, SignupForm (with its honeypot), AppFrame, Badge.
  Bring along: company.ts, shell.tsx, receipt.tsx. Server-safe.
  Wire it: `action` is your sign-up endpoint or a React action; SignupForm posts without a script.
*/
import { Badge } from '@emilirgi/ui'
import { AppFrame, CentredHero, SignupForm } from '@emilirgi/ui/site'
import { sitePath } from './company'
import { Receipt, ReceiptLine } from './receipt'
import { SitePage } from './shell'

export type ComingSoonPageProps = {
  action?: string | ((formData: FormData) => void | Promise<void>)
  /** Your answer after a sign-up: shown under the button and announced. */
  message?: string
}

const weeks = ['14 Jan', '21 Jan', '28 Jan', '4 Feb', '11 Feb', '18 Feb']

/** What a course page in Fernlow Classes will look like: a course, its six dates and one price. */
function CoursePreview() {
  return (
    <AppFrame url="clayhouse.fernlow.example/courses/wheel-throwing">
      <div className="grid gap-8 bg-bg p-6 text-start sm:grid-cols-[1fr_16rem] sm:p-8">
        <div>
          <p className="text-small text-muted">Clayhouse Lindmere · Thursdays 18:30</p>
          <p className="mt-1 text-h3 text-ink">Wheel throwing, six weeks</p>
          <ul className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {weeks.map((week) => (
              <li
                key={week}
                className="rounded-control border border-line bg-surface px-2 py-2 text-center text-small tabular-nums text-ink"
              >
                {week}
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-center gap-2 text-small text-muted">
            <Badge tone="warning">2 places left</Badge> of 8
          </p>
        </div>
        <Receipt className="self-end">
          <ReceiptLine label="Six classes" amount="€180" />
          <ReceiptLine label="Clay and firing" amount="€30" />
          <ReceiptLine label="One payment" amount="€210" total />
        </Receipt>
      </div>
    </AppFrame>
  )
}

export function ComingSoonPage({ action = sitePath('/classes/notify'), message }: ComingSoonPageProps) {
  return (
    <SitePage>
      <CentredHero
        title="Fernlow Classes: sell a course, not one booking at a time"
        lead="Six weeks of wheel throwing, one payment, the same place kept every week. Coming to every plan in spring 2027."
        actions={
          <SignupForm
            action={action}
            label="Your email"
            buttonLabel="Tell me when it opens"
            note="One email when Classes opens, nothing else."
            message={message}
            honeypot="website"
            className="mx-auto max-w-md"
          />
        }
        visual={<CoursePreview />}
      />
    </SitePage>
  )
}
