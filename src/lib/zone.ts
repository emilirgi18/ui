/** A time zone's city for people to read: 'Europe/Tallinn' → 'Tallinn', 'America/Argentina/Buenos_Aires' → 'Buenos Aires'. */
export const zoneCity = (timeZone: string) => (timeZone.split('/').pop() ?? timeZone).replaceAll('_', ' ')
