"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { nanoid } from "nanoid"
import {
  applyDiecut,
  loadImage,
  exportCollageToPng,
  downloadBlob,
  DEFAULT_DIECUT_OPTIONS,
  type DiecutOptions,
} from "@fun/canvas"
import { CanvasBoard } from "./canvas-board"
import { Sidebar } from "./sidebar"
import { CANVAS_SIZES, type CanvasSizeKey, type StickerItem } from "@/lib/types"

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error("Failed to read file"))
    reader.readAsDataURL(file)
  })
}

export function StickerCollageApp() {
  const [items, setItems] = useState<StickerItem[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [defaultDiecut, setDefaultDiecut] = useState<DiecutOptions>(DEFAULT_DIECUT_OPTIONS)
  const [sizeKey, setSizeKey] = useState<CanvasSizeKey>("square")
  const [backgroundColor, setBackgroundColor] = useState("#ffffff")
  const [isProcessing, setIsProcessing] = useState(false)

  const size = CANVAS_SIZES[sizeKey]
  const selected = items.find((i) => i.id === selectedId) ?? null
  const nextZIndex = useMemo(() => items.reduce((max, i) => Math.max(max, i.zIndex), 0) + 1, [items])

  const addFiles = useCallback(
    async (files: File[]) => {
      setIsProcessing(true)
      try {
        for (const file of files) {
          const originalSrc = await readFileAsDataUrl(file)
          const processed = await applyDiecut(originalSrc, defaultDiecut)
          const img = await loadImage(processed.dataUrl)
          const displayWidth = Math.min(size.width * 0.35, 320)
          const item: StickerItem = {
            id: nanoid(),
            src: processed.dataUrl,
            originalSrc,
            naturalWidth: img.naturalWidth,
            naturalHeight: img.naturalHeight,
            x: size.width / 2 + (Math.random() - 0.5) * size.width * 0.3,
            y: size.height / 2 + (Math.random() - 0.5) * size.height * 0.3,
            rotation: (Math.random() - 0.5) * 24,
            width: displayWidth,
            zIndex: nextZIndex,
            diecut: defaultDiecut,
          }
          setItems((prev) => [...prev, item])
          setSelectedId(item.id)
        }
      } finally {
        setIsProcessing(false)
      }
    },
    [defaultDiecut, nextZIndex, size.height, size.width],
  )

  const updateItem = useCallback((id: string, updates: Partial<StickerItem>) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...updates } : i)))
  }, [])

  const restyleSelected = useCallback(
    async (diecut: DiecutOptions) => {
      if (!selected) return
      const id = selected.id
      const originalSrc = selected.originalSrc
      setIsProcessing(true)
      try {
        const processed = await applyDiecut(originalSrc, diecut)
        const img = await loadImage(processed.dataUrl)
        updateItem(id, {
          src: processed.dataUrl,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          diecut,
        })
      } finally {
        setIsProcessing(false)
      }
    },
    [selected, updateItem],
  )

  const deleteSelected = useCallback(() => {
    if (!selectedId) return
    setItems((prev) => prev.filter((i) => i.id !== selectedId))
    setSelectedId(null)
  }, [selectedId])

  const duplicateSelected = useCallback(() => {
    if (!selected) return
    const copy: StickerItem = { ...selected, id: nanoid(), x: selected.x + 24, y: selected.y + 24, zIndex: nextZIndex }
    setItems((prev) => [...prev, copy])
    setSelectedId(copy.id)
  }, [selected, nextZIndex])

  const reorderSelected = useCallback(
    (direction: "front" | "back") => {
      if (!selectedId) return
      setItems((prev) => {
        const zs = prev.map((i) => i.zIndex)
        const target = direction === "front" ? Math.max(...zs, 0) + 1 : Math.min(...zs, 0) - 1
        return prev.map((i) => (i.id === selectedId ? { ...i, zIndex: target } : i))
      })
    },
    [selectedId],
  )

  const handleExport = useCallback(async () => {
    const blob = await exportCollageToPng(items, { width: size.width, height: size.height, backgroundColor })
    downloadBlob(blob, "sticker-collage.png")
  }, [items, size.width, size.height, backgroundColor])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        const active = document.activeElement
        if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) return
        e.preventDefault()
        deleteSelected()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [selectedId, deleteSelected])

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-neutral-950 text-white">
      <Sidebar
        onFiles={addFiles}
        isProcessing={isProcessing}
        defaultDiecut={defaultDiecut}
        onDefaultDiecutChange={setDefaultDiecut}
        selected={selected}
        onRestyleSelected={restyleSelected}
        onDeleteSelected={deleteSelected}
        onDuplicateSelected={duplicateSelected}
        onReorderSelected={reorderSelected}
        sizeKey={sizeKey}
        onSizeKeyChange={setSizeKey}
        backgroundColor={backgroundColor}
        onBackgroundColorChange={setBackgroundColor}
        onExport={handleExport}
        stickerCount={items.length}
      />
      <main className="relative flex-1">
        <CanvasBoard
          width={size.width}
          height={size.height}
          backgroundColor={backgroundColor}
          items={items}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onChangeItem={updateItem}
        />
      </main>
    </div>
  )
}
