import { loadImage } from "./diecut"
import type { CanvasItem } from "./types"

export interface ExportOptions {
  width: number
  height: number
  backgroundColor: string
}

export async function exportCollageToPng(items: CanvasItem[], options: ExportOptions): Promise<Blob> {
  const canvas = document.createElement("canvas")
  canvas.width = options.width
  canvas.height = options.height
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Could not get 2d context")

  ctx.fillStyle = options.backgroundColor
  ctx.fillRect(0, 0, options.width, options.height)

  const sorted = [...items].sort((a, b) => a.zIndex - b.zIndex)

  for (const item of sorted) {
    const img = await loadImage(item.src)
    const height = item.width * (item.naturalHeight / item.naturalWidth)
    ctx.save()
    ctx.translate(item.x, item.y)
    ctx.rotate((item.rotation * Math.PI) / 180)
    ctx.drawImage(img, -item.width / 2, -height / 2, item.width, height)
    ctx.restore()
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob)
      else reject(new Error("Failed to export canvas"))
    }, "image/png", 1)
  })
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
