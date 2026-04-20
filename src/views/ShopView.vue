<template>
  <div class="container">
    <!-- Breadcrumb -->
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <RouterLink to="/">Home</RouterLink>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
      <span>Shop</span>
    </nav>

    <div class="layout-shop">
      <!-- ═══════ SIDEBAR FILTERS ═══════ -->
      <aside class="filters" aria-label="Product filters">
        <div class="filter-header">
          <h3>Filter Products</h3>
          <button class="filter-clear" @click="clearFilters">Clear All</button>
        </div>

        <div class="filter-group">
          <p class="filter-group-title">Price Range</p>
          <div class="price-range-wrap">
            <input
              class="price-range-input"
              type="range"
              min="300"
              max="7000"
              step="100"
              v-model="maxPrice"
            />
            <div class="price-label">
              <span>₱300</span>
              <strong>Up to ₱{{ Number(maxPrice).toLocaleString() }}</strong>
            </div>
          </div>
        </div>

        <div class="filter-group">
          <p class="filter-group-title">Category</p>
          <label v-for="cat in allCategories" :key="cat" class="filter-option">
            <input
              type="checkbox"
              :value="cat"
              v-model="selectedCategories"
            />
            {{ cat }}
          </label>
        </div>

        <div class="filter-group">
          <p class="filter-group-title">Brand</p>
          <label v-for="brand in allBrands" :key="brand" class="filter-option">
            <input type="checkbox" :value="brand" v-model="selectedBrands" />
            {{ brand }}
          </label>
        </div>

        <div class="filter-group">
          <p class="filter-group-title">Skill Level</p>
          <label v-for="level in allSkillLevels" :key="level" class="filter-option">
            <input type="checkbox" :value="level" v-model="selectedLevels" />
            {{ level }}
          </label>
        </div>
      </aside>

      <!-- ═══════ MAIN CONTENT ═══════ -->
      <section>
        <div class="shop-toolbar">
          <div class="shop-toolbar-left">
            <h1>Shop All Products</h1>
            <p>{{ filteredProducts.length }} products found</p>
          </div>
          <div class="shop-toolbar-right">
            <select class="sort-select" v-model="sortBy" aria-label="Sort products">
              <option value="popular">Most Popular</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest First</option>
            </select>
          </div>
        </div>

        <!-- Active filter chips -->
        <div v-if="hasActiveFilters" class="active-filters">
          <span
            v-for="cat in selectedCategories"
            :key="`c-${cat}`"
            class="filter-chip"
            @click="selectedCategories = selectedCategories.filter(c => c !== cat)"
          >
            {{ cat }} <button aria-label="Remove filter">×</button>
          </span>
          <span
            v-for="brand in selectedBrands"
            :key="`b-${brand}`"
            class="filter-chip"
            @click="selectedBrands = selectedBrands.filter(b => b !== brand)"
          >
            {{ brand }} <button aria-label="Remove filter">×</button>
          </span>
          <span
            v-for="level in selectedLevels"
            :key="`l-${level}`"
            class="filter-chip"
            @click="selectedLevels = selectedLevels.filter(l => l !== level)"
          >
            {{ level }} <button aria-label="Remove filter">×</button>
          </span>
        </div>

        <!-- Product Grid -->
        <div class="shop-grid shop-grid-products" v-if="filteredProducts.length > 0">
          <ProductCard
            v-for="product in sortedProducts"
            :key="product.id"
            :product="product"
            :show-price="false"
            show-compare
            :is-compared="compareSet.has(product.id)"
            @toggle-compare="toggleCompare"
          />
        </div>
        <div v-else class="no-results">
          <p style="text-align:center;padding:3rem;color:var(--muted);font-size:1rem;">
            No products match your current filters.<br />
            <button class="filter-clear" style="font-size:1rem;margin-top:0.75rem;text-decoration:underline" @click="clearFilters">Clear all filters</button>
          </p>
        </div>
      </section>
    </div>
  </div>

  <!-- ═══════ COMPARE BAR ═══════ -->
  <div class="compare-bar" :class="{ visible: compareSet.size > 0 }" role="status">
    <p>
      <strong>{{ compareSet.size }}/3</strong> products selected for comparison
    </p>
    <div class="compare-bar-actions">
      <button class="compare-clear" @click="compareSet = new Set()">Clear</button>
      <button class="btn btn-primary btn-sm" :disabled="compareSet.size < 2">Compare Now</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import ProductCard from '../components/ProductCard.vue'
import { products } from '../data'

const maxPrice = ref(7000)
const sortBy = ref('popular')
const selectedCategories = ref([])
const selectedBrands = ref([])
const selectedLevels = ref([])
const compareSet = ref(new Set())

const allCategories = [...new Set(products.map(p => p.category))]
const allBrands = [...new Set(products.map(p => p.brand))]
const allSkillLevels = [...new Set(products.map(p => p.skillLevel))]

const hasActiveFilters = computed(() =>
  selectedCategories.value.length > 0 ||
  selectedBrands.value.length > 0 ||
  selectedLevels.value.length > 0
)

const filteredProducts = computed(() => {
  return products.filter(p => {
    if (p.price > maxPrice.value) return false
    if (selectedCategories.value.length && !selectedCategories.value.includes(p.category)) return false
    if (selectedBrands.value.length && !selectedBrands.value.includes(p.brand)) return false
    if (selectedLevels.value.length && !selectedLevels.value.includes(p.skillLevel)) return false
    return true
  })
})

const sortedProducts = computed(() => {
  const list = [...filteredProducts.value]
  if (sortBy.value === 'price-asc') return list.sort((a, b) => a.price - b.price)
  if (sortBy.value === 'price-desc') return list.sort((a, b) => b.price - a.price)
  if (sortBy.value === 'rating') return list.sort((a, b) => b.rating - a.rating)
  if (sortBy.value === 'newest') return list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0))
  return list.sort((a, b) => b.reviewCount - a.reviewCount)
})

const clearFilters = () => {
  selectedCategories.value = []
  selectedBrands.value = []
  selectedLevels.value = []
  maxPrice.value = 7000
}

const toggleCompare = (id) => {
  const s = new Set(compareSet.value)
  if (s.has(id)) {
    s.delete(id)
  } else {
    if (s.size >= 3) {
      alert('You can compare up to 3 products at once.')
      return
    }
    s.add(id)
  }
  compareSet.value = s
}
</script>
