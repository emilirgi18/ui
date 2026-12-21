import type { ReactNode } from 'react'

export type ProductOptionValue = {
  /** Posted under the option's `name`, and matched against variants and photos: `sage`. */
  id: string
  label: string
  /** A swatch's colour: any CSS colour. Anything with `url(` or a backslash is drawn empty. */
  color?: string
}

/**
 * A swatch's colour as an SVG fill. A colour never needs `url(`: in a fill it makes Chromium fetch the
 * file it names, from any site, so a colour from a catalogue other people write (a marketplace's
 * sellers) could call a tracker on every visit. Backslashes are refused too, since CSS escapes can
 * spell `url(`. Such a value is drawn as an empty swatch, its name still shown.
 */
export const swatchFill = (color: string | undefined) =>
  color && !/url\s*\(|\\/i.test(color) ? color : 'transparent'

export type ProductOption = {
  /** The field's name in the post: `colour`. */
  name: string
  /** Shown above the values: "Colour". */
  label: string
  /** `swatch`: round colours, the chosen name beside the label. `button`: the values' text. */
  kind?: 'swatch' | 'button'
  values: readonly ProductOptionValue[]
}

export type ProductVariant = {
  /** Posted as `variant` once the page runs. */
  id: string
  /** One value id per option name: `{ colour: 'sage', size: 'l' }`. */
  options: Readonly<Record<string, string>>
  /** Replaces the product's price while this variant is chosen: the app's string. */
  price?: ReactNode
  was?: ReactNode
  soldOut?: boolean
  /** How many are left: "Only 3 left", and the quantity's maximum. */
  left?: number
}

/** The chosen value id per option name. */
export type ProductChoice = Readonly<Record<string, string>>

/** Whether a value can be bought with the other options as they are chosen. */
export type ValueState = 'available' | 'sold-out' | 'not-available'

/** The variant that matches every option it names, or none. */
export function chosenVariant(variants: readonly ProductVariant[], chosen: ProductChoice) {
  return variants.find((v) => Object.entries(v.options).every(([name, value]) => chosen[name] === value))
}

/** What choosing `value` for `name` would give with the other options left as they are. */
export function valueState(
  variants: readonly ProductVariant[],
  chosen: ProductChoice,
  name: string,
  value: string,
): ValueState {
  if (!variants.length) return 'available'
  const variant = chosenVariant(variants, { ...chosen, [name]: value })
  if (!variant) return 'not-available'
  return variant.soldOut ? 'sold-out' : 'available'
}

/**
 * Chooses `value` for `name`. When the other options make no combination with it, they move to the
 * first variant that has it (one in stock first), and `moved` names the options that changed.
 */
export function moveTo(
  variants: readonly ProductVariant[],
  chosen: ProductChoice,
  name: string,
  value: string,
): { chosen: ProductChoice; moved: string[] } {
  const next = { ...chosen, [name]: value }
  if (!variants.length || chosenVariant(variants, next)) return { chosen: next, moved: [] }
  const having = variants.filter((v) => v.options[name] === value)
  const target = having.find((v) => !v.soldOut) ?? having[0]
  if (!target) return { chosen: next, moved: [] }
  const moved = Object.keys(target.options).filter(
    (key) => key !== name && chosen[key] !== target.options[key],
  )
  return { chosen: { ...next, ...target.options }, moved }
}

/**
 * The first choice: `defaults` where given, else the first variant in stock (or the first variant),
 * and each option's first value for anything still open.
 */
export function firstChoice(
  options: readonly ProductOption[],
  variants: readonly ProductVariant[],
  defaults?: ProductChoice,
): ProductChoice {
  const from = defaults ?? (variants.find((v) => !v.soldOut) ?? variants[0])?.options ?? {}
  const chosen: Record<string, string> = {}
  for (const option of options) {
    const wanted = from[option.name]
    const known = option.values.some((v) => v.id === wanted)
    const first = option.values[0]
    if (known && wanted !== undefined) chosen[option.name] = wanted
    else if (first) chosen[option.name] = first.id
  }
  return chosen
}

/**
 * The photos for the chosen values: those whose `value` is chosen and those with no `value`, in
 * their order. When none fit, all of them.
 */
export function photosFor<P extends { value?: string }>(photos: readonly P[], chosen: ProductChoice): P[] {
  const values = new Set(Object.values(chosen))
  const fit = photos.filter((p) => p.value === undefined || values.has(p.value))
  return fit.length ? fit : [...photos]
}
