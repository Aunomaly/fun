"use client"

import type { DiecutOptions } from "@fun/canvas"
import { UploadDropzone } from "./upload-dropzone"
import { CANVAS_SIZES, type CanvasSizeKey, type StickerItem } from "@/lib/types"

interface SidebarProps {
  onFiles: (files: File[]) => void
  isProcessing: boolean
  defaultDiecut: DiecutOptions
  onDefaultDiecutChange: (options: DiecutOptions) => void
  selected: StickerItem | null
  onRestyleSelected: (options: DiecutOptions) => void
  onDeleteSelected: () => void
  onDuplicateSelected: () => void
  onReorderSelected: (direction: "front" | "back") => void
  sizeKey: CanvasSizeKey
  onSizeKeyChange: (key: CanvasSizeKey) => void
  backgroundColor: string
  onBackgroundColorChange: (color: string) => void
  onExport: () => void
  stickerCount: number
}

function DiecutControls({
  value,
  onChange,
}: {
  value: DiecutOptions
  onChange: (options: DiecutOptions) => void
}) {
  return (
    <div className="space-y-3">
      <label className="flex items-center justify-between text-xs text-white/70">
        <span>Diecut outline</span>
        <input
          type="checkbox"
          checked={value.enabled}
          onChange={(e) => onChange({ ...value, enabled: e.target.checked })}
        />
      </label>
      <label className="block text-xs text-white/70">
        Thickness
        <input
          type="range"
          min={2}
          max={30}
          value={value.thickness}
          disabled={!value.enabled}
          onChange={(e) => onChange({ ...value, thickness: Number(e.target.value) })}
          className="mt-1 w-full disabled:opacity-40"
        />
      </label>
      <label className="flex items-center justify-between text-xs text-white/70">
        <span>Outline color</span>
        <input
          type="color"
          value={value.color}
          disabled={!value.enabled}
          onChange={(e) => onChange({ ...value, color: e.target.value })}
          className="h-6 w-10 cursor-pointer rounded border-0 bg-transparent disabled:opacity-40"
        />
      </label>
      <label className="flex items-center justify-between text-xs text-white/70">
        <span>Drop shadow</span>
        <input
          type="checkbox"
          checked={value.shadow}
          onChange={(e) => onChange({ ...value, shadow: e.target.checked })}
        />
      </label>
    </div>
  )
}

export function Sidebar({
  onFiles,
  isProcessing,
  defaultDiecut,
  onDefaultDiecutChange,
  selected,
  onRestyleSelected,
  onDeleteSelected,
  onDuplicateSelected,
  onReorderSelected,
  sizeKey,
  onSizeKeyChange,
  backgroundColor,
  onBackgroundColorChange,
  onExport,
  stickerCount,
}: SidebarProps) {
  const isTransparent = backgroundColor === "transparent"

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col gap-6 overflow-y-auto border-r border-white/10 bg-neutral-900 p-5">
      <div>
        <h1 className="text-lg font-semibold">Sticker Collage</h1>
        <p className="mt-1 text-xs text-white/50">Drop in images, style them as diecut stickers, arrange &amp; export.</p>
      </div>

      <section className="space-y-3">
        <UploadDropzone onFiles={onFiles} />
        {isProcessing && <p className="text-xs text-white/50">Processing…</p>}
        <h2 className="text-xs font-semibold uppercase tracking-wide text-white/40">Default style for new stickers</h2>
        <DiecutControls value={defaultDiecut} onChange={onDefaultDiecutChange} />
      </section>

      {selected && (
        <section className="space-y-3 rounded-lg border border-white/10 p-3">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-white/40">Selected sticker</h2>
          <DiecutControls value={selected.diecut} onChange={onRestyleSelected} />
          <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
            <button onClick={onDuplicateSelected} className="rounded bg-white/10 px-2 py-1.5 hover:bg-white/20">
              Duplicate
            </button>
            <button onClick={onDeleteSelected} className="rounded bg-red-500/20 px-2 py-1.5 text-red-300 hover:bg-red-500/30">
              Delete
            </button>
            <button onClick={() => onReorderSelected("front")} className="rounded bg-white/10 px-2 py-1.5 hover:bg-white/20">
              Bring to front
            </button>
            <button onClick={() => onReorderSelected("back")} className="rounded bg-white/10 px-2 py-1.5 hover:bg-white/20">
              Send to back
            </button>
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-white/40">Canvas</h2>
        <select
          value={sizeKey}
          onChange={(e) => onSizeKeyChange(e.target.value as CanvasSizeKey)}
          className="w-full rounded bg-white/10 px-2 py-1.5 text-sm"
        >
          {Object.entries(CANVAS_SIZES).map(([key, preset]) => (
            <option key={key} value={key}>
              {preset.label} ({preset.width}×{preset.height})
            </option>
          ))}
        </select>
        <label className="flex items-center justify-between text-xs text-white/70">
          <span>Transparent background</span>
          <input
            type="checkbox"
            checked={isTransparent}
            onChange={(e) => onBackgroundColorChange(e.target.checked ? "transparent" : "#ffffff")}
          />
        </label>
        {!isTransparent && (
          <label className="flex items-center justify-between text-xs text-white/70">
            <span>Background color</span>
            <input
              type="color"
              value={backgroundColor}
              onChange={(e) => onBackgroundColorChange(e.target.value)}
              className="h-6 w-10 cursor-pointer rounded border-0 bg-transparent"
            />
          </label>
        )}
      </section>

      <div className="mt-auto space-y-2">
        <p className="text-xs text-white/40">{stickerCount} sticker{stickerCount === 1 ? "" : "s"} on canvas</p>
        <button
          onClick={onExport}
          disabled={stickerCount === 0}
          className="w-full rounded-lg bg-sky-500 px-3 py-2 text-sm font-medium text-white hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Export PNG
        </button>
      </div>
    </aside>
  )
}
