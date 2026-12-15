import { Photo, type PhotoProps } from '../foundations/Photo.js'

/**
 * The cover under a post's or a case's words (not exported): at least its own height, growing to fill
 * the first screen; when there is less room, shrunk to it and cut from the bottom (the photo's top
 * stays), so the screen's edge cuts it. On a phone, whole. The top anchoring is a class the photo
 * inherits, not an inline style (a strict CSP keeps it); the photo's own `position` still wins.
 */
// from a basis of 0px (not 0%, which an unsized parent reads as the photo's height), it never makes
// the hero taller: only the words can (larger text)
export function HeroCover({ photo }: { photo: Omit<PhotoProps, 'frameClassName'> }) {
  return (
    <div
      data-slot="hero-visual"
      className="mt-10 -mb-[calc(var(--hpadb)+var(--bar))] flex [--pos:50%_0%] min-h-0 flex-[1_1_0px] flex-col overflow-hidden rounded-t-box max-sm:mb-0 max-sm:flex-auto max-sm:rounded-box"
    >
      <Photo sizes="100vw" {...photo} frameClassName="min-h-0 flex-auto" />
    </div>
  )
}
