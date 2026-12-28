'use client'
import { useEffect, useRef, useState } from 'react'
import { Button as RACButton } from 'react-aria-components'
import { IconButton } from '../foundations/Button.js'
import { cn } from '../lib/cn.js'
import { focusRing } from '../lib/compose.js'
import { PauseIcon, PlayIcon } from '../lib/icons.js'

const RATIO = {
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '1/1': 'aspect-square',
  '21/9': 'aspect-[21/9]',
} as const

export type VideoFrameProps = {
  /** The video file's address. */
  src: string
  /** The file's type, when the address doesn't say it (`video/mp4`, `video/webm`). */
  type?: string
  /** The still shown before the video plays: a frame from the video, not a different picture. */
  poster: string
  /** What the video is; names the play button ("Play video: {title}"). */
  title: string
  /** Captions as a WebVTT file. A video with speech needs them. */
  captions?: { src: string; srclang: string; label: string }
  /**
   * A muted, looping video without sound, which plays on its own and has a pause button. It rests on its
   * poster under reduced motion and `data-motion="off"`. Never for a video with speech.
   */
  loop?: boolean
  /** The frame's shape, kept before the video loads. */
  ratio?: keyof typeof RATIO
  /** The play, pause and resume buttons' names, for another language. */
  labels?: { play?: string; pause?: string; resume?: string }
  /** Classes for its root, merged with its own. */
  className?: string
}

/** Motion is allowed: no reduced-motion preference and no `data-motion="off"` on the page. */
function motionAllowed(el: Element) {
  if (el.closest('[data-motion="off"]')) return false
  return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/**
 * A video in a frame: its poster with a play button, and nothing loaded until the button is pressed;
 * then the browser's own controls. `loop` makes it a silent loop with a pause button. Client part.
 */
export function VideoFrame({
  src,
  type,
  poster,
  title,
  captions,
  loop = false,
  ratio = '16/9',
  labels = {},
  className,
}: VideoFrameProps) {
  const { play = `Play video: ${title}`, pause = 'Pause the video', resume = 'Play the video' } = labels
  const video = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(false)

  // a silent loop starts on its own only where motion is allowed
  useEffect(() => {
    const el = video.current
    if (!loop || !el || !motionAllowed(el)) return
    el.play()?.catch(() => {})
  }, [loop])

  // once pressed, the play button is gone: keep the keyboard on the video's own controls
  useEffect(() => {
    if (started) video.current?.focus()
  }, [started])

  const start = () => {
    const el = video.current
    if (!el) return
    setStarted(true)
    el.play()?.catch(() => {})
  }
  const toggle = () => {
    const el = video.current
    if (!el) return
    if (el.paused) el.play()?.catch(() => {})
    else el.pause()
  }

  return (
    <div
      data-slot="video-frame"
      data-loop={loop || undefined}
      className={cn('relative w-full overflow-hidden rounded-panel bg-surface-2', RATIO[ratio], className)}
    >
      <video
        ref={video}
        poster={poster}
        preload="none"
        playsInline
        muted={loop || undefined}
        loop={loop || undefined}
        controls={(!loop && started) || undefined}
        // once it has controls, the video is a Tab stop (browsers differ on whether it is one by itself)
        tabIndex={!loop && started ? 0 : undefined}
        aria-label={title}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="size-full object-cover"
      >
        <source src={src} type={type} />
        {captions ? (
          <track
            kind="captions"
            src={captions.src}
            srcLang={captions.srclang}
            label={captions.label}
            default
          />
        ) : null}
      </video>
      {!loop && !started ? (
        <RACButton
          data-slot="video-play"
          aria-label={play}
          onPress={start}
          className={cn(
            'absolute inset-0 m-auto grid size-18 place-items-center rounded-full bg-surface text-ink shadow-overlay',
            focusRing,
          )}
        >
          <PlayIcon className="ml-1 size-7" />
        </RACButton>
      ) : null}
      {loop ? (
        <IconButton
          data-slot="video-toggle"
          label={playing ? pause : resume}
          variant="secondary"
          size="sm"
          onPress={toggle}
          className="absolute right-3 bottom-3 bg-surface"
        >
          {playing ? <PauseIcon className="size-4" /> : <PlayIcon className="size-4" />}
        </IconButton>
      ) : null}
    </div>
  )
}
