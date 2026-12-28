'use client'
import type { ReactNode } from 'react'
import { OneTimeCode } from '../forms/OneTimeCode.js'
import { fill } from '../lib/fill.js'
import {
  AccountFormShell,
  FormMessage,
  SubmitButton,
  useFieldErrors,
  type AccountFormProps,
} from './form-parts.js'

export type VerifyCodeFormLabels = {
  code: string
  /** Under the code when `sentTo` is given; `{to}` is where it went. */
  sentTo: string
  verify: string
  resend: string
}

const LABELS: VerifyCodeFormLabels = {
  code: 'Code',
  sentTo: 'We sent it to {to}.',
  verify: 'Verify',
  resend: 'Send a new code',
}

export type VerifyCodeFormProps = AccountFormProps<'code'> & {
  /** Where the code went, in the app's words: "mari@savi.example", "the phone ending 42". */
  sentTo?: string
  /** The code's length, 6 by default. */
  length?: number
  /** `numeric` (default) or `text`. */
  type?: 'numeric' | 'text'
  /** Called once the last box fills; posting from here surprises people still checking the code. */
  onComplete?: (code: string) => void
  /** Its words, for another language: the field, the sent-to line, the button and the resend link. */
  labels?: Partial<VerifyCodeFormLabels>
  /** More fields or lines, placed before the submit button. */
  children?: ReactNode
}

/**
 * Check a code from an email or a message (ADR-022): posts `code` with `intent=verify`; "Send a new
 * code" posts `intent=resend` without asking for the code. Enter in the field verifies. Client part.
 */
export function VerifyCodeForm({
  action,
  method = 'post',
  formFields,
  message,
  tone = 'success',
  errors,
  className,
  sentTo,
  length,
  type,
  onComplete,
  labels,
  children,
}: VerifyCodeFormProps) {
  const text = { ...LABELS, ...labels }
  const { errorFor, clear } = useFieldErrors(errors)
  const code = errorFor('code')
  return (
    <AccountFormShell
      slot="verify-code-form"
      action={action}
      method={method}
      formFields={formFields}
      errors={errors}
      onSettle={clear}
      className={className}
    >
      <OneTimeCode
        label={text.code}
        description={sentTo ? fill(text.sentTo, { to: sentTo }) : undefined}
        length={length}
        type={type}
        onComplete={onComplete}
        isRequired
        isInvalid={code.isInvalid}
        errorMessage={code.errorMessage}
        onChange={code.onEdit}
      />
      {children}
      {/* the first submit button: Enter in the field verifies */}
      <SubmitButton name="intent" value="verify">
        {text.verify}
      </SubmitButton>
      <SubmitButton name="intent" value="resend" variant="ghost" formNoValidate>
        {text.resend}
      </SubmitButton>
      <FormMessage message={message} tone={tone} />
    </AccountFormShell>
  )
}
