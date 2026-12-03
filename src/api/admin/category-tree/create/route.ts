import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import crypto from "crypto"
import { CreateCategoryTreeBodySchema } from "../validators"

function normalizeSlug(value?: string | null): string {
  if (!value) return ""
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export const POST = async (
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) => {
  const parsed = CreateCategoryTreeBodySchema.safeParse(req.body)
  if (!parsed.success) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      parsed.error.errors.map((e) => `${e.path.join(".")}: ${e.message}`).join(", ")
    )
  }

  const {
    name,
    handle: customHandle,
    description,
    name_fr,
    handle_fr,
    description_fr,
    parent_category_id,
    rank,
    is_active,
    is_internal,
    sales_channels,
    image_url,
  } = parsed.data

  const productModule = req.scope.resolve(Modules.PRODUCT)

  const handle =
    customHandle?.trim() ||
    normalizeSlug(name)

  const trimmedNameFr = name_fr?.trim() || undefined
  const trimmedDescFr = description_fr?.trim() || undefined
  const computedHandleFr =
    normalizeSlug(handle_fr?.trim()) ||
    (trimmedNameFr ? normalizeSlug(trimmedNameFr) : "") ||
    undefined

  const metadata: Record<string, any> = {}
  if (Array.isArray(sales_channels) && sales_channels.length > 0) {
    metadata.sales_channels = sales_channels
  }
  if (image_url) {
    metadata.thumbnail = image_url
    metadata.image = image_url
  }
  if (trimmedNameFr) metadata.name_fr = trimmedNameFr
  if (computedHandleFr) metadata.handle_fr = computedHandleFr
  if (trimmedDescFr) metadata.description_fr = trimmedDescFr

  const category = await productModule.createProductCategories({
    name,
    handle,
    description: description || undefined,
    parent_category_id: parent_category_id || null,
    rank: typeof rank === "number" ? rank : 0,
    is_active,
    is_internal,
    metadata,
  })

  if (category?.id && (trimmedNameFr || trimmedDescFr)) {
    try {
      const pg = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION) as any
      const trPayload: Record<string, string> = {}
      if (trimmedNameFr) trPayload.name = trimmedNameFr
      if (trimmedDescFr) trPayload.description = trimmedDescFr
      const newId = `trans_${crypto.randomBytes(12).toString("hex")}`
      await pg.raw(
        `
          INSERT INTO translation (id, reference_id, reference, locale_code, translations, created_at, updated_at)
          VALUES (?, ?, 'product_category', 'fr-CA', ?::jsonb, NOW(), NOW())
        `,
        [newId, category.id, JSON.stringify(trPayload)]
      )
    } catch (_) { }
  }

  try {
    const eventBus = req.scope.resolve(Modules.EVENT_BUS) as any
    if (eventBus?.emit && category?.id) {
      await eventBus.emit({
        name: "product-category.created",
        data: { id: category.id },
      })
      if (trimmedNameFr || trimmedDescFr) {
        await eventBus.emit({
          name: "translation.updated",
          data: { reference_id: category.id, reference: "product_category" },
        })
      }
    }
  } catch (_) {}

  res.status(201).json({
    category: {
      ...category,
      image_url: image_url || null,
      sales_channels: sales_channels || [],
    },
  })
}
