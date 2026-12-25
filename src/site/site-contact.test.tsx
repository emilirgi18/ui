import { render, screen, waitFor, within } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useActionState } from 'react'
import { describe, expect, it } from 'vitest'
import { FileUpload } from '../forms/FileUpload.js'
import { expectNoAxeViolations } from '../test/axe.js'
import { ActionBand } from './ActionBand.js'
import { ContactDetails } from './ContactDetails.js'
import { ContactForm, type ContactFormProps } from './ContactForm.js'
import { NotFound } from './NotFound.js'
import { SignupForm } from './SignupForm.js'

describe('ContactDetails', () => {
  it('each way a label and a value; links where given, external ones say so', async () => {
    const { container } = render(
      <ContactDetails
        ways={[
          {
            id: 'email',
            label: 'Email',
            value: 'hello@nordhaus.example',
            href: 'mailto:hello@nordhaus.example',
          },
          {
            id: 'visit',
            label: 'Visit',
            value: 'Telliskivi, Tallinn',
            link: { label: 'Get directions', href: 'https://maps.example/telliskivi', external: true },
          },
        ]}
        hours={<p>Open on weekdays</p>}
      />,
    )
    expect(container.querySelectorAll('dt')).toHaveLength(2)
    expect(screen.getByRole('link', { name: 'hello@nordhaus.example' })).toHaveAttribute(
      'href',
      'mailto:hello@nordhaus.example',
    )
    const directions = screen.getByRole('link', { name: /Get directions/ })
    expect(directions).toHaveAttribute('target', '_blank')
    expect(directions).toHaveAttribute('rel', 'noopener noreferrer')
    expect(screen.getByText('Telliskivi, Tallinn').closest('a')).toBeNull()
    expect(screen.getByText('Open on weekdays')).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })
})

type Answer = Pick<ContactFormProps, 'message' | 'tone' | 'errors' | 'defaultValues'> | null

function Contact() {
  const [answer, send] = useActionState(async (_: Answer, data: FormData): Promise<Answer> => {
    const values = {
      name: String(data.get('name')),
      email: String(data.get('email')),
      message: String(data.get('message')),
    }
    if (!values.email.includes('.')) {
      return {
        tone: 'danger',
        message: 'One field needs another look.',
        errors: { email: 'Use your full address, with its domain.' },
        defaultValues: values,
      }
    }
    return { tone: 'success', message: 'Thanks, we will write back within two days.' }
  }, null)
  return <ContactForm action={send} {...answer} />
}

describe('ContactForm', () => {
  it('three labelled, required fields with autocomplete; a URL action posts', async () => {
    const { container } = render(<ContactForm action="/contact" note="We answer within two days." />)
    const form = container.querySelector('form')!
    expect(form).toHaveAttribute('action', '/contact')
    expect(form).toHaveAttribute('method', 'post')
    expect(screen.getByRole('textbox', { name: /Your name/ })).toHaveAttribute('autocomplete', 'name')
    const email = screen.getByRole('textbox', { name: /Email address/ })
    expect(email).toHaveAttribute('type', 'email')
    expect(email).toHaveAttribute('autocomplete', 'email')
    expect(email).toBeRequired()
    expect(screen.getByRole('textbox', { name: /Message/ }).tagName).toBe('TEXTAREA')
    expect(screen.getByRole('button', { name: 'Send message' })).toHaveAttribute('type', 'submit')
    await expectNoAxeViolations(container)
  })

  it('a URL action can post files: encType, and a FileUpload among the children', () => {
    const { container } = render(
      <ContactForm action="/apply" encType="multipart/form-data">
        <FileUpload label="Your CV" name="cv" />
      </ContactForm>,
    )
    const form = container.querySelector('form')!
    expect(form.getAttribute('enctype')).toBe('multipart/form-data')
    expect(form.querySelector('input[type=file][name=cv]')).not.toBeNull()
    // a function action takes the files in its FormData: no enctype on the form
    const fn = render(<ContactForm action={() => {}} encType="multipart/form-data" />)
    expect(fn.container.querySelector('form')!.hasAttribute('enctype')).toBe(false)
  })

  it('errors from the site: under their fields, the first one focused, the values kept', async () => {
    render(<Contact />)
    await userEvent.type(screen.getByRole('textbox', { name: /Your name/ }), 'Ann Kask')
    await userEvent.type(screen.getByRole('textbox', { name: /Email address/ }), 'ann@nordhaus')
    await userEvent.type(screen.getByRole('textbox', { name: /Message/ }), 'Do you send e-invoices?')
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }))
    const email = await screen.findByRole('textbox', { name: /Email address/, description: /full address/ })
    expect(email).toHaveAttribute('aria-invalid', 'true')
    await waitFor(() => expect(email).toHaveFocus())
    expect(email).toHaveValue('ann@nordhaus')
    expect(screen.getByRole('textbox', { name: /Your name/ })).toHaveValue('Ann Kask')
    expect(screen.getByRole('textbox', { name: /Message/ })).toHaveValue('Do you send e-invoices?')
    expect(screen.getByRole('alert')).toHaveTextContent('One field needs another look.')
  })

  it('after a failed send, a corrected field clears its error and the form sends again', async () => {
    // regression: the site's error stayed on the field as a native custom error, so the browser
    // refused every later send (found in a real Next.js app, 2026-12-15)
    render(<Contact />)
    await userEvent.type(screen.getByRole('textbox', { name: /Your name/ }), 'Ann Kask')
    await userEvent.type(screen.getByRole('textbox', { name: /Email address/ }), 'ann@nordhaus')
    await userEvent.type(screen.getByRole('textbox', { name: /Message/ }), 'Hello')
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }))
    const email = await screen.findByRole('textbox', { name: /Email address/, description: /full address/ })
    expect((email as HTMLInputElement).validity.valid).toBe(false)
    await userEvent.type(email, '.example')
    expect(email).not.toHaveAttribute('aria-invalid')
    expect(email).not.toHaveAccessibleDescription(/full address/)
    expect((email as HTMLInputElement).validity.valid).toBe(true)
    expect(screen.getByRole('textbox', { name: /Your name/ })).toHaveValue('Ann Kask')
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }))
    // the status line is always there, empty until the answer comes
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Thanks, we will write back'))
  })

  it('the same error twice: it shows again after the second send', async () => {
    render(<Contact />)
    await userEvent.type(screen.getByRole('textbox', { name: /Your name/ }), 'Ann Kask')
    await userEvent.type(screen.getByRole('textbox', { name: /Email address/ }), 'ann@nordhaus')
    await userEvent.type(screen.getByRole('textbox', { name: /Message/ }), 'Hello')
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }))
    const email = await screen.findByRole('textbox', { name: /Email address/, description: /full address/ })
    await userEvent.clear(email)
    await userEvent.type(email, 'ann@kask')
    expect(email).not.toHaveAttribute('aria-invalid')
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }))
    await waitFor(() => expect(email).toHaveAttribute('aria-invalid', 'true'))
    expect(email).toHaveAccessibleDescription(/full address/)
    expect(email).toHaveValue('ann@kask')
  })

  it('a success: announced, the fields cleared', async () => {
    render(<Contact />)
    await userEvent.type(screen.getByRole('textbox', { name: /Your name/ }), 'Ann Kask')
    await userEvent.type(screen.getByRole('textbox', { name: /Email address/ }), 'ann@nordhaus.example')
    await userEvent.type(screen.getByRole('textbox', { name: /Message/ }), 'Hello')
    await userEvent.click(screen.getByRole('button', { name: 'Send message' }))
    // the status line is always there, empty until the answer comes
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Thanks, we will write back'))
    await waitFor(() => expect(screen.getByRole('textbox', { name: /Your name/ })).toHaveValue(''))
  })
})

describe('honeypot', () => {
  const posted = (form: HTMLFormElement) => [...new FormData(form).keys()]

  it('is off by default: each form posts only its own fields', () => {
    const { container } = render(
      <>
        <ContactForm action="/contact" />
        <SignupForm action="/subscribe" />
      </>,
    )
    const [contact, signup] = container.querySelectorAll('form')
    expect(posted(contact!)).toEqual(['name', 'email', 'message'])
    expect(posted(signup!)).toEqual(['email'])
    expect(container.querySelector('[data-slot="honeypot"]')).toBeNull()
  })

  it('adds an empty field people never reach, in both forms', async () => {
    const { container } = render(
      <>
        <ContactForm action="/contact" honeypot="website" />
        <SignupForm action="/subscribe" honeypot="website" />
      </>,
    )
    for (const form of container.querySelectorAll('form')) {
      expect(new FormData(form).get('website')).toBe('')
      const trap = form.querySelector<HTMLInputElement>('input[name="website"]')!
      expect(trap).toHaveAttribute('tabindex', '-1')
      expect(trap).toHaveAttribute('autocomplete', 'off')
      expect(trap.closest('[data-slot="honeypot"]')).toHaveAttribute('aria-hidden', 'true')
      expect(trap.closest('[data-slot="honeypot"]')).toHaveClass('sr-only')
      expect(trap.closest('label')).toHaveTextContent('Website')
    }
    expect(screen.queryByRole('textbox', { name: 'Website' })).toBeNull()
    // Tab goes from the name field to the email field to the message, never to the trap
    const user = userEvent.setup()
    await user.click(screen.getAllByRole('textbox', { name: /Email address/ })[0]!)
    await user.tab()
    expect(screen.getByRole('textbox', { name: /Message/ })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Send message' })).toHaveFocus()
    await expectNoAxeViolations(container)
  })
})

describe('NotFound', () => {
  it('one h1 naming the section; the code hidden; the links in a named nav', async () => {
    const { container } = render(
      <main>
        <NotFound
          title="We can’t find that page"
          lead="It may have moved."
          links={[
            { label: 'Pricing', href: '/pricing' },
            { label: 'Contact', href: '/contact' },
          ]}
        />
      </main>,
    )
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('region', { name: 'We can’t find that page' })).toHaveAttribute(
      'data-hero',
      'not-found',
    )
    expect(screen.getByText('404')).toHaveAttribute('aria-hidden', 'true')
    const nav = screen.getByRole('navigation', { name: 'Pages people look for' })
    expect(within(nav).getAllByRole('link')).toHaveLength(2)
    await expectNoAxeViolations(container)
  })
})

describe('newsletter band', () => {
  it('ActionBand holds a SignupForm', async () => {
    const { container } = render(
      <ActionBand
        id="news"
        title="One letter a month"
        actions={<SignupForm action="/subscribe" labelHidden buttonLabel="Subscribe" />}
      />,
    )
    const band = container.querySelector('[data-slot="action-band"]')!
    expect(within(band as HTMLElement).getByRole('textbox', { name: 'Email address' })).toBeInTheDocument()
    await expectNoAxeViolations(container)
  })
})
