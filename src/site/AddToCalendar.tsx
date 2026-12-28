import { buttonVariants } from '../foundations/buttonStyles.js'
import { TextLink } from '../foundations/TextLink.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { CalendarIcon, ChevronDownIcon } from '../lib/icons.js'
import {
  eventSpan,
  googleCalendarUrl,
  icsDataUrl,
  icsFileName,
  outlookComUrl,
  type CalendarEvent,
} from './ics.js'

export type AddToCalendarLabels = {
  apple?: string
  google?: string
  outlook?: string
  outlookCom?: string
}

export type AddToCalendarProps = {
  /**
    The event: its title, start and end, zone, place, details and link, as the calendar file and links carry
    them.
  */
  event: CalendarEvent
  /**
   * The app's own `.ics` route (serving `toIcs(event)` as text/calendar): iPhones open it in
   * Calendar. Left out, the file is built into the page as a `data:` link that downloads.
   */
  icsUrl?: string
  /** The button's words. Default 'Add to calendar'. */
  label?: string
  /** Its words, for another language: the Apple, Google, Outlook and Outlook.com links. */
  labels?: AddToCalendarLabels
  /** What screen readers hear after a link that opens a new tab. */
  newTabLabel?: string
  /** Classes for the `<details>`, merged with its own. */
  className?: string
}

const linkStyles = 'min-h-9 py-1 pointer-coarse:min-h-11'

/**
 * "Add to calendar": a native `<details>` that opens four links in the page's flow, nothing floating
 * and nothing to close. Apple Calendar and Outlook take the `.ics` file; Google Calendar and
 * Outlook.com open their own page with the event filled in, in a new tab. Needs no script.
 * Renders nothing when the event's start is not a date.
 */
export function AddToCalendar({
  event,
  icsUrl,
  label = 'Add to calendar',
  labels,
  newTabLabel,
  className,
}: AddToCalendarProps) {
  if (!eventSpan(event)) return null
  const file = icsUrl ?? icsDataUrl(event)
  const download = icsUrl ? undefined : icsFileName(event)
  const google = googleCalendarUrl(event)
  const outlookCom = outlookComUrl(event)
  return (
    <details data-slot="add-to-calendar" className={cn('group w-fit', className)}>
      <summary
        className={cn(
          buttonVariants({ variant: 'secondary', size: 'md' }),
          'w-full list-none [&::-webkit-details-marker]:hidden [&_svg]:size-4',
          focusRing,
        )}
      >
        <CalendarIcon />
        {label}
        <ChevronDownIcon className="transition-transform group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <ul className="mt-2 flex flex-col ps-1">
        <li>
          <TextLink href={file} download={download} arrow className={linkStyles}>
            {labels?.apple ?? 'Apple Calendar'}
          </TextLink>
        </li>
        {google ? (
          <li>
            <TextLink href={google} external newTabLabel={newTabLabel} arrow className={linkStyles}>
              {labels?.google ?? 'Google Calendar'}
            </TextLink>
          </li>
        ) : null}
        <li>
          <TextLink href={file} download={download} arrow className={linkStyles}>
            {labels?.outlook ?? 'Outlook'}
          </TextLink>
        </li>
        {outlookCom ? (
          <li>
            <TextLink href={outlookCom} external newTabLabel={newTabLabel} arrow className={linkStyles}>
              {labels?.outlookCom ?? 'Outlook.com'}
            </TextLink>
          </li>
        ) : null}
      </ul>
    </details>
  )
}
