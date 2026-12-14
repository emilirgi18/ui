import { Photo, type PhotoProps } from '../foundations/Photo.js'

/**
 * The cover under a post's or a case's words (not exported): at least its own height, growing to fill
 * the first screen; when there is less room, shrunk to it and cut from the bottom (the photo's top
 * stays), so the screen's edge cuts it. On a phone, whole.
 */
export function HeroCover({ photo }: { photo: Omit<PhotoProps, 'frameClassName'> }) {
  return (
    <div
      data-slot="hero-visual"
      className="mt-10 -mb-[calc(var(--hpadb)+var(--bar))] flex min-h-0 flex-auto flex-col overflow-hidden rounded-t-box max-sm:mb-0 max-sm:rounded-box"
    >
      <Photo sizes="100vw" position="50% 0%" {...photo} frameClassName="min-h-0 flex-auto" />
    </div>
  )
}
