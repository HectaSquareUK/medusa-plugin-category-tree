import {
  defineMiddlewares,
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
  validateAndTransformBody,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { ReorderCategoryBodySchema } from "./admin/category-tree/validators"

const SUPERPUNCH_SALES_CHANNEL_ID =
  process.env.SUPERPUNCH_SALES_CHANNEL_ID || "sc_01M0AFJ8VJM1SSPPQNCS4BRH4B"

const CATEGORY_HANDLE_CACHE_TTL_MS = 60 * 1000
const API_KEY_CHANNEL_CACHE_TTL_MS = 30 * 1000

const apiKeyChannelCache = new Map<string, { channelId: string; expiresAt: number }>()

let categoryHandleCache: {
  enHandleNorm: Map<string, string>
  frToEn: Map<string, string>
  expiresAt: number
} | null = null
let categoryHandleFetchPromise: Promise<{
  enHandleNorm: Map<string, string>
  frToEn: Map<string, string>
}> | null = null

async function getCategoryHandleMaps(pg: any) {
  const now = Date.now()
  if (categoryHandleCache && now < categoryHandleCache.expiresAt) {
    return categoryHandleCache
  }
  if (categoryHandleFetchPromise) {
    return categoryHandleFetchPromise
  }

  categoryHandleFetchPromise = (async () => {
    const enHandleNorm = new Map<string, string>()
    const frToEn = new Map<string, string>()

    const { rows } = await pg.raw(
      `
        SELECT id, handle, metadata
        FROM product_category
        WHERE deleted_at IS NULL
      `
    )

    for (const row of rows || []) {
      if (!row.handle) continue
      const cleanHandle = String(row.handle).trim().replace(/^\/+/, "")
      enHandleNorm.set(cleanHandle.toLowerCase(), row.handle)
      enHandleNorm.set(normalizeCategorySlug(cleanHandle), row.handle)

      const handleFr = row.metadata?.handle_fr
      if (typeof handleFr === "string" && handleFr.trim()) {
        const cleanFr = handleFr.trim().replace(/^\/+/, "")
        frToEn.set(cleanFr.toLowerCase(), row.handle)
        frToEn.set(normalizeCategorySlug(cleanFr), row.handle)
      }
    }

    categoryHandleCache = {
      enHandleNorm,
      frToEn,
      expiresAt: Date.now() + CATEGORY_HANDLE_CACHE_TTL_MS,
    }
    return categoryHandleCache
  })().finally(() => {
    categoryHandleFetchPromise = null
  })

  return categoryHandleFetchPromise
}

function normalizeCategorySlug(value?: string | null): string {
  if (!value) return ""
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’']/g, "-")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

async function resolveStorefrontKey(req: MedusaRequest): Promise<string | undefined> {
  const ctxChannels = (req as any).publishable_key_context?.sales_channel_ids
  if (Array.isArray(ctxChannels) && ctxChannels.length > 0) {
    return ctxChannels[0]
  }
  const headerSc = req.headers["x-sales-channel-id"] as string | undefined
  if (headerSc) return headerSc

  const publishableApiKey = req.headers["x-publishable-api-key"] as string | undefined
  if (publishableApiKey) {
    const now = Date.now()
    const cached = apiKeyChannelCache.get(publishableApiKey)
    if (cached && now < cached.expiresAt) {
      return cached.channelId
    }
    try {
      const query = req.scope.resolve("query") as any
      const { data: apiKeys } = await query
        .graph({
          entity: "api_key",
          fields: ["id", "token", "sales_channels.id"],
          filters: { token: publishableApiKey },
        })
        .catch(() => ({ data: [] }))
      const resolvedId = apiKeys?.[0]?.sales_channels?.[0]?.id
      if (resolvedId) {
        if (apiKeyChannelCache.size >= 1000) apiKeyChannelCache.clear()
        apiKeyChannelCache.set(publishableApiKey, {
          channelId: resolvedId,
          expiresAt: now + API_KEY_CHANNEL_CACHE_TTL_MS,
        })
        return resolvedId
      }
    } catch (_) {}
  }
  return undefined
}

function enrichLocalizedCategoryTree(
  cat: any,
  isFrench: boolean,
  visited = new Set<any>()
) {
  if (!cat || typeof cat !== "object" || visited.has(cat)) return
  visited.add(cat)

  const meta = cat.metadata || {}
  if (!cat.english_handle && cat.handle) {
    cat.english_handle = cat.handle
  }
  if (meta.handle_fr) {
    cat.french_handle = meta.handle_fr
  }

  if (isFrench) {
    if (typeof meta.name_fr === "string" && meta.name_fr.trim()) {
      cat.name = meta.name_fr.trim()
    }
    if (typeof meta.description_fr === "string" && meta.description_fr.trim()) {
      cat.description = meta.description_fr.trim()
    }
  }

  if (Array.isArray(cat.category_children)) {
    for (const child of cat.category_children) {
      enrichLocalizedCategoryTree(child, isFrench, visited)
    }
  }
  if (cat.parent_category) {
    enrichLocalizedCategoryTree(cat.parent_category, isFrench, visited)
  }
}

function createCategoryLocalizationMiddleware() {
  return async (req: MedusaRequest, res: MedusaResponse, next: MedusaNextFunction) => {
    const storefrontKey = await resolveStorefrontKey(req)
    const isSuperpunch =
      storefrontKey === SUPERPUNCH_SALES_CHANNEL_ID ||
      Boolean(storefrontKey && storefrontKey.includes("01M0"))

    if (!isSuperpunch) {
      return next()
    }

    const localeHeader = String(req.headers["x-medusa-locale"] || "").toLowerCase()
    const isFrench = localeHeader.startsWith("fr")

    // PRE-REQUEST: Translate French category handles (metadata.handle_fr) into base handles
    const rawHandle =
      req.query?.handle ||
      (req as any).filterableFields?.handle ||
      (req as any).validatedQuery?.handle

    if (rawHandle) {
      try {
        const handleList = (Array.isArray(rawHandle) ? rawHandle : [rawHandle])
          .map((h) => String(h || "").trim())
          .filter(Boolean)

        if (handleList.length > 0) {
          const decodedInputs = handleList.map((h) => {
            try {
              return decodeURIComponent(h).trim()
            } catch {
              return h.trim()
            }
          })
          const normalizedInputs = decodedInputs.map((h) =>
            normalizeCategorySlug(h.replace(/^\/+/, ""))
          )
          const pg = req.scope.resolve(ContainerRegistrationKeys.PG_CONNECTION) as any
          if (pg?.raw) {
            const { enHandleNorm, frToEn } = await getCategoryHandleMaps(pg)

            const mappedHandles = new Set<string>(handleList)
            for (let i = 0; i < decodedInputs.length; i++) {
              const lowerClean = decodedInputs[i].replace(/^\/+/, "").toLowerCase()
              const norm = normalizedInputs[i]
              const enResolved = enHandleNorm.get(lowerClean) || enHandleNorm.get(norm)
              const frResolved = frToEn.get(lowerClean) || frToEn.get(norm)

              // Prefer native English handle matches on non-French requests; allow French fallback
              const resolved = isFrench
                ? frResolved || enResolved
                : enResolved || frResolved

              if (resolved) {
                mappedHandles.add(resolved)
                mappedHandles.add(resolved.replace(/^\/+/, ""))
                mappedHandles.add(`/${resolved.replace(/^\/+/, "")}`)
              }
            }

            const finalValue = Array.isArray(rawHandle)
              ? Array.from(mappedHandles)
              : Array.from(mappedHandles).length > 1
              ? Array.from(mappedHandles)
              : rawHandle

            if (req.query?.handle !== undefined) req.query.handle = finalValue as any
            if ((req as any).filterableFields?.handle !== undefined) {
              (req as any).filterableFields.handle = finalValue
            }
            if ((req as any).validatedQuery?.handle !== undefined) {
              (req as any).validatedQuery.handle = finalValue
            }
          }
        }
      } catch (_) {}
    }

    const originalJson = res.json.bind(res)
    res.json = function (body: any) {
      if (body && typeof body === "object") {
        const visited = new Set<any>()
        if (Array.isArray(body.product_categories)) {
          for (const cat of body.product_categories) {
            enrichLocalizedCategoryTree(cat, isFrench, visited)
          }
        }
        if (body.product_category) {
          enrichLocalizedCategoryTree(body.product_category, isFrench, visited)
        }
      }
      return originalJson(body)
    }

    return next()
  }
}

export default defineMiddlewares({
  routes: [
    {
      method: ["POST"],
      matcher: "/admin/category-tree/reorder",
      middlewares: [validateAndTransformBody(ReorderCategoryBodySchema)],
    },
    {
      method: ["GET"],
      matcher: "/store/product-categories",
      middlewares: [createCategoryLocalizationMiddleware()],
    },
    {
      method: ["GET"],
      matcher: "/store/product-categories/:id",
      middlewares: [createCategoryLocalizationMiddleware()],
    },
  ],
})
