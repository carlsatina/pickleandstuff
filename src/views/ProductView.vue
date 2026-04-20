<template>
  <main>
    <div class="container">
      <!-- Breadcrumb -->
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <RouterLink to="/">Home</RouterLink>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        <RouterLink to="/shop">Shop</RouterLink>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
        <span>{{ product.name }}</span>
      </nav>

      <!-- ═══════ PDP LAYOUT ═══════ -->
      <div class="product-detail-layout">

        <!-- GALLERY -->
        <div class="product-gallery">
          <div class="gallery-main" @mousemove="onZoomMove" @mouseleave="resetZoom">
            <img
              :src="activeImage"
              :alt="product.name"
              :style="zoomStyle"
            />
          </div>
          <div class="gallery-thumbs" v-if="productImages.length > 1">
            <button
              v-for="(img, i) in productImages"
              :key="i"
              class="gallery-thumb"
              :class="{ active: activeImage === img }"
              @click="activeImage = img"
              :aria-label="`View image ${i + 1}`"
            >
              <img :src="img" :alt="`${product.name} view ${i + 1}`" />
            </button>
          </div>
        </div>

        <!-- INFO PANEL -->
        <div class="product-info-panel">
          <span class="pdp-tag">{{ product.category }} · {{ product.tag }}</span>
          <h1 class="pdp-name">{{ product.name }}</h1>
          <p class="pdp-subtitle">{{ product.subtitle }}</p>

          <div class="pdp-rating">
            <span class="pdp-stars">{{ starDisplay(product.rating) }}</span>
            <span class="pdp-rating-num">{{ product.rating }}</span>
            <a href="#reviews">{{ product.reviewCount }} reviews</a>
            <span style="color:var(--border);margin:0 0.25rem">·</span>
            <span style="color:var(--muted);font-size:0.85rem">{{ product.skillLevel }}</span>
          </div>

          <div class="pdp-price-row">
            <span class="pdp-price">{{ product.priceFormatted }}</span>
            <span v-if="product.originalPriceFormatted" class="pdp-price-original">{{ product.originalPriceFormatted }}</span>
            <span v-if="product.originalPrice" class="pdp-price-save">
              Save ₱{{ (product.originalPrice - product.price).toLocaleString() }}
            </span>
          </div>

          <div class="pdp-stock-row">
            <span class="pdp-stock-pill" :class="{ low: isLowStock, out: !product.inStock || stockCount <= 0 }">
              {{ stockLabel }}
            </span>
            <span v-if="product.inStock && stockCount > 0" class="pdp-stock-note">
              {{ stockCount }} {{ stockCount === 1 ? 'unit' : 'units' }} left
            </span>
          </div>

          <!-- Colors -->
          <div v-if="product.colors.length > 0" style="margin-bottom:1.25rem">
            <p class="pdp-section-label">Color — <strong style="color:var(--text);text-transform:none;font-size:0.85rem">{{ selectedColor }}</strong></p>
            <div class="pdp-colors">
              <button
                v-for="color in product.colors"
                :key="color.name"
                class="color-swatch"
                :class="{ active: selectedColor === color.name }"
                :style="{ backgroundColor: color.hex }"
                :title="color.name"
                @click="selectedColor = color.name"
                :aria-label="color.name"
              ></button>
            </div>
          </div>

          <!-- Weights -->
          <div v-if="product.weights.length > 0" style="margin-bottom:1.5rem">
            <p class="pdp-section-label">Weight — <strong style="color:var(--text);text-transform:none;font-size:0.85rem">{{ selectedWeight }}</strong></p>
            <div class="pdp-weights">
              <button
                v-for="w in product.weights"
                :key="w"
                class="weight-btn"
                :class="{ active: selectedWeight === w }"
                @click="selectedWeight = w"
              >{{ w }}</button>
            </div>
          </div>

          <!-- Key Features -->
          <div class="pdp-features" style="margin-bottom:1.5rem">
            <ul>
              <li v-for="f in product.features" :key="f">{{ f }}</li>
            </ul>
          </div>

          <!-- Notify CTA -->
          <div class="notify-form">
            <p class="pdp-section-label" style="margin-bottom:0.5rem">Get Notified When Purchasing Opens</p>
            <div class="notify-input-wrap">
              <input
                class="notify-input"
                type="email"
                placeholder="your@email.com"
                v-model="notifyEmail"
              />
              <button class="btn btn-dark" @click="handleNotify" style="border-radius:var(--radius-full);padding:0.7rem 1.25rem;font-size:0.85rem">
                {{ notifySubmitted ? '✓ Done!' : 'Notify Me' }}
              </button>
            </div>
            <p class="notify-note">No spam. We will email you once purchasing is live.</p>
          </div>

          <!-- Trust Icons -->
          <div class="pdp-trust">
            <div class="pdp-trust-item">
              <span>🚚</span>Free Shipping<br />over ₱2,000
            </div>
            <div class="pdp-trust-item">
              <span>🔄</span>30-Day<br />Easy Returns
            </div>
            <div class="pdp-trust-item">
              <span>🏅</span>USAPA<br />Approved
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══════ TABS: DESCRIPTION / SPECS / REVIEWS ═══════ -->
    <div class="pdp-tabs-section container" id="reviews">
      <nav class="pdp-tab-nav" aria-label="Product details">
        <button
          class="pdp-tab-btn"
          :class="{ active: tab === 'description' }"
          @click="tab = 'description'"
        >Description</button>
        <button
          class="pdp-tab-btn"
          :class="{ active: tab === 'specs' }"
          @click="tab = 'specs'"
        >Specifications</button>
        <button
          class="pdp-tab-btn"
          :class="{ active: tab === 'reviews' }"
          @click="tab = 'reviews'"
        >Reviews ({{ product.reviewCount }})</button>
      </nav>

      <!-- Description Tab -->
      <div class="pdp-tab-panel" :class="{ active: tab === 'description' }">
        <p class="pdp-description">{{ product.description }}</p>
      </div>

      <!-- Specs Tab -->
      <div class="pdp-tab-panel" :class="{ active: tab === 'specs' }">
        <table class="specs-table" aria-label="Product specifications">
          <tbody>
            <tr v-for="(value, key) in product.specs" :key="key">
              <td>{{ key }}</td>
              <td>{{ value }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Reviews Tab -->
      <div class="pdp-tab-panel" :class="{ active: tab === 'reviews' }">
        <div class="reviews-layout">
          <!-- Rating Summary -->
          <div class="rating-summary">
            <p class="rating-big">{{ product.rating }}</p>
            <p class="rating-stars-big">★★★★★</p>
            <p class="rating-total">{{ product.reviewCount }} verified reviews</p>
            <div class="rating-bars">
              <div
                v-for="n in [5, 4, 3, 2, 1]"
                :key="n"
                class="rating-bar-row"
              >
                <span class="rating-bar-label">{{ n }}</span>
                <div class="rating-bar-track">
                  <div
                    class="rating-bar-fill"
                    :style="{ width: barWidth(n) }"
                  ></div>
                </div>
                <span class="rating-bar-count">{{ product.ratingBreakdown[n] ?? 0 }}</span>
              </div>
            </div>
          </div>

          <!-- Individual Reviews -->
          <div class="reviews-list">
            <article v-for="review in product.reviews" :key="review.author" class="review-card">
              <div class="review-header">
                <div class="review-avatar">{{ review.initials }}</div>
                <div class="review-meta">
                  <p class="review-name">{{ review.author }}</p>
                  <p class="review-date">{{ review.date }}</p>
                </div>
                <p class="review-stars">{{ '★'.repeat(review.rating) }}{{ '☆'.repeat(5 - review.rating) }}</p>
              </div>
              <p class="review-text">{{ review.text }}</p>
              <p class="review-helpful">
                <span>{{ review.helpful }}</span> people found this helpful
              </p>
            </article>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══════ RELATED PRODUCTS ═══════ -->
    <section class="section section-muted">
      <div class="container">
        <div class="section-header">
          <div class="section-header-left">
            <h2>You May Also Like</h2>
          </div>
          <RouterLink to="/shop">View All →</RouterLink>
        </div>
        <div class="shop-grid">
          <ProductCard
            v-for="p in relatedProducts"
            :key="p.id"
            :product="p"
          />
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import ProductCard from '../components/ProductCard.vue'
import { products } from '../data'
import { getProductImages } from '../store/imageOverrides'

const route = useRoute()
const tab = ref('description')
const notifyEmail = ref('')
const notifySubmitted = ref(false)
const zoom = ref({ x: 50, y: 50 })

const product = computed(() => {
  const id = parseInt(route.params.id)
  return products.find(p => p.id === id) || products[0]
})

const productImages = computed(() => getProductImages(product.value))

const activeImage = ref(productImages.value[0])
const selectedColor = ref(product.value.colors[0]?.name ?? '')
const selectedWeight = ref(product.value.weights[0] ?? '')

watch(product, (p) => {
  activeImage.value = getProductImages(p)[0]
  selectedColor.value = p.colors[0]?.name ?? ''
  selectedWeight.value = p.weights[0] ?? ''
  tab.value = 'description'
})

watch(productImages, (imgs) => {
  if (!imgs.includes(activeImage.value)) {
    activeImage.value = imgs[0]
  }
})

const relatedProducts = computed(() =>
  products.filter(p => p.id !== product.value.id).slice(0, 3)
)

const starDisplay = (rating) => {
  const full = Math.floor(rating)
  const half = rating % 1 >= 0.5 ? 1 : 0
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - half)
}

const totalReviews = computed(() =>
  Object.values(product.value.ratingBreakdown).reduce((a, b) => a + b, 0)
)

const barWidth = (stars) => {
  const count = product.value.ratingBreakdown[stars] ?? 0
  return totalReviews.value > 0 ? `${(count / totalReviews.value) * 100}%` : '0%'
}

const stockCount = computed(() => {
  const count = Number(product.value.stockCount)
  return Number.isFinite(count) && count > 0 ? count : 0
})

const isLowStock = computed(() => product.value.inStock && stockCount.value > 0 && stockCount.value <= 5)

const stockLabel = computed(() => {
  if (!product.value.inStock || stockCount.value <= 0) return 'Out of stock'
  if (isLowStock.value) return 'Low stock'
  return 'In stock'
})

const zoomStyle = computed(() => ({
  transformOrigin: `${zoom.value.x}% ${zoom.value.y}%`,
}))
const onZoomMove = (e) => {
  const r = e.currentTarget.getBoundingClientRect()
  zoom.value = {
    x: ((e.clientX - r.left) / r.width) * 100,
    y: ((e.clientY - r.top) / r.height) * 100,
  }
}
const resetZoom = () => { zoom.value = { x: 50, y: 50 } }

const handleNotify = () => {
  if (!notifyEmail.value) return
  notifySubmitted.value = true
  notifyEmail.value = ''
  setTimeout(() => { notifySubmitted.value = false }, 4000)
}
</script>
