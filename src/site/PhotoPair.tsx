import { Col, Grid } from '../foundations/Grid.js'
import { Photo, type PhotoProps } from '../foundations/Photo.js'
import { cn } from '../lib/cn.js'

type PairPhoto = Omit<PhotoProps, 'frameClassName'>

export type PhotoPairProps = {
  /** The two photos, left then right. */
  photos: [PairPhoto, PairPhoto]
  /** Six and six columns, seven and five, or five and seven. */
  split?: 'equal' | 'wide-left' | 'wide-right'
  /** Classes for the grid, merged with its own. */
  className?: string
}

const SPANS = {
  equal: [6, 6],
  'wide-left': [7, 5],
  'wide-right': [5, 7],
} as const

/** Two photographs side by side from 640px, the same height; stacked below. No carousel, no captions. Server-safe. */
export function PhotoPair({ photos, split = 'equal', className }: PhotoPairProps) {
  const [a, b] = SPANS[split]
  return (
    <Grid data-slot="photo-pair" data-split={split} className={cn('sm:aspect-[5/2]', className)}>
      {photos.map((photo, index) => (
        <Col key={index} span={{ base: 12, sm: index === 0 ? a : b }} className="min-h-0">
          <Photo {...photo} frameClassName="aspect-[4/3] rounded-box sm:aspect-auto sm:h-full" />
        </Col>
      ))}
    </Grid>
  )
}
