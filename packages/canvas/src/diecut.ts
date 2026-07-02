import type { DiecutOptions } from "./types"

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error("Failed to load image"))
    img.src = src
  })
}

/**
 * Bakes a diecut-sticker look (a solid-color outline traced around the
 * image's alpha silhouette, plus an optional drop shadow) into a new PNG.
 * Outline is approximated by stamping a tinted silhouette of the image at
 * `thickness` radius around a circle, which is cheap and has no visible
 * gaps once the step count scales with thickness.
 */
export async function applyDiecut(
  src: string,
  options: DiecutOptions,
): Promise<{ dataUrl: string; width: number; height: number }> {
  const img = await loadImage(src)
  const pad = options.enabled ? Math.ceil(options.thickness) : 0
  const shadowMargin = options.shadow ? Math.ceil(options.thickness * 1.5 + 16) : 0
  const margin = pad + shadowMargin
  const width = img.naturalWidth + margin * 2
  const height = img.naturalHeight + margin * 2
  const cx = margin
  const cy = margin

  const composite = document.createElement("canvas")
  composite.width = width
  composite.height = height
  const cctx = composite.getContext("2d")
  if (!cctx) throw new Error("Could not get 2d context")

  if (pad > 0) {
    const silhouette = document.createElement("canvas")
    silhouette.width = img.naturalWidth
    silhouette.height = img.naturalHeight
    const sctx = silhouette.getContext("2d")
    if (!sctx) throw new Error("Could not get 2d context")
    sctx.drawImage(img, 0, 0)
    sctx.globalCompositeOperation = "source-in"
    sctx.fillStyle = options.color
    sctx.fillRect(0, 0, img.naturalWidth, img.naturalHeight)

    const steps = Math.max(16, Math.round(pad * 3))
    for (let i = 0; i < steps; i++) {
      const angle = (i / steps) * Math.PI * 2
      const ox = Math.cos(angle) * pad
      const oy = Math.sin(angle) * pad
      cctx.drawImage(silhouette, cx + ox, cy + oy)
    }
  }

  cctx.drawImage(img, cx, cy)

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Could not get 2d context")

  if (options.shadow) {
    ctx.shadowColor = "rgba(0, 0, 0, 0.35)"
    ctx.shadowBlur = Math.max(8, options.thickness)
    ctx.shadowOffsetY = Math.max(4, options.thickness * 0.4)
  }
  ctx.drawImage(composite, 0, 0)

  return { dataUrl: canvas.toDataURL("image/png"), width, height }
}
