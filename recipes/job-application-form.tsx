/*
  The job application's form: ContactForm, with the link, the CV and the six-month box as its
  children. With a URL `action` it posts multipart (`encType`), and the CV goes with it even before
  the page's script runs: until then FileUpload is the browser's own file input, required and
  limited to PDF and Word. "Why this job" is ContactForm's message field, posted as `message`. After
  a failed send, the first text field in error takes focus. The package never sends or stores the CV:
  your action does.
*/
import { Checkbox, FileUpload, TextField } from '@emilirgi/ui'
import { ContactForm } from '@emilirgi/ui/site'

export type ApplicationField = 'name' | 'email' | 'message' | 'link' | 'cv'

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
  return (
    <ContactForm
      action={action}
      encType="multipart/form-data"
      labels={{ email: 'Email', message: 'Why this job' }}
      buttonLabel="Send application"
      note="We answer every application within two weeks."
      honeypot="website"
      errors={{ name: errors?.name, email: errors?.email, message: errors?.message }}
      defaultValues={{
        name: defaultValues?.name,
        email: defaultValues?.email,
        message: defaultValues?.message,
      }}
      message={message}
      tone={tone}
    >
      <TextField
        name="link"
        label="A link to your work"
        description="Optional"
        type="url"
        defaultValue={defaultValues?.link}
        isInvalid={errors?.link ? true : undefined}
        errorMessage={errors?.link}
      />
      <FileUpload
        name="cv"
        label="CV"
        description="PDF or Word, up to 5 MB."
        accept={['.pdf', '.doc', '.docx']}
        maxSize={5_000_000}
        isRequired
        isInvalid={errors?.cv ? true : undefined}
        errorMessage={errors?.cv}
      />
      <Checkbox name="keep" value="yes">
        Keep my application for six months, for other jobs
      </Checkbox>
    </ContactForm>
  )
}
