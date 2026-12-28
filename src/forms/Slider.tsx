'use client'
import type { ReactNode } from 'react'
import {
  Label,
  Slider as RACSlider,
  SliderOutput,
  SliderThumb,
  SliderTrack,
  type SliderProps as RACSliderProps,
} from 'react-aria-components'
import { cn } from '../lib/cn.js'
import { composeClass } from '../lib/compose.js'

type Base = {
  /** The visible label; without one, give the slider an `aria-label`. */
  label?: ReactNode
  /** Hides the current value next to the label. */
  hideValue?: boolean
  /** Posts the value with a form under this name; a RangeSlider posts both, the lower first. */
  name?: string
}

const thumbStyles = cn(
  'top-1/2 size-5 cursor-grab rounded-full border-2 border-action bg-surface shadow-sm',
  // a 44px touch area around the 20px thumb: 14px past its 16px inside the border
  'before:absolute before:-inset-3.5 before:content-[""]',
  'data-dragging:cursor-grabbing data-dragging:scale-110',
  'data-focus-visible:outline-2 data-focus-visible:outline-offset-2 data-focus-visible:outline-focus',
  'data-disabled:cursor-not-allowed',
)

function SliderBase<T extends number | number[]>({
  label,
  hideValue,
  thumbLabels,
  name,
  className,
  ...props
}: RACSliderProps<T> & Base & { thumbLabels?: string[] }) {
  return (
    <RACSlider data-slot="slider" {...props} className={composeClass(className, 'group flex flex-col gap-2')}>
      {label || !hideValue ? (
        <div className="flex items-baseline justify-between gap-4">
          {label ? <Label className="text-small font-medium text-ink">{label}</Label> : <span />}
          {hideValue ? null : (
            <SliderOutput className="text-small text-muted tabular-nums">
              {({ state }) => state.values.map((_, i) => state.getThumbValueLabel(i)).join(' – ')}
            </SliderOutput>
          )}
        </div>
      ) : null}
      {/* disabled: the track fades; the label and value stay readable */}
      <SliderTrack data-slot="slider-track" className="relative h-11 w-full group-data-disabled:opacity-50">
        {({ state }) => {
          const first = state.values.length > 1 ? state.getThumbPercent(0) : 0
          const last = state.getThumbPercent(state.values.length - 1)
          return (
            <>
              <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-line-strong" />
              <span
                data-slot="slider-fill"
                className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-action"
                style={{ left: `${first * 100}%`, width: `${(last - first) * 100}%` }}
              />
              {state.values.map((_, i) => (
                <SliderThumb
                  key={i}
                  index={i}
                  data-slot="slider-thumb"
                  aria-label={thumbLabels?.[i]}
                  name={name}
                  className={thumbStyles}
                />
              ))}
            </>
          )
        }}
      </SliderTrack>
    </RACSlider>
  )
}

export type SliderProps = Omit<RACSliderProps<number>, 'children'> & Base

/**
 * Picks one number on a track. Arrow keys step, Page Up and Page Down take big steps, Home and End
 * go to the ends. `formatOptions` formats the value shown beside the label.
 */
export function Slider(props: SliderProps) {
  return <SliderBase<number> {...props} />
}

export type RangeSliderProps = Omit<
  RACSliderProps<number[]>,
  'children' | 'value' | 'defaultValue' | 'onChange' | 'onChangeEnd'
> &
  Base & {
    /** The two ends, `[low, high]`, when the app keeps the state. */
    value?: [number, number]
    /** The two ends at first, when the slider keeps its own state. */
    defaultValue?: [number, number]
    /** Called with `[low, high]` as a thumb moves. */
    onChange?: (value: [number, number]) => void
    /** Called with `[low, high]` once a thumb is let go: the moment to fetch. */
    onChangeEnd?: (value: [number, number]) => void
    /** The two thumbs' names for screen readers. */
    labels?: { minimum?: string; maximum?: string }
  }

/** Picks a range, from and to, with two thumbs that can't cross. */
export function RangeSlider({ labels, onChange, onChangeEnd, ...props }: RangeSliderProps) {
  return (
    <SliderBase<number[]>
      {...props}
      onChange={onChange ? (v) => onChange(v as [number, number]) : undefined}
      onChangeEnd={onChangeEnd ? (v) => onChangeEnd(v as [number, number]) : undefined}
      thumbLabels={[labels?.minimum ?? 'Minimum', labels?.maximum ?? 'Maximum']}
    />
  )
}
