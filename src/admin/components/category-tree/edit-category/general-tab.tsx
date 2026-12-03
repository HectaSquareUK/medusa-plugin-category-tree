import React from "react"
import { Button, Input, Label, Switch, Text, Textarea } from "@medusajs/ui"
import { Trash } from "@medusajs/icons"

interface GeneralTabProps {
  name: string
  setName: (val: string) => void
  handle: string
  setHandle: (val: string) => void
  nameFr: string
  setNameFr: (val: string) => void
  handleFr: string
  setHandleFr: (val: string) => void
  descriptionFr: string
  setDescriptionFr: (val: string) => void
  rank: number
  setRank: React.Dispatch<React.SetStateAction<number>>
  description: string
  setDescription: (val: string) => void
  isActive: boolean
  setIsActive: (val: boolean) => void
  isInternal: boolean
  setIsInternal: (val: boolean) => void
  onDirty: () => void
  onDelete: () => void
  isDeleting: boolean
}

const normalizeFrenchSlug = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")

export const GeneralTab: React.FC<GeneralTabProps> = ({
  name,
  setName,
  handle,
  setHandle,
  nameFr,
  setNameFr,
  handleFr,
  setHandleFr,
  descriptionFr,
  setDescriptionFr,
  rank,
  setRank,
  description,
  setDescription,
  isActive,
  setIsActive,
  isInternal,
  setIsInternal,
  onDirty,
  onDelete,
  isDeleting,
}) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="edit-name" className="text-xs font-semibold">
          Category Name *
        </Label>
        <Input
          id="edit-name"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            onDirty()
          }}
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="edit-handle" className="text-xs font-semibold">
          Handle (URL Slug)
        </Label>
        <Input
          id="edit-handle"
          value={handle}
          onChange={(e) => {
            setHandle(e.target.value)
            onDirty()
          }}
          placeholder="e.g. rayon-embroidery-thread"
        />
      </div>

      {/* Direct Rank Modifier */}
      <div className="flex flex-col gap-1.5 p-3 rounded-xl border border-ui-border-base bg-ui-bg-subtle/50">
        <div className="flex items-center justify-between">
          <Label htmlFor="edit-rank" className="text-xs font-semibold">
            Storefront Ranking (Sort Order)
          </Label>
          <span className="text-[10px] font-mono text-ui-fg-muted">
            Controls Storefront 2 & Monfil
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Input
            id="edit-rank"
            type="number"
            size="small"
            value={rank}
            onChange={(e) => {
              setRank(Number(e.target.value))
              onDirty()
            }}
            className="w-24"
          />
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setRank((r) => Math.max(0, r - 1))
                onDirty()
              }}
              className="px-2 py-1 text-xs font-medium rounded border border-ui-border-base bg-ui-bg-base hover:bg-ui-bg-subtle transition-colors cursor-pointer"
              title="Move Earlier in Storefront"
            >
              ↑ Earlier
            </button>
            <button
              type="button"
              onClick={() => {
                setRank((r) => r + 1)
                onDirty()
              }}
              className="px-2 py-1 text-xs font-medium rounded border border-ui-border-base bg-ui-bg-base hover:bg-ui-bg-subtle transition-colors cursor-pointer"
              title="Move Later in Storefront"
            >
              ↓ Later
            </button>
            <button
              type="button"
              onClick={() => {
                setRank(0)
                onDirty()
              }}
              className="px-2 py-1 text-xs font-medium rounded border border-ui-border-base bg-ui-bg-base hover:bg-ui-bg-subtle transition-colors cursor-pointer"
              title="Set as First Category"
            >
              Top (#0)
            </button>
          </div>
        </div>
        <p className="text-[11px] text-ui-fg-muted leading-relaxed">
          Categories are sorted by rank ASC (0, 1, 2...). Lower numbers appear first on your storefront navigation menu.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="edit-desc" className="text-xs font-semibold">
          Description
        </Label>
        <Textarea
          id="edit-desc"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value)
            onDirty()
          }}
          rows={3}
        />
      </div>

      {/* French (fr-CA) Localization & URL Slug */}
      <div className="flex flex-col gap-3 p-3.5 rounded-xl border border-ui-border-base bg-ui-bg-subtle/40">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-ui-fg-base">
            French Localization &amp; URL Slug (fr-CA)
          </span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">
            Superpunch FR
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <Label htmlFor="edit-name-fr" className="text-xs font-medium">
              French Category Name (fr-CA)
            </Label>
            <Input
              id="edit-name-fr"
              value={nameFr}
              placeholder="e.g. Fils à broder"
              onChange={(e) => {
                const nextName = e.target.value
                const prevAuto = normalizeFrenchSlug(nameFr)
                const shouldSync = !handleFr || handleFr === prevAuto
                setNameFr(nextName)
                if (shouldSync) {
                  setHandleFr(normalizeFrenchSlug(nextName))
                }
                onDirty()
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label htmlFor="edit-handle-fr" className="text-xs font-medium">
              French Handle (URL Slug)
            </Label>
            <Input
              id="edit-handle-fr"
              value={handleFr}
              placeholder={nameFr ? normalizeFrenchSlug(nameFr) : "e.g. fils-a-broder"}
              onChange={(e) => {
                setHandleFr(e.target.value)
                onDirty()
              }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <Label htmlFor="edit-desc-fr" className="text-xs font-medium">
            French Description (fr-CA)
          </Label>
          <Textarea
            id="edit-desc-fr"
            value={descriptionFr}
            placeholder="Optional French category description / subtitle"
            onChange={(e) => {
              setDescriptionFr(e.target.value)
              onDirty()
            }}
            rows={2}
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-ui-border-base">
        <div>
          <Label className="text-xs font-semibold">Active Status</Label>
          <Text size="xsmall" className="text-ui-fg-muted">
            Visible to shoppers on enabled storefronts
          </Text>
        </div>
        <Switch
          checked={isActive}
          onCheckedChange={(val) => {
            setIsActive(val)
            onDirty()
          }}
        />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <Label className="text-xs font-semibold">Internal Only</Label>
          <Text size="xsmall" className="text-ui-fg-muted">
            Hidden from public storefront navigation
          </Text>
        </div>
        <Switch
          checked={isInternal}
          onCheckedChange={(val) => {
            setIsInternal(val)
            onDirty()
          }}
        />
      </div>

      <div className="pt-3 border-t border-ui-border-base">
        <Button
          type="button"
          variant="danger"
          size="small"
          onClick={onDelete}
          isLoading={isDeleting}
          className="w-full flex items-center justify-center gap-1.5"
        >
          <Trash className="w-3.5 h-3.5" />
          <span>Delete Category</span>
        </Button>
      </div>
    </div>
  )
}
