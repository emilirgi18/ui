'use client'
import {
  Switch as RACSwitch,
  composeRenderProps,
  type SwitchProps as RACSwitchProps,
} from 'react-aria-components'
import { composeClass } from '../lib/compose.js'
import { choiceRowStyles } from './Checkbox.js'

export type SwitchProps = RACSwitchProps

/** An on/off setting that applies at once (no Save button). Its label names the setting, not the state. */
export function Switch({ className, children, ...props }: SwitchProps) {
  return (
    <RACSwitch data-slot="switch" {...props} className={composeClass(className, choiceRowStyles)}>
      {composeRenderProps(children, (children) => (
        <>
          <span
            data-slot="switch-track"
            className={[
              'flex h-6 w-10 shrink-0 items-center rounded-full border border-line-strong bg-surface-2 px-[3px]',
              'group-data-selected:border-action group-data-selected:bg-action',
              'group-data-focus-visible:outline-2 group-data-focus-visible:outline-offset-2 group-data-focus-visible:outline-focus',
            ].join(' ')}
          >
            <span
              data-slot="switch-thumb"
              className="size-4 rounded-full bg-muted group-data-selected:translate-x-4 group-data-selected:bg-action-ink"
            />
          </span>
          {children}
        </>
      ))}
    </RACSwitch>
  )
}
