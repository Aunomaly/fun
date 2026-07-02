"use client"

import { useCallback, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from "react"
import type { CanvasItem } from "./types"

const MIN_WIDTH = 24
const MAX_WIDTH = 2400

interface UseTransformableArgs {
  item: CanvasItem
  containerRef: RefObject<HTMLElement | null>
  onChange: (updates: Partial<CanvasItem>) => void
  onSelect: () => void
  /**
   * Ratio of on-screen px to canvas-unit px, i.e. containerRect.width / canvasWidth.
   * Needed because the board is displayed at a CSS `transform: scale()` to fit the
   * viewport while item coordinates stay in logical canvas units. Defaults to 1.
   */
  previewScale?: number
}

function capture(e: ReactPointerEvent) {
  ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
}

function release(e: ReactPointerEvent) {
  ;(e.currentTarget as Element).releasePointerCapture?.(e.pointerId)
}

export function useTransformable({ item, containerRef, onChange, onSelect, previewScale = 1 }: UseTransformableArgs) {
  const drag = useRef<{ startX: number; startY: number; itemX: number; itemY: number } | null>(null)
  const rotateDrag = useRef<{ centerX: number; centerY: number; startAngle: number; startRotation: number } | null>(null)
  const scaleDrag = useRef<{ centerX: number; centerY: number; startDist: number; startWidth: number } | null>(null)

  const getPoint = useCallback(
    (e: ReactPointerEvent) => {
      const rect = containerRef.current!.getBoundingClientRect()
      return { x: (e.clientX - rect.left) / previewScale, y: (e.clientY - rect.top) / previewScale }
    },
    [containerRef, previewScale],
  )

  const onBodyPointerDown = useCallback(
    (e: ReactPointerEvent) => {
      e.stopPropagation()
      onSelect()
      const p = getPoint(e)
      drag.current = { startX: p.x, startY: p.y, itemX: item.x, itemY: item.y }
      capture(e)
    },
    [getPoint, item.x, item.y, onSelect],
  )

  const onBodyPointerMove = useCallback(
    (e: ReactPointerEvent) => {
      if (!drag.current) return
      const p = getPoint(e)
      onChange({
        x: drag.current.itemX + (p.x - drag.current.startX),
        y: drag.current.itemY + (p.y - drag.current.startY),
      })
    },
    [getPoint, onChange],
  )

  const onBodyPointerUp = useCallback((e: ReactPointerEvent) => {
    drag.current = null
    release(e)
  }, [])

  const onRotatePointerDown = useCallback(
    (e: ReactPointerEvent) => {
      e.stopPropagation()
      const rect = containerRef.current!.getBoundingClientRect()
      const centerX = rect.left + item.x * previewScale
      const centerY = rect.top + item.y * previewScale
      const startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX)
      rotateDrag.current = { centerX, centerY, startAngle, startRotation: item.rotation }
      capture(e)
    },
    [containerRef, item.x, item.y, item.rotation, previewScale],
  )

  const onRotatePointerMove = useCallback(
    (e: ReactPointerEvent) => {
      if (!rotateDrag.current) return
      const { centerX, centerY, startAngle, startRotation } = rotateDrag.current
      const angle = Math.atan2(e.clientY - centerY, e.clientX - centerX)
      const delta = ((angle - startAngle) * 180) / Math.PI
      onChange({ rotation: startRotation + delta })
    },
    [onChange],
  )

  const onRotatePointerUp = useCallback((e: ReactPointerEvent) => {
    rotateDrag.current = null
    release(e)
  }, [])

  const onScalePointerDown = useCallback(
    (e: ReactPointerEvent) => {
      e.stopPropagation()
      const rect = containerRef.current!.getBoundingClientRect()
      const centerX = rect.left + item.x * previewScale
      const centerY = rect.top + item.y * previewScale
      const startDist = Math.max(Math.hypot(e.clientX - centerX, e.clientY - centerY), 1)
      scaleDrag.current = { centerX, centerY, startDist, startWidth: item.width }
      capture(e)
    },
    [containerRef, item.x, item.y, item.width, previewScale],
  )

  const onScalePointerMove = useCallback(
    (e: ReactPointerEvent) => {
      if (!scaleDrag.current) return
      const { centerX, centerY, startDist, startWidth } = scaleDrag.current
      const dist = Math.hypot(e.clientX - centerX, e.clientY - centerY)
      const nextWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, startWidth * (dist / startDist)))
      onChange({ width: nextWidth })
    },
    [onChange],
  )

  const onScalePointerUp = useCallback((e: ReactPointerEvent) => {
    scaleDrag.current = null
    release(e)
  }, [])

  return {
    body: {
      onPointerDown: onBodyPointerDown,
      onPointerMove: onBodyPointerMove,
      onPointerUp: onBodyPointerUp,
      onPointerCancel: onBodyPointerUp,
    },
    rotateHandle: {
      onPointerDown: onRotatePointerDown,
      onPointerMove: onRotatePointerMove,
      onPointerUp: onRotatePointerUp,
      onPointerCancel: onRotatePointerUp,
    },
    scaleHandle: {
      onPointerDown: onScalePointerDown,
      onPointerMove: onScalePointerMove,
      onPointerUp: onScalePointerUp,
      onPointerCancel: onScalePointerUp,
    },
  }
}
