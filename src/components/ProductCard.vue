<template>
  <article class="product-card fade-up">
    <div class="card-img-wrap">
      <img :src="images[0]" :alt="product.name" loading="lazy" />

      <span class="card-badge" :class="badgeClass">{{ product.tag }}</span>
      <span v-if="product.isNew" class="card-badge card-badge-new" style="top:2.4rem">New</span>

      <button class="card-wishlist" aria-label="Add to wishlist">♡</button>

      <div class="card-overlay">
        <RouterLink :to="`/product/${product.id}`" class="card-overlay-btn">Quick View</RouterLink>
      </div>
    </div>

    <div class="card-body">
      <p class="card-brand">{{ product.brand }}</p>
      <h3 class="card-name">{{ product.name }}</h3>
      <p class="card-subtitle">{{ product.subtitle }}</p>

      <div class="card-rating">
        <span class="stars">{{ starDisplay(product.rating) }}</span>
        <span class="review-count">{{ product.rating }} ({{ product.reviewCount }})</span>
      </div>

      <div v-if="showPrice" class="card-price-row">
        <span class="card-price">{{ product.priceFormatted }}</span>
        <span v-if="product.originalPriceFormatted" class="card-price-original">{{ product.originalPriceFormatted }}</span>
        <span v-if="product.originalPrice" class="card-price-save">
          Save ₱{{ (product.originalPrice - product.price).toLocaleString() }}
        </span>
      </div>

      <RouterLink :to="`/product/${product.id}`" class="card-cta">View Details →</RouterLink>

      <label v-if="showCompare" class="compare-pick">
        <input type="checkbox" :checked="isCompared" @change="$emit('toggle-compare', product.id)" />
        Compare
      </label>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { getProductImages } from '../store/imageOverrides'

const props = defineProps({
  product: { type: Object, required: true },
  showCompare: { type: Boolean, default: false },
  isCompared: { type: Boolean, default: false },
  showPrice: { type: Boolean, default: true },
})

defineEmits(['toggle-compare'])

const images = computed(() => getProductImages(props.product))

const starDisplay = (rating) => {
  const full = Math.floor(rating)
  const half = rating % 1 >= 0.5 ? 1 : 0
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - half)
}

const badgeClass = {
  'card-badge-new': props.product.tag === 'New Arrival',
  'card-badge-sale': props.product.tag === 'Sale',
  'card-badge-safety': props.product.tag === 'Safety',
  'card-badge-travel': props.product.tag === 'Travel',
}
</script>
