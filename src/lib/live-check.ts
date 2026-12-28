import type { FormEvent } from 'react'

/*
  React Aria shows a field's error once the browser stops a send, and updates it on the input's
  'change' event, which a text input fires when it is left. A press on Send leaves the field, the
  error goes, the button moves up before the press ends, and the first click is lost. While a field
  shows an error, each keystroke sends React Aria that 'change' at once, so the error follows the
  typing (it goes as soon as the value passes) and nothing moves when the field is left.
*/
export function checkWhileInvalid(event: FormEvent<HTMLInputElement | HTMLTextAreaElement>) {
  const field = event.currentTarget
  // not bubbling: only React Aria's own listener on the field hears it
  if (field.getAttribute('aria-invalid') === 'true') field.dispatchEvent(new Event('change'))
}
