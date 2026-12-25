'use client'
/*
  The job application's form. ContactForm cannot carry a file to a URL without a script (it sets
  no encType), so the form is written here: with a URL `action` it posts multipart itself; with a
  React action, React does. After a failed send, the first field in error takes focus, as in
  ContactForm. FileUpload needs the script to pick a file, so a `<noscript>` file input stands in
  for it. With no script the form sends two `cv` entries, one empty: your server takes the one that
  has a file. The package never sends or stores the CV: your action does.
*/
import { useEffect, useRef } from 'react'
import { Button, Checkbox, FileUpload, Honeypot, TextArea, TextField } from '@emilirgi/ui'

export type ApplicationField = 'name' | 'email' | 'link' | 'note' | 'cv'

export type JobApplicationFormProps = {
  action: string | ((formData: FormData) => void | Promise<void>)
  /** Your checks' answers, each under its field. */
  errors?: Partial<Record<ApplicationField, string>>
  /** What the text fields held, when the form shows again after a failed send. */
  defaultValues?: Partial<Record<Exclude<ApplicationField, 'cv'>, string>>
  /** Your answer for the whole form after a send. */
  message?: string
  tone?: 'success' | 'danger'
}

export function JobApplicationForm({
  action,
  errors,
  defaultValues,
  message,
  tone,
}: JobApplicationFormProps) {
  const form = useRef<HTMLFormElement>(null)
  useEffect(() => {
    if (errors && Object.values(errors).some(Boolean)) {
      form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
    }
  }, [errors])
  const field = (name: Exclude<ApplicationField, 'cv'>) => ({
    name,
    defaultValue: defaultValues?.[name],
    isInvalid: errors?.[name] ? true : undefined,
    errorMessage: errors?.[name],
  })
  const failed = tone === 'danger' && Boolean(message)
  return (
    <form
      ref={form}
      action={action}
      {...(typeof action === 'string' ? { method: 'post', encType: 'multipart/form-data' } : {})}
      className="flex flex-col gap-6"
    >
      <div className="grid gap-6 sm:grid-cols-2 sm:gap-x-(--gutter)">
        <TextField {...field('name')} label="Your name" isRequired autoComplete="name" />
        <TextField {...field('email')} label="Email" type="email" isRequired autoComplete="email" />
      </div>
      <TextField {...field('link')} label="A link to your work" description="Optional" type="url" />
      <TextArea
        {...field('note')}
        label="Why this job"
        description="A few lines are enough."
        isRequired
        rows={6}
      />
      <FileUpload
        name="cv"
        label="CV"
        description="PDF or Word, up to 5 MB."
        accept={['.pdf', '.doc', '.docx']}
        maxSize={5_000_000}
        isRequired
        // "aria": the hidden native input is not `required`, which would block a form with no script
        validationBehavior="aria"
        isInvalid={errors?.cv ? true : undefined}
        errorMessage={errors?.cv}
      />
      {/* FileUpload's button needs the script; a browser with none gets its own file input */}
      <noscript>
        <label className="flex flex-col gap-2 text-small text-ink">
          Your CV, as PDF or Word
          <input type="file" name="cv" accept=".pdf,.doc,.docx" required />
        </label>
      </noscript>
      <Checkbox name="keep" value="yes">
        Keep my application for six months, for other jobs
      </Checkbox>
      <Honeypot name="website" />
      <div className="flex flex-col items-start gap-3">
        <Button type="submit" className="max-sm:w-full">
          Send application
        </Button>
        <p className="text-small text-muted">We answer every application within two weeks.</p>
        <p
          role={failed ? 'alert' : 'status'}
          className={`text-small font-medium empty:sr-only ${failed ? 'text-danger' : 'text-success'}`}
        >
          {message}
        </p>
      </div>
    </form>
  )
}
