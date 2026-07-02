"use client"

import type { RefObject } from "react"
import { useTransformable } from "@fun/canvas"
import type { StickerItem } from "@/lib/types"

interface StickerNodeProps {
  item: StickerItem
  containerRef: RefObject<HTMLDivElement | null>
  previewScale: number
  isSelected: boolean
  onSelect: () => void
  onChange: (updates: Partial<StickerItem>) => void
}

export function StickerNode({ item, containerRef, previewScale, isSelected, onSelect, onChange }: StickerNodeProps) {
  const height = item.width * (item.naturalHeight / item.naturalWidth)
  const { body, rotateHandle, scaleHandle } = useTransformable({
    item,
    containerRef,
    onChange,
    onSelect,
    previewScale,
  })

  return (
    <div
      className="absolute touch-none select-none"
      style={{
        left: item.x,
        top: item.y,
        width: item.width,
        height,
        zIndex: item.zIndex,
        transform: `translate(-50%, -50%) rotate(${item.rotation}deg)`,
      }}
      {...body}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.src} alt="" draggable={false} className="h-full w-full select-none" />
      {isSelected && (
        <>
          <div className="pointer-events-none absolute inset-0 rounded-md ring-2 ring-sky-400" />
          <div
            className="absolute left-1/2 top-0 h-4 w-4 -translate-x-1/2 -translate-y-8 cursor-grab rounded-full border-2 border-sky-400 bg-white"
            {...rotateHandle}
          />
          <div
            className="absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-full border-2 border-sky-400 bg-white"
            {...scaleHandle}
          />
        </>
      )}
    </div>
  )
}
