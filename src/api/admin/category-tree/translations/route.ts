import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import crypto from "crypto"

export const POST = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) => {
  const { category_id, name_fr, description_fr } = (req.body || {}) as {
    category_id?: string
    name_fr?: string | null
    description_fr?: string | null
  }

  if (!category_id) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "category_id is required")
  }

  const trimmedName = typeof name_fr === "string" ? name_fr.trim() : ""
  const trimmedDesc = typeof description_fr === "string" ? description_fr.trim() : ""

  if (!trimmedName && !trimmedDesc) {
    res.json({ synced: false, category_id })
    return
  }

  const pg = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION) as any
  const payload: Record<string, string> = {}
  if (trimmedName) payload.name = trimmedName
  if (trimmedDesc) payload.description = trimmedDesc

  try {
    const existingRes = await pg.raw(
      `
        SELECT id, translations
        FROM translation
        WHERE reference_id = ?
          AND reference = 'product_category'
          AND locale_code = 'fr-CA'
          AND deleted_at IS NULL
        LIMIT 1
      `,
      [category_id]
    )

    const existing = existingRes?.rows?.[0]
    if (existing) {
      const merged = {
        ...(existing.translations || {}),
        ...payload,
      }
      await pg.raw(
        `
          UPDATE translation
          SET translations = ?::jsonb,
              updated_at = NOW()
          WHERE id = ?
        `,
        [JSON.stringify(merged), existing.id]
      )
    } else {
      const newId = `trans_${crypto.randomBytes(12).toString("hex")}`
      await pg.raw(
        `
          INSERT INTO translation (id, reference_id, reference, locale_code, translations, created_at, updated_at)
          VALUES (?, ?, 'product_category', 'fr-CA', ?::jsonb, NOW(), NOW())
        `,
        [newId, category_id, JSON.stringify(payload)]
      )
    }

    try {
      const eventBus = req.scope.resolve(Modules.EVENT_BUS) as any
      if (eventBus?.emit) {
        await eventBus.emit([
          {
            name: "translation.updated",
            data: { reference_id: category_id, reference: "product_category" },
          },
          {
            name: "product-category.updated",
            data: { id: category_id },
          },
        ])
      }
    } catch (_) {}

    res.json({ synced: true, category_id, translations: payload })
  } catch (err: any) {
    // Non-fatal fallback if translation table is disabled on a consumer store
    console.warn("[category-tree] Translation sync warning:", err?.message || err)
    res.json({ synced: false, category_id, warning: err?.message })
  }
}
