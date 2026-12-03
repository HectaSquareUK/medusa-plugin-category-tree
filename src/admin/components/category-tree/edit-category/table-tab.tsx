import React, { useRef, useState } from "react"
import { Button, Input, Label, Text, toast } from "@medusajs/ui"
import {
  ArrowDownTray,
  ArrowLeftMini,
  ArrowRightMini,
  Photo,
  Plus,
  Trash,
} from "@medusajs/icons"
import { sdk } from "../../../lib/sdk"
import { DynamicTableData, TableMode } from "./types"

interface TableTabProps {
  tableMode: TableMode
  setTableMode: (mode: TableMode) => void
  tableImageUrl: string
  setTableImageUrl: (url: string) => void
  tableImageUrlFr: string
  setTableImageUrlFr: (url: string) => void
  tableImageAlt: string
  setTableImageAlt: (alt: string) => void
  tableData: DynamicTableData
  setTableData: React.Dispatch<React.SetStateAction<DynamicTableData>>
  defaultPreset: DynamicTableData | null
  hasExplicitConfig: boolean
  onDirty: () => void
}

const EMPTY_GRID: DynamicTableData = {
  title: "",
  subtitle: "",
  headers: ["Feature / Product", "Option A", "Option B"],
  rows: [
    ["Price", "", ""],
    ["Specs", "", ""],
  ],
  highlight_column: null,
}

export const TableTab: React.FC<TableTabProps> = ({
  tableMode,
  setTableMode,
  tableImageUrl,
  setTableImageUrl,
  tableImageUrlFr,
  setTableImageUrlFr,
  tableImageAlt,
  setTableImageAlt,
  tableData,
  setTableData,
  defaultPreset,
  hasExplicitConfig,
  onDirty,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const frFileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isUploadingFr, setIsUploadingFr] = useState(false)
  const [showFrenchOverride, setShowFrenchOverride] = useState(Boolean(tableImageUrlFr))
  const [manualUrl, setManualUrl] = useState("")

  const safeHeaders = tableData?.headers?.length ? tableData.headers : EMPTY_GRID.headers
  const safeRows = tableData?.rows?.length ? tableData.rows : EMPTY_GRID.rows

  const handleUpload = async (files: FileList | null, target: "primary" | "fr") => {
    if (!files || files.length === 0) return
    if (target === "primary") setIsUploading(true)
    else setIsUploadingFr(true)

    try {
      const res = await sdk.admin.upload.create({ files: Array.from(files) })
      const uploaded = res?.files?.[0]
      if (!uploaded?.url) throw new Error("Upload did not return a file URL")

      if (target === "primary") {
        setTableImageUrl(uploaded.url)
        if (tableMode !== "image") setTableMode("image")
      } else {
        setTableImageUrlFr(uploaded.url)
      }
      onDirty()
      toast.success("Table image uploaded. Click 'Save Category' to publish.")
    } catch (err: any) {
      toast.error(err?.message || "Failed to upload table image")
    } finally {
      if (target === "primary") {
        setIsUploading(false)
        if (fileInputRef.current) fileInputRef.current.value = ""
      } else {
        setIsUploadingFr(false)
        if (frFileInputRef.current) frFileInputRef.current.value = ""
      }
    }
  }

  const updateGrid = (updater: (prev: DynamicTableData) => DynamicTableData) => {
    setTableData((prev) => {
      const base: DynamicTableData = {
        title: prev?.title || "",
        subtitle: prev?.subtitle || "",
        headers: prev?.headers?.length ? [...prev.headers] : [...EMPTY_GRID.headers],
        rows: prev?.rows?.length ? prev.rows.map((r) => [...r]) : EMPTY_GRID.rows.map((r) => [...r]),
        highlight_column: prev?.highlight_column ?? null,
      }
      return updater(base)
    })
    if (tableMode !== "grid") setTableMode("grid")
    onDirty()
  }

  const handleHeaderChange = (colIdx: number, val: string) => {
    updateGrid((prev) => {
      const headers = [...prev.headers]
      headers[colIdx] = val
      return { ...prev, headers }
    })
  }

  const handleCellChange = (rowIdx: number, colIdx: number, val: string) => {
    updateGrid((prev) => {
      const rows = prev.rows.map((r) => [...r])
      if (!rows[rowIdx]) rows[rowIdx] = Array(prev.headers.length).fill("")
      rows[rowIdx][colIdx] = val
      return { ...prev, rows }
    })
  }

  const handleAddColumn = () => {
    updateGrid((prev) => ({
      ...prev,
      headers: [...prev.headers, `Column ${prev.headers.length + 1}`],
      rows: prev.rows.map((r) => [...r, ""]),
    }))
  }

  const handleRemoveColumn = (colIdx: number) => {
    if (safeHeaders.length <= 1) {
      toast.info("A table needs at least 1 column.")
      return
    }
    updateGrid((prev) => {
      const nextHighlight =
        prev.highlight_column === colIdx
          ? null
          : typeof prev.highlight_column === "number" && prev.highlight_column > colIdx
          ? prev.highlight_column - 1
          : prev.highlight_column
      return {
        ...prev,
        headers: prev.headers.filter((_, idx) => idx !== colIdx),
        rows: prev.rows.map((r) => r.filter((_, idx) => idx !== colIdx)),
        highlight_column: nextHighlight,
      }
    })
  }

  const handleMoveColumn = (colIdx: number, dir: -1 | 1) => {
    const targetIdx = colIdx + dir
    if (targetIdx < 0 || targetIdx >= safeHeaders.length) return
    updateGrid((prev) => {
      const headers = [...prev.headers]
      const [h] = headers.splice(colIdx, 1)
      headers.splice(targetIdx, 0, h)

      const rows = prev.rows.map((r) => {
        const copy = [...r]
        const [cell] = copy.splice(colIdx, 1)
        copy.splice(targetIdx, 0, cell ?? "")
        return copy
      })

      let nextHighlight = prev.highlight_column
      if (prev.highlight_column === colIdx) nextHighlight = targetIdx
      else if (prev.highlight_column === targetIdx) nextHighlight = colIdx

      return { ...prev, headers, rows, highlight_column: nextHighlight }
    })
  }

  const handleAddRow = () => {
    updateGrid((prev) => ({
      ...prev,
      rows: [...prev.rows, Array(prev.headers.length).fill("")],
    }))
  }

  const handleRemoveRow = (rowIdx: number) => {
    if (safeRows.length <= 1) {
      toast.info("Keep at least 1 row, or switch Table Mode to 'None (Hidden)'.")
      return
    }
    updateGrid((prev) => ({
      ...prev,
      rows: prev.rows.filter((_, idx) => idx !== rowIdx),
    }))
  }

  const handleMoveRow = (rowIdx: number, dir: -1 | 1) => {
    const targetIdx = rowIdx + dir
    if (targetIdx < 0 || targetIdx >= safeRows.length) return
    updateGrid((prev) => {
      const rows = [...prev.rows]
      const [item] = rows.splice(rowIdx, 1)
      rows.splice(targetIdx, 0, item)
      return { ...prev, rows }
    })
  }

  // Excel / Google Sheets multi-cell TSV paste handler
  const handleCellPaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
    startRow: number,
    startCol: number,
    isHeader: boolean = false
  ) => {
    const raw = e.clipboardData.getData("text/plain")
    if (!raw || (!raw.includes("\t") && !raw.includes("\n"))) return

    e.preventDefault()
    const parsedRows = raw
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .split("\n")
      .filter((line, i, arr) => line.length > 0 || i < arr.length - 1)
      .map((line) => line.split("\t"))

    if (parsedRows.length === 0) return

    updateGrid((prev) => {
      const maxColsNeeded = Math.max(
        prev.headers.length,
        startCol + Math.max(...parsedRows.map((r) => r.length))
      )
      const headers = [...prev.headers]
      while (headers.length < maxColsNeeded) {
        headers.push(`Column ${headers.length + 1}`)
      }

      const rows = prev.rows.map((r) => {
        const copy = [...r]
        while (copy.length < maxColsNeeded) copy.push("")
        return copy
      })

      parsedRows.forEach((pRow, rOffset) => {
        if (isHeader && rOffset === 0) {
          pRow.forEach((val, cOffset) => {
            headers[startCol + cOffset] = val.trim()
          })
        } else {
          const targetRowIdx = isHeader ? rOffset - 1 : startRow + rOffset
          while (rows.length <= targetRowIdx) {
            rows.push(Array(maxColsNeeded).fill(""))
          }
          pRow.forEach((val, cOffset) => {
            rows[targetRowIdx][startCol + cOffset] = val.trim()
          })
        }
      })

      return { ...prev, headers, rows }
    })
    toast.success("Pasted spreadsheet cells into table!")
  }

  const handleLoadDefaultPreset = () => {
    if (!defaultPreset) return
    setTableData({
      title: defaultPreset.title || "",
      subtitle: defaultPreset.subtitle || "",
      headers: [...defaultPreset.headers],
      rows: defaultPreset.rows.map((r) => [...r]),
      highlight_column: defaultPreset.highlight_column ?? null,
    })
    setTableMode("grid")
    onDirty()
    toast.success("Loaded default category comparison table into editor.")
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header + Mode Selector */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Label className="text-xs font-semibold">Category Comparison Table</Label>
            <Text size="xsmall" className="text-ui-fg-muted">
              Choose whether to show an uploaded comparison image, an editable Excel-like table, or hide the table completely.
            </Text>
          </div>
          {!hasExplicitConfig && defaultPreset && (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200">
              Using built-in default table (edit or upload an image to customize)
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1">
          <button
            type="button"
            onClick={() => {
              setTableMode("none")
              onDirty()
            }}
            className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
              tableMode === "none"
                ? "border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20"
                : "border-ui-border-base bg-ui-bg-base hover:bg-ui-bg-subtle"
            }`}
          >
            <div className="text-xs font-semibold text-ui-fg-base">None (Hidden)</div>
            <div className="text-[11px] text-ui-fg-muted mt-0.5">
              Do not display any comparison table on this category page.
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setTableMode("image")
              onDirty()
            }}
            className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
              tableMode === "image"
                ? "border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20"
                : "border-ui-border-base bg-ui-bg-base hover:bg-ui-bg-subtle"
            }`}
          >
            <div className="text-xs font-semibold text-ui-fg-base">Uploaded Table Image</div>
            <div className="text-[11px] text-ui-fg-muted mt-0.5">
              Upload a custom table graphic (PNG/WebP/JPG) to replace the table.
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              setTableMode("grid")
              onDirty()
            }}
            className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
              tableMode === "grid"
                ? "border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20"
                : "border-ui-border-base bg-ui-bg-base hover:bg-ui-bg-subtle"
            }`}
          >
            <div className="text-xs font-semibold text-ui-fg-base">Excel-Like Dynamic Sheet</div>
            <div className="text-[11px] text-ui-fg-muted mt-0.5">
              Edit cells, add rows/columns, or paste directly from Excel.
            </div>
          </button>
        </div>
      </div>

      {/* MODE 1: NONE */}
      {tableMode === "none" && (
        <div className="p-6 rounded-xl border border-dashed border-ui-border-base bg-ui-bg-subtle/30 text-center">
          <Text size="small" className="font-medium text-ui-fg-base">
            Table Hidden on Storefront
          </Text>
          <Text size="xsmall" className="text-ui-fg-muted mt-1">
            No comparison table or image will appear on this category page. Click{" "}
            <strong>Save Category</strong> to apply.
          </Text>
        </div>
      )}

      {/* MODE 2: IMAGE UPLOAD */}
      {tableMode === "image" && (
        <div className="flex flex-col gap-4 pt-2 border-t border-ui-border-base">
          {/* Size Instructions Banner */}
          <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 flex flex-col gap-1">
            <div className="font-semibold">Recommended Table Image Dimensions & Format</div>
            <ul className="list-disc list-inside text-[11px] space-y-0.5 text-blue-800">
              <li>
                <strong>Recommended Width:</strong> <code>1600px – 2400px</code> wide (minimum <code>1200px</code> for sharp retina text).
              </li>
              <li>
                <strong>Recommended Aspect Ratio:</strong> Landscape <code>2.5:1</code> to <code>4:1</code> (e.g. <code>2000 × 650 px</code>).
              </li>
              <li>
                <strong>Format:</strong> <code>PNG</code> or <code>WebP</code> (keeps table text crisp without JPEG artifacts), max <code>5 MB</code>.
              </li>
            </ul>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
            onChange={(e) => handleUpload(e.target.files, "primary")}
            className="hidden"
          />

          {!tableImageUrl ? (
            <div
              onDragOver={(e) => {
                e.preventDefault()
                e.stopPropagation()
              }}
              onDrop={(e) => {
                e.preventDefault()
                e.stopPropagation()
                if (!isUploading) handleUpload(e.dataTransfer.files, "primary")
              }}
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-ui-border-strong hover:border-ui-border-interactive rounded-xl p-7 flex flex-col items-center justify-center gap-2 bg-ui-bg-subtle/30 hover:bg-ui-bg-subtle/60 transition-colors cursor-pointer text-center"
            >
              <div className="w-10 h-10 rounded-full bg-ui-bg-base border border-ui-border-base flex items-center justify-center text-ui-fg-subtle shadow-2xs">
                <ArrowDownTray className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-ui-fg-base">
                {isUploading ? "Uploading table image…" : "Click to upload or drag & drop table image"}
              </span>
              <span className="text-[11px] text-ui-fg-muted">
                PNG, WebP, JPG or SVG • If left empty, no table will be shown
              </span>
            </div>
          ) : (
            <div className="rounded-xl border border-ui-border-base overflow-hidden bg-ui-bg-base shadow-xs">
              <div className="px-3 py-2 bg-ui-bg-subtle/50 border-b border-ui-border-base flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-ui-fg-base flex items-center gap-1.5">
                  <Photo className="w-4 h-4 text-blue-600" />
                  Table Image Preview
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="small"
                    variant="secondary"
                    isLoading={isUploading}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Replace Image
                  </Button>
                  <Button
                    type="button"
                    size="small"
                    variant="danger"
                    onClick={() => {
                      setTableImageUrl("")
                      onDirty()
                    }}
                  >
                    <Trash className="w-3.5 h-3.5 mr-1" /> Remove
                  </Button>
                </div>
              </div>
              <div className="p-3 bg-white flex items-center justify-center">
                <img
                  src={tableImageUrl}
                  alt={tableImageAlt || "Category table preview"}
                  className="max-h-80 w-auto object-contain rounded-lg border border-ui-border-base"
                />
              </div>
            </div>
          )}

          {/* Manual URL + Alt Text */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <Label className="text-[11px] text-ui-fg-muted mb-1 block">
                  Or Paste Image URL
                </Label>
                <Input
                  size="small"
                  placeholder="https://..."
                  value={manualUrl || tableImageUrl}
                  onChange={(e) => {
                    setManualUrl(e.target.value)
                    setTableImageUrl(e.target.value)
                    onDirty()
                  }}
                />
              </div>
            </div>
            <div>
              <Label className="text-[11px] text-ui-fg-muted mb-1 block">
                Accessible Alt Text (Optional)
              </Label>
              <Input
                size="small"
                placeholder="e.g. Embroidery thread price comparison table"
                value={tableImageAlt}
                onChange={(e) => {
                  setTableImageAlt(e.target.value)
                  onDirty()
                }}
              />
            </div>
          </div>

          {/* Optional French Image Override */}
          <div className="pt-2 border-t border-ui-border-base">
            <button
              type="button"
              onClick={() => setShowFrenchOverride((v) => !v)}
              className="text-xs font-medium text-blue-600 hover:underline cursor-pointer"
            >
              {showFrenchOverride
                ? "▾ Hide French (FR) Image Override"
                : "+ Add Separate French (FR) Image Override (Optional)"}
            </button>

            {showFrenchOverride && (
              <div className="mt-3 p-3 rounded-xl border border-ui-border-base bg-ui-bg-subtle/30 flex flex-col gap-2">
                <input
                  ref={frFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                  onChange={(e) => handleUpload(e.target.files, "fr")}
                  className="hidden"
                />
                <div className="flex items-center justify-between gap-2">
                  <Text size="xsmall" className="text-ui-fg-muted">
                    Shown on French (<code>/fr</code>) storefront routes. Falls back to primary image if empty.
                  </Text>
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      size="small"
                      variant="secondary"
                      isLoading={isUploadingFr}
                      onClick={() => frFileInputRef.current?.click()}
                    >
                      {tableImageUrlFr ? "Replace FR Image" : "Upload FR Image"}
                    </Button>
                    {tableImageUrlFr && (
                      <Button
                        type="button"
                        size="small"
                        variant="danger"
                        onClick={() => {
                          setTableImageUrlFr("")
                          onDirty()
                        }}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
                {tableImageUrlFr && (
                  <img
                    src={tableImageUrlFr}
                    alt="French table preview"
                    className="max-h-56 w-auto object-contain rounded-lg border border-ui-border-base bg-white p-2"
                  />
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODE 3: EXCEL-LIKE DYNAMIC SHEET */}
      {tableMode === "grid" && (
        <div className="flex flex-col gap-3 pt-2 border-t border-ui-border-base">
          {/* Title & Subtitle */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-[11px] font-medium mb-1 block">
                Table Heading (Optional)
              </Label>
              <Input
                size="small"
                placeholder="e.g. Three lines. One machine."
                value={tableData?.title || ""}
                onChange={(e) => updateGrid((prev) => ({ ...prev, title: e.target.value }))}
              />
            </div>
            <div>
              <Label className="text-[11px] font-medium mb-1 block">
                Table Subtitle (Optional)
              </Label>
              <Input
                size="small"
                placeholder="e.g. All polyester · 5000 m cones"
                value={tableData?.subtitle || ""}
                onChange={(e) => updateGrid((prev) => ({ ...prev, subtitle: e.target.value }))}
              />
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-ui-bg-subtle/60 px-3 py-2 rounded-xl border border-ui-border-base">
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" size="small" variant="secondary" onClick={handleAddRow}>
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Row
              </Button>
              <Button type="button" size="small" variant="secondary" onClick={handleAddColumn}>
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Column
              </Button>
              {defaultPreset && (
                <Button
                  type="button"
                  size="small"
                  variant="secondary"
                  onClick={handleLoadDefaultPreset}
                >
                  Reset to Default Table
                </Button>
              )}
            </div>
            <span className="text-[11px] text-ui-fg-muted">
              Tip: Copy cells in Excel / Google Sheets and <strong>Ctrl+V</strong> into any cell below.
            </span>
          </div>

          {/* Spreadsheet Grid */}
          <div className="overflow-x-auto rounded-xl border border-ui-border-base bg-white shadow-2xs">
            <table className="w-full border-collapse text-xs min-w-[600px]">
              <thead>
                <tr className="bg-slate-800 text-white">
                  <th className="w-16 p-2 text-center text-[10px] font-semibold uppercase tracking-wider border-r border-slate-700">
                    Row
                  </th>
                  {safeHeaders.map((header, colIdx) => {
                    const isHighlighted = tableData?.highlight_column === colIdx
                    return (
                      <th
                        key={colIdx}
                        className={`p-2 border-r border-slate-700 min-w-[145px] align-top ${
                          isHighlighted ? "bg-[#8A1E18]" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1.5">
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              disabled={colIdx === 0}
                              onClick={() => handleMoveColumn(colIdx, -1)}
                              className="p-0.5 text-white/70 hover:text-white disabled:opacity-30 cursor-pointer"
                              title="Move column left"
                            >
                              <ArrowLeftMini className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={colIdx === safeHeaders.length - 1}
                              onClick={() => handleMoveColumn(colIdx, 1)}
                              className="p-0.5 text-white/70 hover:text-white disabled:opacity-30 cursor-pointer"
                              title="Move column right"
                            >
                              <ArrowRightMini className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              updateGrid((prev) => ({
                                ...prev,
                                highlight_column:
                                  prev.highlight_column === colIdx ? null : colIdx,
                              }))
                            }
                            className={`px-1.5 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                              isHighlighted
                                ? "bg-white text-[#8A1E18]"
                                : "bg-white/15 text-white/80 hover:bg-white/25"
                            }`}
                            title="Highlight column in Superpunch Red"
                          >
                            {isHighlighted ? "★ Highlighted" : "☆ Highlight"}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemoveColumn(colIdx)}
                            className="p-0.5 text-white/70 hover:text-rose-300 cursor-pointer"
                            title="Delete column"
                          >
                            <Trash className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <input
                          type="text"
                          value={header}
                          onChange={(e) => handleHeaderChange(colIdx, e.target.value)}
                          onPaste={(e) => handleCellPaste(e, 0, colIdx, true)}
                          placeholder={`Header ${colIdx + 1}`}
                          className="w-full rounded bg-white/95 text-slate-900 px-2 py-1.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400"
                        />
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-ui-border-base">
                {safeRows.map((row, rowIdx) => (
                  <tr key={rowIdx} className="hover:bg-slate-50/70">
                    <td className="p-1.5 text-center bg-slate-50 border-r border-ui-border-base align-middle">
                      <div className="flex items-center justify-center gap-1">
                        <span className="text-[10px] font-mono text-ui-fg-muted w-4">
                          {rowIdx + 1}
                        </span>
                        <div className="flex flex-col">
                          <button
                            type="button"
                            disabled={rowIdx === 0}
                            onClick={() => handleMoveRow(rowIdx, -1)}
                            className="text-[10px] leading-none text-ui-fg-muted hover:text-ui-fg-base disabled:opacity-30 cursor-pointer"
                            title="Move row up"
                          >
                            ▲
                          </button>
                          <button
                            type="button"
                            disabled={rowIdx === safeRows.length - 1}
                            onClick={() => handleMoveRow(rowIdx, 1)}
                            className="text-[10px] leading-none text-ui-fg-muted hover:text-ui-fg-base disabled:opacity-30 cursor-pointer"
                            title="Move row down"
                          >
                            ▼
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(rowIdx)}
                          className="p-0.5 text-ui-fg-muted hover:text-rose-600 cursor-pointer"
                          title="Delete row"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>

                    {safeHeaders.map((_, colIdx) => {
                      const isHighlighted = tableData?.highlight_column === colIdx
                      return (
                        <td
                          key={colIdx}
                          className={`p-1.5 border-r border-ui-border-base ${
                            colIdx === 0
                              ? "bg-slate-100/70 font-medium"
                              : isHighlighted
                              ? "bg-red-50/40"
                              : ""
                          }`}
                        >
                          <input
                            type="text"
                            value={row[colIdx] ?? ""}
                            onChange={(e) => handleCellChange(rowIdx, colIdx, e.target.value)}
                            onPaste={(e) => handleCellPaste(e, rowIdx, colIdx, false)}
                            placeholder={colIdx === 0 ? "Row label…" : "Value…"}
                            className="w-full rounded border border-transparent hover:border-ui-border-base focus:border-blue-500 bg-transparent focus:bg-white px-2 py-1.5 text-xs text-slate-900 focus:outline-none"
                          />
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

