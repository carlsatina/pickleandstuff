<template>
  <div v-if="!authed" class="al-wrap">
    <div class="al-card">
      <p class="al-logo">Pickle<em>Prime</em><span>·</span></p>
      <h1 class="al-heading">Admin Panel</h1>
      <p class="al-sub">Enter your admin password to manage the product JSON file.</p>
      <form class="al-form" @submit.prevent="login">
        <input
          v-model="pw"
          type="password"
          placeholder="Password"
          class="al-input"
          autocomplete="current-password"
          autofocus
        />
        <p v-if="err" class="al-error">{{ err }}</p>
        <button type="submit" class="al-btn">Sign In →</button>
      </form>
    </div>
  </div>

  <div v-else class="adm-shell">
    <div class="adm-background" aria-hidden="true"></div>

    <header class="adm-topbar">
      <div class="adm-topbar-inner">
        <div>
          <p class="adm-logo">Pickle<em>Prime</em><span>·</span> <span class="adm-badge">Admin</span></p>
          <h1 class="adm-title">Product Content Editor</h1>
          <p class="adm-subtitle">
            Edit <code>example-products.json</code> through a structured UI and save it back to disk.
          </p>
        </div>

        <div class="adm-actions">
          <button class="adm-btn adm-btn-ghost" @click="reloadFile" :disabled="isLoading || isSaving">
            Reload
          </button>
          <button class="adm-btn adm-btn-ghost" @click="activeTab = 'structured'">
            Structured
          </button>
          <button class="adm-btn adm-btn-ghost" @click="openRawTab">
            Raw JSON
          </button>
          <button class="adm-btn adm-btn-primary" @click="saveFile" :disabled="!canSave">
            {{ isSaving ? 'Saving…' : 'Save File' }}
          </button>
          <button class="adm-btn adm-btn-ghost" @click="logout">
            Sign Out
          </button>
        </div>
      </div>
    </header>

    <main class="adm-main">
      <section class="adm-hero">
        <div class="adm-hero-card">
          <p class="adm-kicker">Status</p>
          <div class="adm-status-row">
            <span class="adm-status-pill" :class="statusClass">{{ statusLabel }}</span>
            <span class="adm-status-copy">{{ statusDetail }}</span>
          </div>
          <p class="adm-note">
            Save writes to the local JSON file through the Vite server. This workflow is intended for local
            <code>npm run dev</code> or <code>npm run preview</code>.
          </p>
        </div>

        <div class="adm-metric-grid">
          <article class="adm-metric-card">
            <p class="adm-kicker">Products</p>
            <p class="adm-metric-value">{{ summary.productCount }}</p>
          </article>
          <article class="adm-metric-card">
            <p class="adm-kicker">Categories</p>
            <p class="adm-metric-value">{{ summary.categoryCount }}</p>
          </article>
          <article class="adm-metric-card">
            <p class="adm-kicker">Images</p>
            <p class="adm-metric-value">{{ summary.imageCount }}</p>
          </article>
        </div>
      </section>

      <section class="adm-alerts">
        <article class="adm-alert-card" :class="{ 'adm-alert-danger': blockingIssues.length }">
          <div>
            <p class="adm-kicker">Validation</p>
            <h2>{{ blockingIssues.length ? 'Action Required' : 'Draft Looks Good' }}</h2>
          </div>
          <p class="adm-alert-summary">
            {{ blockingIssues.length ? `${blockingIssues.length} blocking issue(s)` : `${warningIssues.length} warning(s)` }}
          </p>
          <ul v-if="visibleIssues.length" class="adm-issue-list">
            <li v-for="issue in visibleIssues" :key="issue.message">
              <span :class="['adm-issue-dot', issue.severity === 'error' ? 'adm-issue-dot-error' : 'adm-issue-dot-warning']"></span>
              {{ issue.message }}
            </li>
          </ul>
          <p v-else class="adm-note">No validation issues found in the current draft.</p>
        </article>
      </section>

      <section v-if="activeTab === 'structured'" class="adm-workspace">
        <aside class="adm-sidebar adm-panel">
          <div class="adm-sidebar-top">
            <div>
              <p class="adm-kicker">Catalog</p>
              <h2>Products</h2>
            </div>
            <button class="adm-btn adm-btn-small adm-btn-primary" @click="addProduct">Add Product</button>
          </div>

          <div class="adm-filter-stack">
            <input
              v-model="searchQuery"
              class="adm-search"
              type="search"
              placeholder="Search name, brand, id…"
            />

            <select v-model="selectedCategoryFilter" class="adm-select">
              <option value="">All categories</option>
              <option v-for="category in categoryOptions" :key="category" :value="category">
                {{ category }}
              </option>
            </select>
          </div>

          <div class="adm-product-list">
            <button
              v-for="product in filteredProducts"
              :key="product.id"
              class="adm-product-nav"
              :class="{ active: product.id === selectedProductId }"
              @click="selectedProductId = product.id"
            >
              <img
                class="adm-product-nav-thumb"
                :src="product.images[0] || fallbackImage"
                :alt="product.name || 'Product image'"
              />
              <div class="adm-product-nav-copy">
                <p class="adm-product-nav-name">{{ product.name || 'Untitled product' }}</p>
                <p class="adm-product-nav-meta">#{{ product.id }} · {{ product.category || 'No category' }}</p>
              </div>
            </button>

            <p v-if="!filteredProducts.length" class="adm-empty-state">
              No products match the current search or category filter.
            </p>
          </div>
        </aside>

        <section class="adm-detail adm-panel">
          <div v-if="selectedProduct" class="adm-detail-inner">
            <div class="adm-detail-head">
              <div>
                <p class="adm-kicker">Selected Product</p>
                <h2>{{ selectedProduct.name || 'Untitled product' }}</h2>
                <p class="adm-note">Edit the fields below. Changes update the in-memory draft immediately.</p>
              </div>
              <div class="adm-detail-actions">
                <button class="adm-btn adm-btn-small adm-btn-ghost" @click="duplicateProduct(selectedProduct)">
                  Duplicate
                </button>
                <button class="adm-btn adm-btn-small adm-btn-danger" @click="removeProduct(selectedProduct.id)">
                  Delete
                </button>
              </div>
            </div>

            <div class="adm-form-grid">
              <section class="adm-card-section">
                <div class="adm-section-head">
                  <p class="adm-kicker">Basic Info</p>
                  <h3>Identity</h3>
                </div>

                <div class="adm-field-grid adm-field-grid-3">
                  <label class="adm-field">
                    <span>ID</span>
                    <input v-model.number="selectedProduct.id" type="number" />
                  </label>
                  <label class="adm-field">
                    <span>Brand</span>
                    <input v-model="selectedProduct.brand" type="text" />
                  </label>
                  <label class="adm-field">
                    <span>Category</span>
                    <input v-model="selectedProduct.category" type="text" />
                  </label>
                </div>

                <div class="adm-field-grid">
                  <label class="adm-field">
                    <span>Name</span>
                    <input v-model="selectedProduct.name" type="text" />
                  </label>
                  <label class="adm-field">
                    <span>Subtitle</span>
                    <input v-model="selectedProduct.subtitle" type="text" />
                  </label>
                </div>

                <div class="adm-field-grid adm-field-grid-4">
                  <label class="adm-field">
                    <span>Tag</span>
                    <input v-model="selectedProduct.tag" type="text" />
                  </label>
                  <label class="adm-field">
                    <span>Skill Level</span>
                    <input v-model="selectedProduct.skillLevel" type="text" />
                  </label>
                  <label class="adm-field">
                    <span>Rating</span>
                    <input v-model.number="selectedProduct.rating" type="number" min="0" max="5" step="0.1" />
                  </label>
                  <label class="adm-field">
                    <span>Review Count</span>
                    <input v-model.number="selectedProduct.reviewCount" type="number" min="0" step="1" />
                  </label>
                </div>

                <div class="adm-field-grid adm-field-grid-2">
                  <label class="adm-field">
                    <span>Stock Count</span>
                    <input v-model.number="selectedProduct.stockCount" type="number" min="0" step="1" />
                  </label>
                </div>

                <div class="adm-field-grid adm-field-grid-2">
                  <label class="adm-checkbox-field">
                    <input v-model="selectedProduct.inStock" type="checkbox" />
                    <span>In stock</span>
                  </label>
                  <label class="adm-checkbox-field">
                    <input v-model="selectedProduct.isNew" type="checkbox" />
                    <span>Mark as new</span>
                  </label>
                </div>
              </section>

              <section class="adm-card-section">
                <div class="adm-section-head">
                  <p class="adm-kicker">Pricing</p>
                  <h3>Store Pricing</h3>
                </div>

                <div class="adm-field-grid adm-field-grid-4">
                  <label class="adm-field">
                    <span>Price</span>
                    <input v-model.number="selectedProduct.price" type="number" min="0" step="1" />
                  </label>
                  <label class="adm-field">
                    <span>Original Price</span>
                    <input
                      :value="selectedProduct.originalPrice ?? ''"
                      type="number"
                      min="0"
                      step="1"
                      @input="selectedProduct.originalPrice = parseNullableNumber($event.target.value)"
                    />
                  </label>
                  <label class="adm-field">
                    <span>Price Formatted</span>
                    <input v-model="selectedProduct.priceFormatted" type="text" />
                  </label>
                  <label class="adm-field">
                    <span>Original Price Formatted</span>
                    <input
                      :value="selectedProduct.originalPriceFormatted ?? ''"
                      type="text"
                      @input="selectedProduct.originalPriceFormatted = parseNullableText($event.target.value)"
                    />
                  </label>
                </div>
              </section>

              <section class="adm-card-section">
                <div class="adm-section-head">
                  <p class="adm-kicker">Media</p>
                  <h3>Images</h3>
                </div>

                <div class="adm-repeat-list">
                  <div v-for="(image, index) in selectedProduct.images" :key="`img-${index}`" class="adm-repeat-row adm-repeat-row-media">
                    <img class="adm-image-preview" :src="image || fallbackImage" :alt="`Image ${index + 1}`" />
                    <label class="adm-field adm-field-grow">
                      <span>Image URL {{ index + 1 }}</span>
                      <input v-model="selectedProduct.images[index]" type="url" />
                    </label>
                    <button class="adm-icon-btn" @click="removeArrayItem(selectedProduct.images, index)">Remove</button>
                  </div>
                </div>

                <button class="adm-btn adm-btn-small adm-btn-ghost" @click="selectedProduct.images.push('')">
                  Add Image
                </button>
              </section>

              <section class="adm-card-section">
                <div class="adm-section-head">
                  <p class="adm-kicker">Variants</p>
                  <h3>Colors and Weights</h3>
                </div>

                <div class="adm-subgrid">
                  <div>
                    <div class="adm-inline-head">
                      <h4>Colors</h4>
                      <button class="adm-btn adm-btn-small adm-btn-ghost" @click="selectedProduct.colors.push({ name: '', hex: '#000000' })">
                        Add Color
                      </button>
                    </div>
                    <div class="adm-repeat-list">
                      <div v-for="(color, index) in selectedProduct.colors" :key="`color-${index}`" class="adm-repeat-row adm-repeat-row-tight">
                        <label class="adm-field adm-field-grow">
                          <span>Name</span>
                          <input v-model="color.name" type="text" />
                        </label>
                        <label class="adm-field adm-field-hex">
                          <span>Hex</span>
                          <input v-model="color.hex" type="text" />
                        </label>
                        <button class="adm-icon-btn" @click="removeArrayItem(selectedProduct.colors, index)">Remove</button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div class="adm-inline-head">
                      <h4>Weights</h4>
                      <button class="adm-btn adm-btn-small adm-btn-ghost" @click="selectedProduct.weights.push('')">
                        Add Weight
                      </button>
                    </div>
                    <div class="adm-repeat-list">
                      <div v-for="(weight, index) in selectedProduct.weights" :key="`weight-${index}`" class="adm-repeat-row adm-repeat-row-tight">
                        <label class="adm-field adm-field-grow">
                          <span>Weight</span>
                          <input v-model="selectedProduct.weights[index]" type="text" />
                        </label>
                        <button class="adm-icon-btn" @click="removeArrayItem(selectedProduct.weights, index)">Remove</button>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section class="adm-card-section">
                <div class="adm-section-head">
                  <p class="adm-kicker">Content</p>
                  <h3>Features and Description</h3>
                </div>

                <div class="adm-inline-head">
                  <h4>Features</h4>
                  <button class="adm-btn adm-btn-small adm-btn-ghost" @click="selectedProduct.features.push('')">
                    Add Feature
                  </button>
                </div>

                <div class="adm-repeat-list">
                  <div v-for="(feature, index) in selectedProduct.features" :key="`feature-${index}`" class="adm-repeat-row adm-repeat-row-tight">
                    <label class="adm-field adm-field-grow">
                      <span>Feature</span>
                      <input v-model="selectedProduct.features[index]" type="text" />
                    </label>
                    <button class="adm-icon-btn" @click="removeArrayItem(selectedProduct.features, index)">Remove</button>
                  </div>
                </div>

                <label class="adm-field">
                  <span>Description</span>
                  <textarea v-model="selectedProduct.description" rows="6"></textarea>
                </label>
              </section>

              <section class="adm-card-section">
                <div class="adm-section-head">
                  <p class="adm-kicker">Specs</p>
                  <h3>Key Value Pairs</h3>
                </div>

                <div class="adm-repeat-list">
                  <div v-for="[key, value] in getSpecEntries(selectedProduct)" :key="key" class="adm-repeat-row adm-repeat-row-tight">
                    <label class="adm-field adm-field-grow">
                      <span>Key</span>
                      <input :value="key" type="text" @input="renameSpecKey(selectedProduct, key, $event.target.value)" />
                    </label>
                    <label class="adm-field adm-field-grow">
                      <span>Value</span>
                      <input :value="value" type="text" @input="updateSpecValue(selectedProduct, key, $event.target.value)" />
                    </label>
                    <button class="adm-icon-btn" @click="removeSpec(selectedProduct, key)">Remove</button>
                  </div>
                </div>

                <button class="adm-btn adm-btn-small adm-btn-ghost" @click="addSpec(selectedProduct)">
                  Add Spec
                </button>
              </section>

              <section class="adm-card-section">
                <div class="adm-section-head">
                  <p class="adm-kicker">Reviews</p>
                  <h3>Customer Reviews</h3>
                </div>

                <div class="adm-repeat-list">
                  <div v-for="(review, index) in selectedProduct.reviews" :key="`review-${index}`" class="adm-review-card">
                    <div class="adm-field-grid adm-field-grid-4">
                      <label class="adm-field">
                        <span>Author</span>
                        <input v-model="review.author" type="text" />
                      </label>
                      <label class="adm-field">
                        <span>Initials</span>
                        <input v-model="review.initials" type="text" />
                      </label>
                      <label class="adm-field">
                        <span>Rating</span>
                        <input v-model.number="review.rating" type="number" min="0" max="5" step="1" />
                      </label>
                      <label class="adm-field">
                        <span>Helpful</span>
                        <input v-model.number="review.helpful" type="number" min="0" step="1" />
                      </label>
                    </div>

                    <div class="adm-field-grid adm-field-grid-2">
                      <label class="adm-field">
                        <span>Date</span>
                        <input v-model="review.date" type="text" />
                      </label>
                      <div class="adm-review-actions">
                        <button class="adm-icon-btn" @click="removeArrayItem(selectedProduct.reviews, index)">Remove Review</button>
                      </div>
                    </div>

                    <label class="adm-field">
                      <span>Review Text</span>
                      <textarea v-model="review.text" rows="4"></textarea>
                    </label>
                  </div>
                </div>

                <button class="adm-btn adm-btn-small adm-btn-ghost" @click="addReview(selectedProduct)">
                  Add Review
                </button>
              </section>

              <section class="adm-card-section">
                <div class="adm-section-head">
                  <p class="adm-kicker">Ratings</p>
                  <h3>Rating Breakdown</h3>
                </div>

                <div class="adm-field-grid adm-field-grid-5">
                  <label v-for="star in [5, 4, 3, 2, 1]" :key="star" class="adm-field">
                    <span>{{ star }} Star</span>
                    <input
                      :value="selectedProduct.ratingBreakdown[String(star)] ?? 0"
                      type="number"
                      min="0"
                      step="1"
                      @input="selectedProduct.ratingBreakdown[String(star)] = parseInt($event.target.value || '0', 10)"
                    />
                  </label>
                </div>
              </section>
            </div>
          </div>

          <div v-else class="adm-empty-detail">
            <h2>No product selected</h2>
            <p>Select a product from the sidebar or add a new one to begin editing.</p>
          </div>
        </section>
      </section>

      <section v-else class="adm-raw-panel adm-panel">
        <div class="adm-raw-head">
          <div>
            <p class="adm-kicker">Advanced</p>
            <h2>Raw JSON Editor</h2>
            <p class="adm-note">
              This is a fallback for bulk changes. Apply the raw JSON to replace the current structured draft.
            </p>
          </div>
          <div class="adm-detail-actions">
            <button class="adm-btn adm-btn-small adm-btn-ghost" @click="resetRawToDraft">
              Reset to Draft
            </button>
            <button class="adm-btn adm-btn-small adm-btn-primary" @click="applyRawJson" :disabled="!canApplyRaw">
              Apply Raw JSON
            </button>
          </div>
        </div>

        <textarea
          v-model="rawText"
          class="adm-raw-editor"
          spellcheck="false"
          autocapitalize="off"
          autocomplete="off"
          autocorrect="off"
        ></textarea>

        <div class="adm-panel-footer">
          <p class="adm-hint">{{ rawEditorStats }}</p>
          <p class="adm-hint" :class="rawValidationClass">{{ rawValidationMessage }}</p>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'

const ADMIN_PASS = import.meta.env.VITE_ADMIN_PASSWORD || ''
const SESSION_KEY = 'pp_admin_authed'
const fallbackImage = 'https://images.unsplash.com/photo-1626224583764-f87db24ac0f2?auto=format&fit=crop&w=400&q=60'

const authed = ref(sessionStorage.getItem(SESSION_KEY) === '1')
const pw = ref('')
const err = ref('')

const isLoading = ref(false)
const isSaving = ref(false)
const status = ref('idle')
const statusMessage = ref('Open a product to start editing.')

const activeTab = ref('structured')
const searchQuery = ref('')
const selectedCategoryFilter = ref('')
const selectedProductId = ref(null)

const draft = ref({ products: [] })
const originalSerialized = ref('')
const rawText = ref('')

const clone = (value) => JSON.parse(JSON.stringify(value))

const createEmptyProduct = () => ({
  id: Date.now(),
  name: '',
  subtitle: '',
  price: 0,
  originalPrice: null,
  priceFormatted: '',
  originalPriceFormatted: null,
  category: '',
  brand: '',
  tag: '',
  skillLevel: '',
  rating: 0,
  reviewCount: 0,
  inStock: true,
  stockCount: 0,
  isNew: false,
  images: [''],
  colors: [],
  weights: [],
  features: [''],
  specs: {},
  reviews: [],
  ratingBreakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  description: '',
})

const normalizeProduct = (product) => ({
  ...createEmptyProduct(),
  ...product,
  originalPrice: product.originalPrice ?? null,
  originalPriceFormatted: product.originalPriceFormatted ?? null,
  stockCount: Number.isFinite(Number(product.stockCount)) ? Number(product.stockCount) : 0,
  images: Array.isArray(product.images) && product.images.length ? [...product.images] : [''],
  colors: Array.isArray(product.colors) ? product.colors.map((color) => ({
    name: color?.name ?? '',
    hex: color?.hex ?? '#000000',
  })) : [],
  weights: Array.isArray(product.weights) ? [...product.weights] : [],
  features: Array.isArray(product.features) && product.features.length ? [...product.features] : [''],
  specs: product.specs && typeof product.specs === 'object' ? { ...product.specs } : {},
  reviews: Array.isArray(product.reviews) ? product.reviews.map((review) => ({
    author: review?.author ?? '',
    rating: review?.rating ?? 0,
    date: review?.date ?? '',
    text: review?.text ?? '',
    initials: review?.initials ?? '',
    helpful: review?.helpful ?? 0,
  })) : [],
  ratingBreakdown: {
    5: product.ratingBreakdown?.[5] ?? product.ratingBreakdown?.['5'] ?? 0,
    4: product.ratingBreakdown?.[4] ?? product.ratingBreakdown?.['4'] ?? 0,
    3: product.ratingBreakdown?.[3] ?? product.ratingBreakdown?.['3'] ?? 0,
    2: product.ratingBreakdown?.[2] ?? product.ratingBreakdown?.['2'] ?? 0,
    1: product.ratingBreakdown?.[1] ?? product.ratingBreakdown?.['1'] ?? 0,
  },
})

const normalizeDraft = (data) => ({
  products: Array.isArray(data?.products) ? data.products.map(normalizeProduct) : [],
})

const serializeDraft = (data = draft.value) => `${JSON.stringify(data, null, 2)}\n`

const draftSerialized = computed(() => serializeDraft())
const dirty = computed(() => draftSerialized.value !== originalSerialized.value)

const parsedRaw = computed(() => {
  try {
    const parsed = JSON.parse(rawText.value || '{}')
    return { parsed, error: '' }
  } catch (error) {
    return { parsed: null, error: error instanceof Error ? error.message : 'Invalid JSON.' }
  }
})

const summary = computed(() => {
  const products = draft.value.products
  const categories = [...new Set(products.map((product) => product.category).filter(Boolean))].sort()
  const imageCount = products.reduce((count, product) => count + product.images.filter(Boolean).length, 0)

  return {
    productCount: products.length,
    categoryCount: categories.length,
    imageCount,
    categories,
  }
})

const categoryOptions = computed(() => summary.value.categories)

const filteredProducts = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  return draft.value.products.filter((product) => {
    const matchesCategory = !selectedCategoryFilter.value || product.category === selectedCategoryFilter.value
    const haystack = [product.name, product.brand, product.category, String(product.id)]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()

    const matchesQuery = !query || haystack.includes(query)
    return matchesCategory && matchesQuery
  })
})

const selectedProduct = computed(() => {
  return draft.value.products.find((product) => product.id === selectedProductId.value) || null
})

const validationIssues = computed(() => {
  const issues = []
  const ids = new Map()

  if (!Array.isArray(draft.value.products) || draft.value.products.length === 0) {
    issues.push({ severity: 'error', message: 'The file must contain at least one product.' })
    return issues
  }

  draft.value.products.forEach((product, index) => {
    const label = product.name || `Product ${index + 1}`

    if (product.id === '' || product.id === null || Number.isNaN(Number(product.id))) {
      issues.push({ severity: 'error', message: `${label}: product id is required.` })
    } else {
      const key = String(product.id)
      ids.set(key, (ids.get(key) || 0) + 1)
    }

    if (!String(product.name || '').trim()) {
      issues.push({ severity: 'error', message: `${label}: name is required.` })
    }

    if (!String(product.category || '').trim()) {
      issues.push({ severity: 'warning', message: `${label}: category is empty.` })
    }

    if (!Number.isFinite(Number(product.stockCount)) || Number(product.stockCount) < 0) {
      issues.push({ severity: 'error', message: `${label}: stock count must be 0 or greater.` })
    }

    if (!Array.isArray(product.images) || product.images.length === 0 || !String(product.images[0] || '').trim()) {
      issues.push({ severity: 'warning', message: `${label}: primary image is missing.` })
    }

    product.images.forEach((image, imageIndex) => {
      if (!image) return
      if (!/^https?:\/\//i.test(image)) {
        issues.push({ severity: 'warning', message: `${label}: image ${imageIndex + 1} should be an http/https URL.` })
      }
    })
  })

  ids.forEach((count, id) => {
    if (count > 1) {
      issues.push({ severity: 'error', message: `Duplicate product id found: ${id}.` })
    }
  })

  return issues
})

const blockingIssues = computed(() => validationIssues.value.filter((issue) => issue.severity === 'error'))
const warningIssues = computed(() => validationIssues.value.filter((issue) => issue.severity === 'warning'))
const visibleIssues = computed(() => validationIssues.value.slice(0, 8))

const canSave = computed(() => !isLoading.value && !isSaving.value && dirty.value && blockingIssues.value.length === 0)
const canApplyRaw = computed(() => {
  return !parsedRaw.value.error && Array.isArray(parsedRaw.value.parsed?.products)
})

const effectiveStatus = computed(() => {
  if (status.value === 'error') return 'error'
  if (isLoading.value || isSaving.value) return 'loading'
  if (blockingIssues.value.length) return 'invalid'
  if (dirty.value) return 'dirty'
  if (status.value === 'saved') return 'saved'
  return 'idle'
})

const statusClass = computed(() => ({
  'adm-status-success': effectiveStatus.value === 'saved',
  'adm-status-warning': effectiveStatus.value === 'dirty' || effectiveStatus.value === 'invalid',
  'adm-status-error': effectiveStatus.value === 'error',
}))

const statusLabel = computed(() => {
  if (effectiveStatus.value === 'saved') return 'Saved'
  if (effectiveStatus.value === 'dirty') return 'Editing'
  if (effectiveStatus.value === 'invalid') return 'Needs Attention'
  if (effectiveStatus.value === 'error') return 'Error'
  if (effectiveStatus.value === 'loading') return 'Working'
  return 'Ready'
})

const statusDetail = computed(() => {
  if (isLoading.value) return 'Loading the JSON file from the local Vite endpoint.'
  if (isSaving.value) return 'Writing the current draft back to example-products.json.'
  return statusMessage.value
})

const rawValidationClass = computed(() => ({
  'adm-validation-ok': canApplyRaw.value,
  'adm-validation-error': !canApplyRaw.value,
}))

const rawValidationMessage = computed(() => {
  if (!rawText.value.trim()) return 'Raw editor is empty.'
  if (parsedRaw.value.error) return parsedRaw.value.error
  if (!Array.isArray(parsedRaw.value.parsed?.products)) return 'Raw JSON must include a top-level "products" array.'
  return 'Raw JSON can be applied to replace the draft.'
})

const rawEditorStats = computed(() => {
  const lines = rawText.value ? rawText.value.split('\n').length : 0
  return `${lines} lines · ${rawText.value.length.toLocaleString()} chars`
})

const parseNullableNumber = (value) => {
  if (value === '') return null
  const parsed = Number(value)
  return Number.isNaN(parsed) ? null : parsed
}

const parseNullableText = (value) => value === '' ? null : value

const syncRawToDraft = () => {
  rawText.value = draftSerialized.value
}

const ensureSelectedProduct = () => {
  const availableIds = draft.value.products.map((product) => product.id)

  if (availableIds.includes(selectedProductId.value)) return

  const firstVisible = filteredProducts.value[0]?.id
  const firstAny = draft.value.products[0]?.id ?? null
  selectedProductId.value = firstVisible ?? firstAny
}

const loadFile = async () => {
  isLoading.value = true
  status.value = 'idle'
  statusMessage.value = 'Loading the latest saved file.'

  try {
    const response = await fetch('/__admin/products-json')
    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Unable to load the JSON file.')
    }

    const parsed = JSON.parse(data.raw)
    const normalized = normalizeDraft(parsed)

    draft.value = normalized
    originalSerialized.value = serializeDraft(normalized)
    syncRawToDraft()
    ensureSelectedProduct()

    status.value = 'saved'
    statusMessage.value = 'Loaded the latest JSON file.'
  } catch (error) {
    status.value = 'error'
    statusMessage.value = error instanceof Error ? error.message : 'Unable to load the JSON file.'
  } finally {
    isLoading.value = false
  }
}

const reloadFile = () => {
  loadFile()
}

const saveFile = async () => {
  if (!canSave.value) return

  isSaving.value = true
  status.value = 'idle'
  statusMessage.value = 'Saving changes.'

  try {
    const serialized = draftSerialized.value
    const response = await fetch('/__admin/products-json', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ raw: serialized }),
    })
    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Unable to save the JSON file.')
    }

    const normalized = normalizeDraft(JSON.parse(data.raw))
    draft.value = normalized
    originalSerialized.value = serializeDraft(normalized)
    syncRawToDraft()
    ensureSelectedProduct()

    status.value = 'saved'
    statusMessage.value = 'Changes were written to example-products.json.'
  } catch (error) {
    status.value = 'error'
    statusMessage.value = error instanceof Error ? error.message : 'Unable to save the JSON file.'
  } finally {
    isSaving.value = false
  }
}

const addProduct = () => {
  const nextId = draft.value.products.reduce((max, product) => Math.max(max, Number(product.id) || 0), 0) + 1
  const product = createEmptyProduct()
  product.id = nextId
  product.name = `New Product ${nextId}`
  draft.value.products.unshift(product)
  selectedProductId.value = product.id
  statusMessage.value = 'New product added to the draft.'
}

const duplicateProduct = (product) => {
  const copy = clone(product)
  const nextId = draft.value.products.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
  copy.id = nextId
  copy.name = `${product.name || 'Product'} Copy`
  draft.value.products.splice(draft.value.products.indexOf(product) + 1, 0, copy)
  selectedProductId.value = copy.id
  statusMessage.value = 'Product duplicated in the draft.'
}

const removeProduct = (id) => {
  if (draft.value.products.length <= 1) return
  draft.value.products = draft.value.products.filter((product) => product.id !== id)
  ensureSelectedProduct()
  statusMessage.value = 'Product removed from the draft.'
}

const removeArrayItem = (list, index) => {
  list.splice(index, 1)
}

const addReview = (product) => {
  product.reviews.push({
    author: '',
    rating: 5,
    date: '',
    text: '',
    initials: '',
    helpful: 0,
  })
}

const getSpecEntries = (product) => Object.entries(product.specs || {})

const addSpec = (product) => {
  let key = 'New Spec'
  let suffix = 1

  while (Object.prototype.hasOwnProperty.call(product.specs, key)) {
    suffix += 1
    key = `New Spec ${suffix}`
  }

  product.specs[key] = ''
}

const renameSpecKey = (product, oldKey, newKey) => {
  if (oldKey === newKey) return
  const trimmed = newKey.trim()
  if (!trimmed) return
  const updated = {}

  Object.entries(product.specs).forEach(([key, value]) => {
    if (key === oldKey) {
      updated[trimmed] = value
    } else if (!Object.prototype.hasOwnProperty.call(updated, key)) {
      updated[key] = value
    }
  })

  product.specs = updated
}

const updateSpecValue = (product, key, value) => {
  product.specs[key] = value
}

const removeSpec = (product, key) => {
  const updated = { ...product.specs }
  delete updated[key]
  product.specs = updated
}

const openRawTab = () => {
  activeTab.value = 'raw'
  syncRawToDraft()
}

const resetRawToDraft = () => {
  syncRawToDraft()
}

const applyRawJson = () => {
  if (!canApplyRaw.value) return
  draft.value = normalizeDraft(parsedRaw.value.parsed)
  activeTab.value = 'structured'
  ensureSelectedProduct()
  statusMessage.value = 'Raw JSON was applied to the structured draft.'
}

const login = () => {
  if (pw.value === ADMIN_PASS) {
    sessionStorage.setItem(SESSION_KEY, '1')
    authed.value = true
    pw.value = ''
    err.value = ''
    loadFile()
  } else {
    err.value = 'Incorrect password. Please try again.'
    pw.value = ''
  }
}

const logout = () => {
  sessionStorage.removeItem(SESSION_KEY)
  authed.value = false
}

watch([filteredProducts, selectedCategoryFilter, searchQuery], () => {
  ensureSelectedProduct()
}, { deep: true })

watch(draft, () => {
  if (blockingIssues.value.length > 0) {
    statusMessage.value = blockingIssues.value[0].message
  } else if (dirty.value) {
    statusMessage.value = 'You have unsaved changes in the current draft.'
  }
}, { deep: true })

onMounted(() => {
  if (authed.value) {
    loadFile()
  }
})
</script>

<style scoped>
.al-wrap {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 2rem;
  background:
    radial-gradient(circle at top, rgba(244, 200, 87, 0.16), transparent 26%),
    linear-gradient(145deg, #07180f 0%, #0e2419 52%, #123125 100%);
}

.al-card {
  width: 100%;
  max-width: 420px;
  padding: 2.6rem 2.8rem;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 32px 64px rgba(0, 0, 0, 0.32);
}

.al-logo,
.adm-logo {
  font-family: 'Sora', sans-serif;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: #0d1c14;
}

.al-logo {
  font-size: 1.45rem;
  margin-bottom: 1.4rem;
}

.al-logo em,
.adm-logo em {
  color: #184d3b;
  font-style: normal;
}

.al-logo span,
.adm-logo span {
  color: #f4c857;
}

.al-heading {
  font-size: 1.55rem;
  margin-bottom: 0.45rem;
}

.al-sub {
  color: #607467;
  margin-bottom: 1.7rem;
}

.al-form {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.al-input,
.adm-field input,
.adm-field textarea,
.adm-search,
.adm-select,
.adm-raw-editor {
  width: 100%;
  border: 1.5px solid #d8e2dc;
  border-radius: 14px;
  background: #fff;
  color: #10271c;
  transition: border-color 0.18s, box-shadow 0.18s, background 0.18s;
}

.al-input {
  padding: 0.82rem 1rem;
  font-size: 0.95rem;
}

.al-input:focus,
.adm-field input:focus,
.adm-field textarea:focus,
.adm-search:focus,
.adm-select:focus,
.adm-raw-editor:focus {
  outline: none;
  border-color: #184d3b;
  box-shadow: 0 0 0 4px rgba(24, 77, 59, 0.1);
}

.al-error {
  color: #c43d17;
  font-size: 0.84rem;
  font-weight: 700;
}

.al-btn,
.adm-btn,
.adm-icon-btn,
.adm-product-nav {
  font-family: inherit;
}

.al-btn,
.adm-btn,
.adm-icon-btn {
  border: none;
  border-radius: 999px;
  font-weight: 700;
  transition: transform 0.18s, background 0.18s, opacity 0.18s, border-color 0.18s;
}

.al-btn,
.adm-btn-primary {
  background: #184d3b;
  color: #fff;
}

.al-btn {
  padding: 0.92rem 1rem;
}

.al-btn:hover,
.adm-btn:hover,
.adm-icon-btn:hover,
.adm-product-nav:hover {
  transform: translateY(-1px);
}

.adm-shell {
  min-height: 100vh;
  position: relative;
  background: linear-gradient(180deg, #eef3ef 0%, #f7faf8 100%);
}

.adm-background {
  position: fixed;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(circle at 10% 0%, rgba(244, 200, 87, 0.2), transparent 20%),
    radial-gradient(circle at 100% 0%, rgba(24, 77, 59, 0.12), transparent 28%);
}

.adm-topbar {
  position: sticky;
  top: 0;
  z-index: 10;
  backdrop-filter: blur(18px);
  background: rgba(247, 250, 248, 0.84);
  border-bottom: 1px solid rgba(209, 220, 213, 0.9);
}

.adm-topbar-inner,
.adm-main {
  width: min(1440px, calc(100% - 2rem));
  margin: 0 auto;
}

.adm-topbar-inner {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
  padding: 1.3rem 0 1.1rem;
}

.adm-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.15rem 0.5rem;
  margin-left: 0.35rem;
  border-radius: 999px;
  background: rgba(244, 200, 87, 0.18);
  color: #7b5c0d;
  font-size: 0.72rem;
}

.adm-title {
  margin-top: 0.3rem;
  font-size: clamp(1.7rem, 2.6vw, 2.5rem);
  color: #10271c;
}

.adm-subtitle,
.adm-note,
.adm-status-copy,
.adm-alert-summary,
.adm-note code,
.adm-subtitle code {
  color: #607467;
}

.adm-subtitle code,
.adm-note code,
.adm-product-nav-meta,
.adm-file-path {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
}

.adm-subtitle code,
.adm-note code {
  background: rgba(19, 36, 28, 0.06);
  padding: 0.16rem 0.36rem;
  border-radius: 8px;
  color: #173427;
}

.adm-actions,
.adm-detail-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.adm-btn {
  padding: 0.78rem 1.1rem;
  font-size: 0.9rem;
}

.adm-btn:disabled,
.adm-icon-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
  transform: none;
}

.adm-btn-ghost {
  background: rgba(255, 255, 255, 0.75);
  color: #173427;
  border: 1px solid #d5dfd9;
}

.adm-btn-danger {
  background: #fce7e1;
  color: #9f3211;
  border: 1px solid #f4c7bb;
}

.adm-btn-small {
  padding: 0.6rem 0.9rem;
  font-size: 0.82rem;
}

.adm-main {
  position: relative;
  padding: 1.8rem 0 2.6rem;
}

.adm-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(360px, 1fr);
  gap: 1rem;
  margin-bottom: 1rem;
}

.adm-panel,
.adm-hero-card,
.adm-metric-card,
.adm-alert-card {
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(212, 223, 216, 0.96);
  box-shadow: 0 18px 48px rgba(13, 40, 24, 0.08);
  backdrop-filter: blur(10px);
}

.adm-hero-card,
.adm-alert-card,
.adm-panel {
  border-radius: 26px;
  padding: 1.25rem;
}

.adm-kicker {
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.74rem;
  font-weight: 800;
  color: #607467;
}

.adm-status-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin: 0.7rem 0 0.5rem;
}

.adm-status-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.36rem 0.72rem;
  border-radius: 999px;
  background: rgba(24, 77, 59, 0.08);
  color: #184d3b;
  font-size: 0.8rem;
  font-weight: 800;
}

.adm-status-success {
  background: rgba(24, 77, 59, 0.11);
}

.adm-status-warning {
  background: rgba(244, 200, 87, 0.18);
  color: #7b5c0d;
}

.adm-status-error {
  background: rgba(214, 74, 33, 0.14);
  color: #a63b19;
}

.adm-metric-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.adm-metric-card {
  border-radius: 24px;
  padding: 1.2rem;
}

.adm-metric-value {
  margin-top: 0.8rem;
  font-family: 'Sora', sans-serif;
  font-size: 2rem;
  line-height: 1;
  color: #123124;
}

.adm-alerts {
  margin-bottom: 1rem;
}

.adm-alert-card {
  display: grid;
  grid-template-columns: auto auto 1fr;
  gap: 1rem;
  align-items: start;
}

.adm-alert-danger {
  border-color: #f0cabd;
}

.adm-alert-card h2 {
  font-size: 1.1rem;
  color: #143025;
}

.adm-issue-list {
  list-style: none;
  display: grid;
  gap: 0.5rem;
}

.adm-issue-list li {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  color: #455c4f;
}

.adm-issue-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  flex: 0 0 10px;
}

.adm-issue-dot-error {
  background: #d64a21;
}

.adm-issue-dot-warning {
  background: #d49b07;
}

.adm-workspace {
  display: grid;
  grid-template-columns: 350px minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
}

.adm-sidebar,
.adm-detail {
  min-height: 72vh;
}

.adm-sidebar {
  position: sticky;
  top: 7rem;
}

.adm-sidebar-top,
.adm-detail-head,
.adm-raw-head,
.adm-inline-head,
.adm-section-head {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
}

.adm-filter-stack {
  display: grid;
  gap: 0.75rem;
  margin: 1rem 0;
}

.adm-search,
.adm-select,
.adm-field input,
.adm-field textarea {
  padding: 0.82rem 0.95rem;
  font-size: 0.9rem;
}

.adm-product-list {
  display: grid;
  gap: 0.7rem;
  max-height: calc(72vh - 140px);
  overflow: auto;
  padding-right: 0.15rem;
}

.adm-product-nav {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.85rem;
  align-items: start;
  padding: 0.72rem;
  border-radius: 18px;
  border: 1px solid #e0e8e3;
  background: #f7faf8;
  text-align: left;
  cursor: pointer;
}

.adm-product-nav.active {
  border-color: #184d3b;
  background: rgba(24, 77, 59, 0.08);
}

.adm-product-nav-thumb,
.adm-image-preview {
  border-radius: 14px;
  object-fit: contain;
  background: #e7efea;
}

.adm-product-nav-thumb {
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 10;
}

.adm-product-nav-name {
  font-weight: 800;
  color: #173427;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.adm-product-nav-meta {
  color: #61756a;
  font-size: 0.78rem;
}

.adm-detail-inner,
.adm-form-grid {
  display: grid;
  gap: 1rem;
}

.adm-card-section {
  border: 1px solid #e1e9e4;
  border-radius: 22px;
  padding: 1rem;
  background: #f8fbf9;
}

.adm-card-section h3 {
  font-size: 1.08rem;
  color: #143025;
}

.adm-form-grid,
.adm-subgrid {
  grid-template-columns: 1fr;
}

.adm-field-grid {
  display: grid;
  gap: 0.8rem;
  margin-top: 0.9rem;
}

.adm-field-grid-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.adm-field-grid-3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.adm-field-grid-4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.adm-field-grid-5 {
  grid-template-columns: repeat(5, minmax(0, 1fr));
}

.adm-field,
.adm-checkbox-field {
  display: flex;
  flex-direction: column;
  gap: 0.38rem;
}

.adm-field span,
.adm-checkbox-field span {
  font-size: 0.79rem;
  font-weight: 800;
  color: #5f7368;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.adm-field textarea {
  resize: vertical;
  min-height: 110px;
}

.adm-checkbox-field {
  flex-direction: row;
  align-items: center;
  gap: 0.65rem;
  padding: 0.85rem 0.95rem;
  border: 1px solid #dbe4de;
  border-radius: 14px;
  background: #fff;
}

.adm-checkbox-field input {
  width: 16px;
  height: 16px;
}

.adm-repeat-list {
  display: grid;
  gap: 0.75rem;
  margin-bottom: 0.9rem;
}

.adm-repeat-row,
.adm-review-card {
  border: 1px solid #e1e9e4;
  border-radius: 18px;
  background: #fff;
  padding: 0.8rem;
}

.adm-repeat-row {
  display: flex;
  gap: 0.75rem;
  align-items: flex-end;
}

.adm-repeat-row-media {
  flex-direction: column;
  align-items: stretch;
}

.adm-repeat-row-tight {
  align-items: flex-end;
}

.adm-field-grow {
  flex: 1;
}

.adm-field-hex {
  width: 150px;
}

.adm-image-preview {
  width: 100%;
  height: auto;
  min-height: 220px;
  max-height: 360px;
  flex: 0 0 auto;
}

.adm-icon-btn {
  padding: 0.72rem 0.9rem;
  background: #edf3ef;
  color: #173427;
  border: 1px solid #d9e3dc;
}

.adm-review-card {
  display: grid;
  gap: 0.9rem;
}

.adm-review-actions {
  display: flex;
  align-items: flex-end;
}

.adm-empty-detail,
.adm-empty-state {
  padding: 1.1rem;
  border: 1px dashed #d7e1db;
  border-radius: 18px;
  color: #607467;
  background: #f8fbf9;
}

.adm-raw-panel {
  min-height: 72vh;
}

.adm-raw-editor {
  min-height: 66vh;
  margin-top: 1rem;
  padding: 1rem 1.1rem;
  resize: vertical;
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  line-height: 1.7;
  background: linear-gradient(180deg, rgba(247, 250, 248, 0.98), rgba(240, 246, 242, 0.95));
}

.adm-panel-footer {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 0.85rem;
  font-size: 0.83rem;
}

.adm-hint {
  color: #61756a;
}

.adm-validation-ok {
  color: #184d3b;
  font-weight: 700;
}

.adm-validation-error {
  color: #a63b19;
  font-weight: 700;
}

@media (max-width: 1280px) {
  .adm-workspace {
    grid-template-columns: 320px minmax(0, 1fr);
  }

  .adm-field-grid-4,
  .adm-field-grid-5 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 1080px) {
  .adm-hero,
  .adm-workspace,
  .adm-alert-card {
    grid-template-columns: 1fr;
  }

  .adm-sidebar {
    position: static;
  }
}

@media (max-width: 760px) {
  .adm-topbar-inner,
  .adm-sidebar-top,
  .adm-detail-head,
  .adm-raw-head,
  .adm-section-head,
  .adm-inline-head,
  .adm-panel-footer {
    flex-direction: column;
    align-items: stretch;
  }

  .adm-actions .adm-btn,
  .adm-detail-actions .adm-btn {
    width: 100%;
  }

  .adm-topbar-inner,
  .adm-main {
    width: min(100%, calc(100% - 1.2rem));
  }

  .adm-metric-grid,
  .adm-field-grid-2,
  .adm-field-grid-3,
  .adm-field-grid-4,
  .adm-field-grid-5 {
    grid-template-columns: 1fr;
  }

  .adm-repeat-row {
    flex-direction: column;
    align-items: stretch;
  }

  .adm-field-hex,
  .adm-image-preview {
    width: 100%;
    max-width: none;
  }

  .adm-image-preview {
    min-height: 180px;
    height: auto;
  }
}
</style>
