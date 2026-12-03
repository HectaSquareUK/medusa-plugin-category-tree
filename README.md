# @hectasquare/medusa-plugin-category-tree

An enterprise-grade, **AAA interactive Category Tree, Mind Map & Category Detail Hub** plugin for **Medusa v2 Admin**.

[![npm version](https://img.shields.io/npm/v/@hectasquare/medusa-plugin-category-tree.svg)](https://www.npmjs.com/package/@hectasquare/medusa-plugin-category-tree)
[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-181717.svg?logo=github)](https://github.com/HectaSquareUK/medusa-plugin-category-tree)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
[![Medusa v2 Ready](https://img.shields.io/badge/Medusa-v2.x-green.svg)](https://medusajs.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)

Inspired by modern visual and canvas tools like **Figma, Miro, Linear, and NotebookLM**, this plugin transforms Medusa's standard nested category list into a fluid, 60fps pan/zoom node canvas with branch-specific harmonic color coding, left-edge tier level indicators, sibling superscript rankings, and an all-in-one **Category Detail Hub** with product ranking and commercial top seller management.

---

## 🌟 Why This Plugin?

In high-volume e-commerce stores with hundreds or thousands of categories across multiple sales channels and brands:
- Standard nested tables and indent lists quickly become unwieldy, difficult to scan, and prone to navigation fatigue.
- Re-parenting or reordering categories through repeated modal dropdowns is slow, error-prone, and provides no immediate visual feedback.
- Managing products, rankings, and commercial visibility required constantly hopping back and forth between administrative screens.

**With this plugin:**
- **Zero backend contamination:** Lives entirely inside an external npm plugin (`@hectasquare/medusa-plugin-category-tree`). Your backend core remains pristine.
- **Bird’s-eye hierarchy visualization:** Instant visual comprehension of your entire category taxonomy with orthogonal connections (`smoothstep`) and branch-specific harmonic colors.
- **Hierarchical Centered Layout:** Clean Buchheim/Walker-style tree geometry centering parents directly over children without cross-canvas wire tangle.
- **Interactive drag-and-drop reparenting:** Connect and restructure categories directly on the canvas with real-time topological cycle protection.
- **Category Detail Hub:** Complete 4-tab slide-over hub replacing the need to visit legacy pages—edit metadata, manage products, rank items, and configure storefronts in one place.
- **Product Ranking & Top Commercial Sellers:** Reorder sibling products directly with interactive controls and star items with `⭐ Top Seller` status reflected in storefronts.
- **Multi-storefront filtering:** Seamlessly filter the entire tree by Sales Channel (`All Storefronts`, `Monfil`, `Superpunch`, etc.).
- **Atomic batch updates:** Stage moves visually on canvas and commit them in a single transactional request with automatic rollback.

---

## 🚀 Key Features

### 🗂️ All-in-One Category Detail Hub
Clicking the edit pencil icon on any node opens a wide slide-over hub featuring 4 dedicated workspaces:
1. **General & Ranking:**
   - Title, Handle, Description, and Active / Internal toggles.
   - Sibling category rank ordering (`↑ Earlier`, `↓ Later`, `Top (#0)`).
   - Direct `↗ Open Full Page` link opening `/app/categories/:id` in a separate tab when desired.
2. **Products Management:**
   - Full product listing with thumbnail, title, collection, variant count, and status badges.
   - **Sibling Product Ranking:** Dynamic rank numbering (`#1`, `#2`, `#3`...) with interactive `▲` Move Up and `▼` Move Down buttons.
   - **⭐ Top Commercial Seller:** One-click toggle marking priority commercial showcase products.
   - **Remove Products:** Individual removal or multi-select bulk remove.
   - **Full-Screen FocusModal:** Direct parity with Medusa's legacy Add Products modal with full-width table, search (`Q Search`), pagination, and batch assignment.
3. **Storefronts & Media:**
   - Multi-sales channel visibility checkboxes (`Monfil Store`, `Superpunch`, etc.).
   - **Native Drag-and-Drop Media Upload:** Integrated with Medusa v2's native File Module (`sdk.admin.upload.create`).
   - **Visual Gallery Manager:** Image preview cards, delete actions, and one-click `★ Thumbnail` designation.
   - **Direct External URL Input:** Fallback support for external CDN, Cloudinary, or DAM image links.
4. **YouTube Videos:**
   - Multi-video demonstration manager with real-time thumbnail preview cards and quick remove actions.

---

### 🎨 Branch-Specific Harmonic Color Coding
- Every major branch receives a distinct harmonic color (Emerald, Indigo, Amber, Rose, Cyan, Violet, Pink, Lime, Sky, Orange) assigned deterministically from its top-level root ancestor.
- Vertical left-edge tier indicator bars and connecting orthogonal edge lines inherit the branch color, making complex multi-level trees effortless to scan visually.

---

### 🌳 Dual-Mode Visual Layout Engine
- **Vertical Tree (Top-to-Bottom):** Clustered hierarchical layout centering parents cleanly over children.
- **Horizontal Mind Map (Left-to-Right):** Lateral branching layout (Linear/Miro style) ideal for wide root catalogs.
- Recalculates dynamically with sub-millisecond responsiveness.

---

### ⛶ Box / Marquee Multi-Selection
- Click and drag anywhere on the canvas to marquee-select multiple nodes at once (`⛶ Box Select`).
- Move entire subtrees or selected clusters in unison.

---

### 🏷️ Left-Edge Tier Level Indicators & Superscript Ranks
- **Tier 1 (Root):** Single vertical bar in branch accent.
- **Tier 2 (Sub):** Dual vertical bars with high-contrast spacing.
- **Tier 3 (Sub-Sub):** Triple vertical bars.
- **Sibling Superscripts:** Numbers (`¹`, `²`, `³`, `⁴`, `ⁿ`) representing the category's display rank among siblings.

---

### 📂 NotebookLM-Style Subtree Collapse
- Expand or collapse individual subtrees with a single click.
- Collapsed nodes show an indicator badge (e.g., `[ ▸ 4 sub ]`).
- Quick actions in the floating dock to expand or collapse all nodes or selective subtrees.

---

### 🛡️ Topological Cycle Protection
- Real-time client-side and server-side cycle detection.
- Completely prevents accidental self-parenting (`A -> A`) or cyclic loops (`A -> B -> C -> A`).

---

## 📦 Installation

Install the package in your Medusa backend project:

```bash
npm install @hectasquare/medusa-plugin-category-tree
# or
pnpm add @hectasquare/medusa-plugin-category-tree
# or
yarn add @hectasquare/medusa-plugin-category-tree
```

---

## ⚙️ Configuration

Register the plugin in your backend's `medusa-config.js` (or `medusa-config.ts`):

```javascript
module.exports = defineConfig({
  plugins: [
    {
      resolve: "@hectasquare/medusa-plugin-category-tree",
      options: {},
    },
  ],
})
```

When you start your Medusa backend (`npx medusa develop` or `pnpm dev`), the plugin automatically injects:
1. **Admin UI Page & Sidebar Item:** Registered under `/app/category-tree` with a folder tree icon.
2. **Backend Admin API Endpoints:** Registered under `/admin/category-tree/*` supporting full tree reads, atomic reorders/reparenting, and bilingual category creation.

---

## 🔌 API Routes & Next.js Storefront Integration

### 1. Plugin Admin Routes (Medusa Admin Auth Required)

| Method | Route | Description | Payload / Response |
| :--- | :--- | :--- | :--- |
| `GET` | `/admin/category-tree` | Returns all categories sorted by `rank ASC, name ASC, id ASC`, `sales_channels`, resolved `image_url`, and `metadata`. | `{ categories, sales_channels, count }` |
| `POST` | `/admin/category-tree/reorder` | Atomically batch-updates `parent_category_id` and `rank` with server-side topological cycle protection. | `{ moves: [{ id, parent_category_id, rank }] }` |
| `POST` | `/admin/category-tree/create` | Creates a category with optional EN/FR fields, `sales_channels`, `image_url`, `parent_category_id`, and `rank`. | `{ name, handle?, description?, name_fr?, handle_fr?, description_fr?, parent_category_id?, rank?, is_active?, is_internal?, sales_channels?, image_url? }` |

*Optional Extended-Backend Media Endpoints (when using a custom `product_category_image` relation):*
- `GET/POST /admin/categories/:category_id/images`
- `POST/DELETE /admin/categories/:category_id/images/batch`

> **Note for Next.js Developers:** Your Next.js storefront does **not** need custom `/store/*` routes. Everything configured in the Category Tree Admin is persisted on `product_category` and its `metadata`, and is consumed via Medusa's native Store API (`GET /store/product-categories`).

---

### 2. Storefront API Query (Next.js App Router)

Medusa v2 does **not** automatically sort `category_children` by `rank` or include `rank` on nested children unless explicitly requested in `fields`. Use these query parameters in Next.js:

```typescript
const { product_categories } = await sdk.store.category.list(
  {
    limit: 200,
    include_descendants_tree: true,
    fields:
      "*category_children,+category_children.rank,*category_children.category_children,+category_children.category_children.rank,+rank,+metadata,+description,*product_category_image",
  },
  {
    next: { tags: ["categories"], revalidate: 3600 },
  }
)
```

---

### 3. `category.metadata` Schema Reference

| Key | Type | Written By | Next.js Storefront Usage |
| :--- | :--- | :--- | :--- |
| `ordered_product_ids` | `string[]` | Products Management (Rank `#1, #2, #3...`) | Default product sort order on category pages |
| `product_ranks` | `Record<string, number>` | Products Management | Map of `product_id -> rank` |
| `top_sellers` | `string[]` | Products Management (`⭐ Top Seller`) | Featured / Top Commercial Sellers showcase |
| `sales_channels` | `string[]` | Storefronts & Media tab | Filter categories per storefront sales channel |
| `image_url` | `string` | Storefronts & Media tab | Primary category thumbnail URL |
| `images` | `Array<{ id, url, type }>` | Storefronts & Media tab | Gallery images (`type: "thumbnail" \| "image"`) |
| `youtube_urls` | `string[]` | YouTube Videos tab | Demo/guide YouTube URLs (legacy: `youtube_url`, `youtube_link`, `video_url`) |
| `youtube_urls_fr` | `string[]` | YouTube Videos tab | Optional French YouTube URLs (legacy: `youtube_url_fr`, `youtube_link_fr`) |
| `name_fr` | `string` | General & Ranking tab / Create | French category title override |
| `handle_fr` | `string` | General & Ranking tab / Create | French category slug override |
| `description_fr` | `string` | General & Ranking tab / Create | French category description override |
| `table_mode` | `"none" \| "image" \| "grid"` | Comparison Table tab | Controls category comparison/pricing table display |
| `table_image_url` | `string` | Comparison Table tab | Table image URL (plus `table_image_url_fr`, `table_image_alt`) |
| `table_data` | `{ headers, rows }` | Comparison Table tab | Structured grid data when `table_mode === "grid"` |

---

### 4. Next.js Helper Snippets

#### A. Recursive Sibling Rank Sorting (Navigation & Subcategory Grids)
```typescript
export function sortCategoryTreeByRank<
  T extends { id?: string; name?: string | null; rank?: number | null; category_children?: T[] }
>(categories: T[]): T[] {
  return [...categories]
    .sort((a, b) => {
      const rankA = typeof a.rank === "number" ? a.rank : 999
      const rankB = typeof b.rank === "number" ? b.rank : 999
      if (rankA !== rankB) return rankA - rankB
      const nameComp = (a.name || "").localeCompare(b.name || "")
      if (nameComp !== 0) return nameComp
      return (a.id || "").localeCompare(b.id || "")
    })
    .map((cat) => ({
      ...cat,
      category_children: cat.category_children?.length
        ? sortCategoryTreeByRank(cat.category_children)
        : [],
    }))
}
```

#### B. Sales Channel Filtering
```typescript
export function isCategoryInSalesChannel(
  category: { metadata?: Record<string, any> | null },
  salesChannelId: string
): boolean {
  const allowed = category.metadata?.sales_channels
  if (allowed === undefined || allowed === null) return true
  if (Array.isArray(allowed)) return allowed.includes(salesChannelId)
  return true
}
```

#### C. Product Ranking & Top Sellers Resolution
```typescript
// 1. Sort category products by Admin Rank (ordered_product_ids)
const orderedIds: string[] = Array.isArray(category.metadata?.ordered_product_ids)
  ? category.metadata.ordered_product_ids
  : []

if (orderedIds.length > 0) {
  const orderMap = new Map(orderedIds.map((id, idx) => [id, idx]))
  products.sort((a, b) => (orderMap.get(a.id) ?? 9999) - (orderMap.get(b.id) ?? 9999))
}

// 2. Fetch strict Top Sellers (starred in Admin)
const topSellerIds: string[] = Array.isArray(category.metadata?.top_sellers)
  ? category.metadata.top_sellers
  : []

if (topSellerIds.length > 0) {
  const { products: topProducts } = await sdk.store.product.list({ id: topSellerIds })
  topProducts.sort((a, b) => topSellerIds.indexOf(a.id) - topSellerIds.indexOf(b.id))
}
```

#### D. Category Media & YouTube Resolution
```typescript
export function getCategoryThumbnailUrl(category: any): string | null {
  const relationImages = category.product_category_image || []
  const metaImages = Array.isArray(category.metadata?.images) ? category.metadata.images : []
  const all = [...relationImages, ...metaImages]

  const thumb = all.find((img) => img?.type?.toLowerCase() === "thumbnail")
  return thumb?.url || category.metadata?.image_url || all[0]?.url || null
}

export function getCategoryYoutubeUrls(category: any, isFrench = false): string[] {
  const meta = category.metadata || {}
  const list = isFrench && Array.isArray(meta.youtube_urls_fr) && meta.youtube_urls_fr.length > 0
    ? meta.youtube_urls_fr
    : meta.youtube_urls
  return Array.isArray(list) ? list : []
}
```

---

## ☁️ Media Upload & Storage Provider Compatibility

The plugin's Category Detail Hub features a unified media uploader and gallery manager. To ensure zero vendor lock-in, file handling is **100% storage-provider agnostic**:

1. **Native Medusa File Module Pipeline:**
   - Uploads execute via Medusa v2's native SDK (`sdk.admin.upload.create({ files })`), routing directly to `POST /admin/uploads`.
   - Your backend delegates the upload to whichever File Module Provider is configured in `medusa-config.js` and returns the CDN URL.
2. **Direct External URL / CDN Fallback:**
   - If your assets are hosted on an external DAM, Cloudinary, Imgix, or third-party S3 bucket, you can simply paste the image URL directly into the uploader and click **Add**.

### 💡 Category Media in Medusa v2: Native vs. Plugin Architecture

In core Medusa v2, products have native media tables (`product_images`), but **`product_category` does not have a native images relationship out of the box**. 

To solve this universally without imposing mandatory database migrations on standard Medusa stores, this plugin employs an **adaptive hybrid architecture**:

- **Universal Metadata Mode (Zero Config / Out of the Box):**
  - Stores all gallery assets and active thumbnail directly inside Medusa's native `category.metadata`:
    ```json
    {
      "metadata": {
        "image_url": "https://cdn.store.com/category-thumb.webp",
        "images": [
          { "id": "img_01", "url": "https://cdn.store.com/hero.webp", "type": "thumbnail" },
          { "id": "img_02", "url": "https://cdn.store.com/banner.webp", "type": "image" }
        ]
      }
    }
    ```
  - **Zero backend code or database migrations required.** Any standard Medusa v2 installation supports this immediately.

- **Custom Backend Module Mode (Optional Extended Architecture):**
  - If your backend has extended the Medusa framework with a custom Category Media module (e.g., custom DML model `product_category_image` exposing `/admin/categories/:category_id/images`), the plugin detects this endpoint and automatically synchronizes both the custom relation and metadata!

### Configuring S3-Compatible Storage in Medusa v2

Because Medusa abstracts storage through `@medusajs/medusa/file-s3`, you can seamlessly route category media to **AWS S3, Cloudflare R2, MinIO, or DigitalOcean Spaces** by adjusting `medusa-config.js`:

#### AWS S3
```javascript
// medusa-config.js
module.exports = defineConfig({
  modules: [
    {
      resolve: "@medusajs/medusa/file",
      options: {
        providers: [
          {
            resolve: "@medusajs/medusa/file-s3",
            id: "s3",
            options: {
              file_url: process.env.MEDUSA_FILE_URL, // CDN or bucket public URL
              access_key_id: process.env.S3_ACCESS_KEY_ID,
              secret_access_key: process.env.S3_SECRET_ACCESS_KEY,
              region: process.env.S3_REGION,
              bucket: process.env.S3_BUCKET,
            },
          },
        ],
      },
    },
  ],
})
```

#### Cloudflare R2
```javascript
// medusa-config.js
options: {
  file_url: process.env.R2_PUBLIC_URL, // e.g. https://pub-xxxx.r2.dev or custom domain
  access_key_id: process.env.R2_ACCESS_KEY_ID,
  secret_access_key: process.env.R2_SECRET_ACCESS_KEY,
  bucket: process.env.R2_BUCKET_NAME,
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  region: "auto",
}
```

#### MinIO (Self-Hosted S3)
```javascript
// medusa-config.js
options: {
  file_url: process.env.MINIO_PUBLIC_URL, // e.g. http://localhost:9000/my-bucket
  access_key_id: process.env.MINIO_ROOT_USER,
  secret_access_key: process.env.MINIO_ROOT_PASSWORD,
  bucket: process.env.MINIO_BUCKET,
  endpoint: process.env.MINIO_ENDPOINT, // e.g. http://127.0.0.1:9000
  additional_client_config: {
    forcePathStyle: true, // Required for MinIO
  },
}
```

#### DigitalOcean Spaces
```javascript
// medusa-config.js
options: {
  file_url: `https://${process.env.DO_SPACES_BUCKET}.${process.env.DO_SPACES_REGION}.digitaloceanspaces.com`,
  access_key_id: process.env.DO_SPACES_KEY,
  secret_access_key: process.env.DO_SPACES_SECRET,
  bucket: process.env.DO_SPACES_BUCKET,
  endpoint: `https://${process.env.DO_SPACES_REGION}.digitaloceanspaces.com`,
  region: process.env.DO_SPACES_REGION,
}
```

---

## 🏗️ Architecture & Project Structure

```text
medusa-plugin-category-tree/
├── src/
│   ├── admin/
│   │   ├── index.tsx                         # Medusa Admin SDK registration
│   │   ├── routes/category-tree/             # Route /app/category-tree
│   │   └── components/category-tree/
│   │       ├── category-tree-canvas.tsx      # Interactive canvas & marquee selection
│   │       ├── category-node.tsx             # Node card with tier bars & ranks
│   │       ├── custom-edge.tsx               # Orthogonal edge matching branch color
│   │       ├── canvas-dock.tsx               # Floating glassmorphic dock
│   │       ├── tier-bars.tsx                 # Branch-colored tier bars
│   │       ├── edit-category-drawer.tsx      # 4-tab Category Detail Hub
│   │       ├── category-products-manager.tsx # Products table, ranking & FocusModal
│   │       ├── create-category-drawer.tsx    # Slide-over subcategory creator
│   │       └── lib/
│   │           ├── layout-engine.ts          # Buchheim/Walker centered tree engine
│   │           └── tree-state.ts             # Palette, tiers, ranks, & cycle checks
│   ├── api/admin/category-tree/              # Server route handlers
│   └── workflows/                            # Atomic reorder workflows
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🛠️ Development & Building

To build the plugin for distribution:

```bash
# In the plugin directory
pnpm build
# or
npm run build
```

This compiles TypeScript definitions and JavaScript bundles into `.medusa/server/`.

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to open an issue or pull request on our repository.

---

## 📄 License

Apache License 2.0 © [HectaSquare Team](https://github.com/HectaSquareUK)
