/*
  The about page's one bright moment: Fernlow itself, drawn with the package's parts. A day's
  bookings beside the invoice the first class has just paid. SplitHero sizes its visual to the
  room the words leave, so the screen is a screen tall and the frame cuts it, as a screenshot
  would; on a phone the invoice comes first. Plain markup with tokens, so it renders
  on the server; replace it with a screenshot of your own product, or your own parts.
  Bring along: receipt.tsx.
*/
import { Badge } from '@emilirgi/ui'
import { AppFrame } from '@emilirgi/ui/site'
import { Receipt, ReceiptLine } from './receipt'

const day = [
  { time: '09:00', name: 'Wheel throwing', who: '4 places', state: 'Paid', tone: 'success' },
  { time: '11:30', name: 'Glaze evening', who: '6 places', state: '2 to pay', tone: 'warning' },
  { time: '14:00', name: 'Open studio', who: '3 places', state: 'Paid', tone: 'success' },
  { time: '16:00', name: 'Kiln unloading', who: 'Staff', state: 'Booked', tone: 'neutral' },
  { time: '18:30', name: 'First clay', who: '8 places', state: 'Waiting list', tone: 'neutral' },
  { time: '20:00', name: 'Studio closes', who: 'Staff', state: 'Booked', tone: 'neutral' },
] as const

export function ProductPreview() {
  return (
    <AppFrame url="app.fernlow.example/today">
      <div className="flex min-h-svh flex-col gap-6 bg-bg p-5 sm:grid sm:grid-cols-[1fr_17rem] sm:content-start sm:p-6">
        <div className="max-sm:order-2">
          <p className="text-small text-muted">Thursday 7 January</p>
          <p className="mt-1 text-h3 text-ink">Clayhouse Lindmere</p>
          <ul className="mt-5 flex flex-col">
            {day.map((item) => (
              <li
                key={item.time}
                className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3 border-t border-line py-3"
              >
                <span className="text-small tabular-nums text-muted">{item.time}</span>
                <span className="min-w-0">
                  <span className="block truncate text-body text-ink">{item.name}</span>
                  <span className="block text-small text-muted">{item.who}</span>
                </span>
                <Badge tone={item.tone}>{item.state}</Badge>
              </li>
            ))}
          </ul>
        </div>
        <div className="self-start rounded-panel border border-line bg-surface p-5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-body text-ink">Invoice 0412</p>
            <Badge tone="success">Paid</Badge>
          </div>
          <p className="mt-1 text-small text-muted">North Room · sent 4 January</p>
          <Receipt className="mt-5">
            <ReceiptLine label="Wheel throwing × 4" amount="€96" />
            <ReceiptLine label="Clay and firing" amount="€24" />
            <ReceiptLine label="Total" amount="€120" total />
          </Receipt>
        </div>
      </div>
    </AppFrame>
  )
}
