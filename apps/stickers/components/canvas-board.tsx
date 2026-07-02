"use client"

import { useEffect, useRef, useState } from "react"
import { StickerNode } from "./sticker-node"
import type { StickerItem } from "@/lib/types"

interface CanvasBoardProps {
  width: number
  height: number
  backgroundColor: string
  items: StickerItem[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  onChangeItem: (id: string, updates: Partial<StickerItem>) => void
}

export function CanvasBoard({
  width,
  height,
  backgroundColor,
  items,
  selectedId,
  onSelect,
  onChangeItem,
}: CanvasBoardProps) {
  const wrapperRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const [previewScale, setPreviewScale] = useState(1)

  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return
    const compute = () => {
      const scale = Math.min(wrapper.clientWidth / width, wrapper.clientHeight / height, 1)
      setPreviewScale(scale > 0 ? scale : 1)
    }
    compute()
    const observer = new ResizeObserver(compute)
    observer.observe(wrapper)
    return () => observer.disconnect()
  }, [width, height])

  return (
    <div ref={wrapperRef} className="flex h-full w-full items-center justify-center overflow-hidden p-6">
      <div style={{ width: width * previewScale, height: height * previewScale }} className="relative">
        <div
          ref={stageRef}
          onPointerDown={() => onSelect(null)}
          className="checkerboard absolute left-0 top-0 origin-top-left overflow-hidden rounded-lg shadow-2xl"
          style={{
            width,
            height,
            transform: `scale(${previewScale})`,
            ...(backgroundColor !== "transparent" ? { backgroundColor } : {}),
          }}
        >
          {items.map((item) => (
            <StickerNode
              key={item.id}
              item={item}
              containerRef={stageRef}
              previewScale={previewScale}
              isSelected={item.id === selectedId}
              onSelect={() => onSelect(item.id)}
              onChange={(updates) => onChangeItem(item.id, updates)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
