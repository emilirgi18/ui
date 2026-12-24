'use client'
import { createContext, useContext } from 'react'
import type { Frame, Prepared } from './types.js'

export interface FrameValue {
  frame: Frame
  layers: Prepared[]
}

export const FrameContext = createContext<FrameValue | null>(null)
export const LayerSlot = createContext(-1)

/** The frame and this layer's prepared entry, or null outside a chart. */
export function useLayer(): { frame: Frame; layer: Prepared; layers: Prepared[] } | null {
  const value = useContext(FrameContext)
  const slot = useContext(LayerSlot)
  const layer = value?.layers[slot]
  return value && layer ? { frame: value.frame, layer, layers: value.layers } : null
}
