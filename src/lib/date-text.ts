/*
  Dates and times as text, the same on the server and in the browser. Node's ICU writes a narrow
  no-break space (U+202F) before "PM" and thin spaces (U+2009) round a range's dash, where Chromium
  writes plain spaces, so a part drawn on the server failed to hydrate (React #418). Every date and
  time the package writes goes through here, and both sides write plain spaces, whatever the engine.
*/

const ODD_SPACES = /[\u2009\u202f]/g

/** The text with its narrow no-break and thin spaces (U+202F, U+2009) written as plain ones. */
export const plainSpaces = (text: string) => text.replace(ODD_SPACES, ' ')

/** `Intl.DateTimeFormat`, writing plain spaces in its text, its ranges and its parts. */
export class DateText extends Intl.DateTimeFormat {
  override format(date?: Date | number): string {
    return plainSpaces(super.format(date))
  }

  override formatRange(start: Date | number | bigint, end: Date | number | bigint): string {
    return plainSpaces(super.formatRange(start, end))
  }

  override formatToParts(date?: Date | number): Intl.DateTimeFormatPart[] {
    return super.formatToParts(date).map((part) => ({ ...part, value: plainSpaces(part.value) }))
  }
}
