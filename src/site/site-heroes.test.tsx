import { act, render, screen, waitFor } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../test/axe.js'
import { SignupForm } from './SignupForm.js'
import { VideoFrame } from './VideoFrame.js'

describe('SignupForm', () => {
  it('posts the address to a function action, with a visible label', async () => {
    const user = userEvent.setup()
    const sent: string[] = []
    const { container } = render(
      <SignupForm action={(data) => void sent.push(String(data.get('email')))} note="One email a month." />,
    )
    const field = screen.getByRole('textbox', { name: 'Email address' })
    expect(field).toHaveAttribute('type', 'email')
    expect(field).toHaveAttribute('autocomplete', 'email')
    expect(field).toHaveAccessibleDescription('One email a month.')
    await user.type(field, 'dana@studio.example')
    await user.click(screen.getByRole('button', { name: 'Sign up' }))
    await waitFor(() => expect(sent).toEqual(['dana@studio.example']))
    await expectNoAxeViolations(container)
  })

  it('a URL action is a plain post', () => {
    const { container } = render(<SignupForm action="/subscribe" buttonLabel="Get the newsletter" />)
    const form = container.querySelector('form')!
    expect(form).toHaveAttribute('action', '/subscribe')
    expect(form).toHaveAttribute('method', 'post')
    expect(screen.getByRole('button', { name: 'Get the newsletter' })).toHaveAttribute('type', 'submit')
  })

  it('a danger answer marks the field and describes it; a success answer is announced', async () => {
    const { container, rerender } = render(
      <SignupForm action="/subscribe" labelHidden message="That address bounced." tone="danger" />,
    )
    const field = screen.getByRole('textbox', { name: 'Email address' })
    expect(container.querySelector('[data-slot="field-label"]')).toBeNull()
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveAccessibleDescription('That address bounced.')
    expect(screen.getByRole('status')).toHaveTextContent('That address bounced.')
    await expectNoAxeViolations(container)
    rerender(<SignupForm action="/subscribe" labelHidden message="Thanks, you're on the list." />)
    expect(field).not.toHaveAttribute('aria-invalid')
    expect(screen.getByRole('status')).toHaveTextContent("Thanks, you're on the list.")
    expect(screen.getByRole('status')).not.toHaveClass('sr-only')
  })
})

describe('VideoFrame', () => {
  const play = vi.fn(function (this: HTMLMediaElement) {
    this.dispatchEvent(new Event('play'))
    return Promise.resolve()
  })
  const pause = vi.fn(function (this: HTMLMediaElement) {
    this.dispatchEvent(new Event('pause'))
  })
  let reduced = false
  beforeEach(() => {
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(play)
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(pause)
    Object.defineProperty(HTMLMediaElement.prototype, 'paused', {
      configurable: true,
      get() {
        return !this.__playing
      },
    })
    window.matchMedia = ((q: string) => ({ matches: reduced && q.includes('reduce') })) as never
  })
  afterEach(() => {
    vi.restoreAllMocks()
    play.mockClear()
    pause.mockClear()
    reduced = false
    delete (window as { matchMedia?: unknown }).matchMedia
  })

  it('shows its poster and a play button; nothing loads before the press', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <VideoFrame
        src="/tour.mp4"
        poster="/tour.jpg"
        title="A tour of the workshop"
        captions={{ src: '/tour.en.vtt', srclang: 'en', label: 'English' }}
      />,
    )
    const video = container.querySelector('video')!
    expect(video).toHaveAttribute('preload', 'none')
    expect(video).toHaveAttribute('poster', '/tour.jpg')
    expect(video).not.toHaveAttribute('controls')
    expect(video).not.toHaveAttribute('autoplay')
    expect(container.querySelector('track')).toHaveAttribute('kind', 'captions')
    await expectNoAxeViolations(container)
    await user.click(screen.getByRole('button', { name: 'Play video: A tour of the workshop' }))
    expect(play).toHaveBeenCalledTimes(1)
    expect(video).toHaveAttribute('controls')
    expect(screen.queryByRole('button', { name: /Play video/ })).toBeNull()
    expect(video).toHaveFocus()
  })

  it('a silent loop plays on its own and pauses from its button', async () => {
    const user = userEvent.setup()
    render(<VideoFrame src="/loop.mp4" poster="/loop.jpg" title="Shavings" loop />)
    expect(play).toHaveBeenCalledTimes(1)
    const video = document.querySelector('video')!
    expect(video.muted).toBe(true)
    expect(video).toHaveAttribute('loop')
    const toggle = await screen.findByRole('button', { name: 'Pause the video' })
    ;(video as unknown as { __playing: boolean }).__playing = true
    await user.click(toggle)
    expect(pause).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Play the video' })).toBeInTheDocument()
  })

  it('a silent loop rests under reduced motion', () => {
    reduced = true
    render(<VideoFrame src="/loop.mp4" poster="/loop.jpg" title="Shavings" loop />)
    expect(play).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Play the video' })).toBeInTheDocument()
  })

  it('and rests under data-motion="off"', () => {
    document.documentElement.dataset.motion = 'off'
    act(() => {
      render(<VideoFrame src="/loop.mp4" poster="/loop.jpg" title="Shavings" loop />)
    })
    delete document.documentElement.dataset.motion
    expect(play).not.toHaveBeenCalled()
  })
})
