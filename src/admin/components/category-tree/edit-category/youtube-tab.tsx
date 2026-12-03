import React from "react"
import { Button, Input } from "@medusajs/ui"
import { ArrowLeftMini, ArrowRightMini, Plus, Trash } from "@medusajs/icons"
import { extractYouTubeVideoId } from "./types"

interface YoutubeTabProps {
  youtubeUrls: string[]
  newYoutubeInput: string
  setNewYoutubeInput: (val: string) => void
  handleAddYoutube: () => void
  handleRemoveYoutube: (index: number) => void
  handleMoveYoutube: (index: number, direction: "up" | "down") => void
  youtubeUrlsFr: string[]
  newYoutubeInputFr: string
  setNewYoutubeInputFr: (val: string) => void
  handleAddYoutubeFr: () => void
  handleRemoveYoutubeFr: (index: number) => void
  handleMoveYoutubeFr: (index: number, direction: "up" | "down") => void
}

interface YoutubeSectionProps {
  title: string
  description: string
  emptyText: string
  placeholder: string
  urls: string[]
  inputValue: string
  onInputChange: (val: string) => void
  onAdd: () => void
  onRemove: (index: number) => void
  onMove: (index: number, direction: "up" | "down") => void
  badge?: string
  keyPrefix: string
}

const YoutubeVideoSection: React.FC<YoutubeSectionProps> = ({
  title,
  description,
  emptyText,
  placeholder,
  urls,
  inputValue,
  onInputChange,
  onAdd,
  onRemove,
  onMove,
  badge,
  keyPrefix,
}) => {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-xs font-semibold text-ui-fg-base">{title}</h4>
            {badge && (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                {badge}
              </span>
            )}
          </div>
          <p className="text-xs text-ui-fg-muted mt-0.5">{description}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 w-full">
        <div className="flex-1 min-w-[300px] sm:min-w-[440px]">
          <Input
            size="small"
            placeholder={placeholder}
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            className="w-full text-xs"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                onAdd()
              }
            }}
          />
        </div>
        <Button
          size="small"
          type="button"
          variant="secondary"
          onClick={onAdd}
          className="flex items-center gap-1 text-xs flex-shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Video</span>
        </Button>
      </div>

      {urls.length === 0 ? (
        <div className="p-6 text-center text-xs text-ui-fg-muted border border-dashed border-ui-border-base rounded-xl">
          {emptyText}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {urls.map((url, index) => {
            const id = extractYouTubeVideoId(url)
            const thumb = id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : null
            return (
              <div
                key={`${keyPrefix}-${url}-${index}`}
                className="flex flex-col border border-ui-border-base rounded-xl overflow-hidden bg-ui-bg-subtle/40 shadow-xs"
              >
                <div className="relative aspect-video bg-black/80 overflow-hidden flex items-center justify-center">
                  {thumb ? (
                    <img src={thumb} alt={`YouTube Preview #${index + 1}`} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs text-white">Video</span>
                  )}
                  <span
                    className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold shadow-xs ${
                      index === 0
                        ? "bg-rose-600 text-white"
                        : "bg-black/75 text-white"
                    }`}
                  >
                    {index === 0 ? "#1 · First" : `#${index + 1}`}
                  </span>
                </div>
                <div className="px-2 pt-2 pb-1">
                  <span className="text-[10px] text-ui-fg-muted truncate block font-mono" title={url}>
                    {url}
                  </span>
                </div>
                <div className="px-2 pb-2 pt-1 flex items-center justify-between gap-2 border-t border-ui-border-base/60 bg-ui-bg-base/70">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => onMove(index, "up")}
                      className="p-1 text-ui-fg-subtle hover:text-ui-fg-base disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer rounded hover:bg-ui-bg-subtle transition-colors"
                      title="Move left (higher rank)"
                    >
                      <ArrowLeftMini className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-[10px] font-mono font-semibold text-ui-fg-muted px-0.5 select-none">
                      #{index + 1}
                    </span>
                    <button
                      type="button"
                      disabled={index === urls.length - 1}
                      onClick={() => onMove(index, "down")}
                      className="p-1 text-ui-fg-subtle hover:text-ui-fg-base disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer rounded hover:bg-ui-bg-subtle transition-colors"
                      title="Move right (lower rank)"
                    >
                      <ArrowRightMini className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemove(index)}
                    className="p-1 text-ui-fg-subtle hover:text-rose-600 rounded hover:bg-ui-bg-subtle transition-colors cursor-pointer"
                    title="Remove video"
                  >
                    <Trash className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export const YoutubeTab: React.FC<YoutubeTabProps> = ({
  youtubeUrls,
  newYoutubeInput,
  setNewYoutubeInput,
  handleAddYoutube,
  handleRemoveYoutube,
  handleMoveYoutube,
  youtubeUrlsFr,
  newYoutubeInputFr,
  setNewYoutubeInputFr,
  handleAddYoutubeFr,
  handleRemoveYoutubeFr,
  handleMoveYoutubeFr,
}) => {
  return (
    <div className="flex flex-col gap-6">
      <YoutubeVideoSection
        keyPrefix="primary"
        title="Category Demonstration Videos (Primary / English)"
        description="Attach YouTube video links for category pages. Use the Left/Right arrows below each card to rank which plays #1 first, then click Save Category."
        emptyText="No primary demonstration videos attached yet."
        placeholder="Paste YouTube watch URL, shorts, or video ID…"
        urls={youtubeUrls}
        inputValue={newYoutubeInput}
        onInputChange={setNewYoutubeInput}
        onAdd={handleAddYoutube}
        onRemove={handleRemoveYoutube}
        onMove={handleMoveYoutube}
      />

      <div className="border-t border-ui-border-base pt-5">
        <YoutubeVideoSection
          keyPrefix="fr"
          title="French YouTube Videos (Optional Override)"
          badge="FR Only"
          description="Shown automatically when visitors switch the storefront to French. Rank independently with the Left/Right arrows, then click Save Category."
          emptyText="No French video overrides added yet (French storefront will use Primary videos)."
          placeholder="Paste French YouTube watch URL, shorts, or video ID…"
          urls={youtubeUrlsFr}
          inputValue={newYoutubeInputFr}
          onInputChange={setNewYoutubeInputFr}
          onAdd={handleAddYoutubeFr}
          onRemove={handleRemoveYoutubeFr}
          onMove={handleMoveYoutubeFr}
        />
      </div>
    </div>
  )
}
