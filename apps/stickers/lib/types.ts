import type { CanvasItem, DiecutOptions } from "@fun/canvas"

export interface StickerItem extends CanvasItem {
  /** Raw uploaded image, before diecut processing — kept so restyling never compounds. */
  originalSrc: string
  diecut: DiecutOptions
}

export interface CanvasSizePreset {
  label: string
  width: number
  height: number
}

export const CANVAS_SIZES: Record<string, CanvasSizePreset> = {
  square: { label: "Square", width: 1080, height: 1080 },
  portrait: { label: "Portrait 4:5", width: 1080, height: 1350 },
  story: { label: "Story 9:16", width: 1080, height: 1920 },
  wide: { label: "Wide 16:9", width: 1920, height: 1080 },
}

export type CanvasSizeKey = keyof typeof CANVAS_SIZES
