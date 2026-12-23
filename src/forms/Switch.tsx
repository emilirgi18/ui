'use client'
import {
  SwitchButton,
  SwitchField,
  SwitchFieldContext,
  composeRenderProps,
  useSlottedContext,
  type SwitchProps as RACSwitchProps,
} from 'react-aria-components'
import { composeClass } from '../lib/compose.js'
import { useHydrated } from '../lib/hydrated.js'
import { useKeptToggle } from '../lib/kept-choice.js'
import { choiceRowStyles } from './Checkbox.js'
import { splitChoiceProps } from './choice-props.js'

export type SwitchProps = RACSwitchProps

/**
 * An on/off setting that applies at once (no Save button). Its label names the setting, not the
 * state. A switch turned before the page's script runs stays.
 */
export function Switch({ className, children, ...props }: SwitchProps) {
  const [field, button] = splitChoiceProps(props)
  const given = useSlottedContext(SwitchFieldContext, props.slot)?.isSelected !== undefined
  const kept = useKeptToggle(props, given)
  const hydrated = useHydrated()
  return (
    <SwitchField data-slot="switch-field" {...field} {...kept} className="contents">
      <SwitchButton data-slot="switch" {...button} className={composeClass(className, choiceRowStyles)}>
        {composeRenderProps(children, (children) => (
          <>
            <span
              data-slot="switch-track"
              className={[
                'flex h-6 w-10 shrink-0 items-center rounded-full border border-line-strong bg-surface-2 px-[3px]',
                hydrated
                  ? 'group-data-selected:border-action group-data-selected:bg-action group-data-focus-visible:outline-2 group-data-focus-visible:outline-offset-2 group-data-focus-visible:outline-focus'
                  : 'group-has-checked/choice:border-action group-has-checked/choice:bg-action group-has-focus-visible/choice:outline-2 group-has-focus-visible/choice:outline-offset-2 group-has-focus-visible/choice:outline-focus',
              ].join(' ')}
            >
              <span
                data-slot="switch-thumb"
                className={
                  hydrated
                    ? 'size-4 rounded-full bg-muted group-data-selected:translate-x-4 group-data-selected:bg-action-ink'
                    : 'size-4 rounded-full bg-muted group-has-checked/choice:translate-x-4 group-has-checked/choice:bg-action-ink'
                }
              />
            </span>
            {children}
          </>
        ))}
      </SwitchButton>
    </SwitchField>
  )
}
