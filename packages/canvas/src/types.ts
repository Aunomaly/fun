export interface CanvasItem {
  id: string
  /** Data URL for the (already diecut-processed) image */
  src: string
  naturalWidth: number
  naturalHeight: number
  /** Center position within the canvas, in px */
  x: number
  y: number
  /** Degrees */
  rotation: number
  /** Rendered width in px; height is derived from the image's aspect ratio */
  width: number
  zIndex: number
}

export interface DiecutOptions {
  enabled: boolean
  thickness: number
  color: string
  shadow: boolean
}

export const DEFAULT_DIECUT_OPTIONS: DiecutOptions = {
  enabled: true,
  thickness: 10,
  color: "#ffffff",
  shadow: true,
}
