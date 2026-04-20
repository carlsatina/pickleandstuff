<template>
  <main>
    <!-- ═══════════ HERO ═══════════ -->
    <section class="hero">
      <div class="hero-bg" aria-hidden="true"></div>
      <div class="container hero-grid">
        <div class="hero-text">
          <span class="eyebrow">Professional Performance Collection</span>
          <h1>{{ heroHeadline }}<br /><em>{{ heroHighlight }}</em></h1>
          <p>{{ heroDescription }}</p>
          <div class="hero-actions">
            <RouterLink to="/shop" class="btn btn-primary btn-lg">Shop the Collection</RouterLink>
            <RouterLink to="/shop" class="btn btn-ghost btn-lg">Browse Paddles →</RouterLink>
          </div>
          <div class="hero-stats">
            <div class="hero-stat">
              <strong>500+</strong>
              <span>Products Available</span>
            </div>
            <div class="hero-stat">
              <strong>10K+</strong>
              <span>Happy Players</span>
            </div>
            <div class="hero-stat">
              <strong>4.9★</strong>
              <span>Average Rating</span>
            </div>
          </div>
        </div>

        <div class="hero-visual">
          <div class="hero-img-wrap">
            <img
              :src="heroProduct.images[0] || fallbackHeroImage"
              :alt="heroProduct.name || 'Featured product'"
            />
          </div>
          <div class="hero-float hero-float-tl">
            <p class="hero-float-label">Top Rated</p>
            <p class="hero-float-stars">★★★★★</p>
            <p class="hero-float-value">{{ topRatedProduct.rating.toFixed(1) }} / 5.0</p>
          </div>
          <div class="hero-float hero-float-br">
            <p class="hero-float-label">Best Seller</p>
            <p class="hero-float-value">{{ bestSellerProduct.name }}</p>
            <p class="hero-float-stars hero-float-meta">
              {{ bestSellerProduct.reviewCount }} reviews
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════ TRUST BAR ═══════════ -->
    <section class="trust-bar">
      <div class="container trust-bar-inner">
        <div class="trust-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
          </svg>
          <span>Free Shipping Over ₱2,000</span>
        </div>
        <div class="trust-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
          </svg>
          <span>30-Day Easy Returns</span>
        </div>
        <div class="trust-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          <span>Quality Guaranteed</span>
        </div>
        <div class="trust-item">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.42 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6.09 6.09l.96-.96a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
          </svg>
          <span>Local Support Team</span>
        </div>
      </div>
    </section>

    <!-- ═══════════ CATEGORIES ═══════════ -->
    <section class="section container">
      <div class="section-header">
        <div class="section-header-left">
          <h2>Shop by Category</h2>
          <p>Everything you need on and off the court.</p>
        </div>
        <RouterLink to="/shop">View All →</RouterLink>
      </div>
      <div class="category-grid">
        <RouterLink
          v-for="(cat, i) in categories"
          :key="cat.title"
          to="/shop"
          class="category-card fade-up"
          :class="`delay-${i + 1}`"
        >
          <img :src="cat.image" :alt="cat.title" loading="lazy" />
          <div class="cat-overlay">
            <h3>{{ cat.title }}</h3>
            <p>{{ cat.text }}</p>
            <span class="cat-count">{{ cat.count }} product{{ cat.count !== 1 ? 's' : '' }}</span>
          </div>
        </RouterLink>
      </div>
    </section>

    <!-- ═══════════ FEATURED PRODUCTS ═══════════ -->
    <section class="section section-muted">
      <div class="container">
        <div class="section-header">
          <div class="section-header-left">
            <h2>Featured Products</h2>
            <p>Performance-tested gear curated for control, comfort, and confidence.</p>
          </div>
          <RouterLink to="/shop">Shop All →</RouterLink>
        </div>
        <div class="shop-grid">
          <ProductCard
            v-for="product in featuredProducts"
            :key="product.id"
            :product="product"
          />
        </div>
      </div>
    </section>

    <!-- ═══════════ TESTIMONIALS ═══════════ -->
    <section class="section container">
      <div class="section-header">
        <div class="section-header-left">
          <h2>What Players Are Saying</h2>
          <p>Real feedback from players across all skill levels.</p>
        </div>
      </div>
      <div class="testimonials-grid">
        <div v-for="(t, i) in testimonials" :key="i" class="testimonial-card fade-up" :class="`delay-${i + 1}`">
          <p class="t-stars">★★★★★</p>
          <p class="t-text">{{ t.text }}</p>
          <div class="t-author">
            <div class="t-avatar">{{ t.initials }}</div>
            <div>
              <p class="t-author-name">{{ t.name }}</p>
              <p class="t-author-sub">{{ t.role }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════ CTA BANNER ═══════════ -->
    <section class="section-sm">
      <div class="container">
        <div class="cta-banner">
          <h2>Ready to Elevate Your Game?</h2>
          <p>Join thousands of players who trust PicklePrime for gear that performs when it counts.</p>
          <RouterLink to="/shop" class="btn btn-primary btn-lg">Explore All Products</RouterLink>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import ProductCard from '../components/ProductCard.vue'
import { categories, featuredProducts, products } from '../data'

const fallbackHeroImage = 'https://images.unsplash.com/photo-1626224583764-f87db24ac0f2?auto=format&fit=crop&w=900&q=80'

const topRatedProduct = [...products].sort((a, b) => {
  if (b.rating !== a.rating) return b.rating - a.rating
  return b.reviewCount - a.reviewCount
})[0]

const bestSellerProduct =
  [...products]
    .filter((product) => product.tag === 'Best Seller')
    .sort((a, b) => b.reviewCount - a.reviewCount)[0] ||
  [...products].sort((a, b) => b.reviewCount - a.reviewCount)[0]

const heroProduct = bestSellerProduct || topRatedProduct || products[0]
const heroHeadline = heroProduct?.name || 'Play Smarter.'
const heroHighlight = heroProduct?.subtitle || 'Win More.'
const heroDescription =
  heroProduct?.description ||
  'Precision-engineered pickleball paddles and gear for players who demand performance at every level.'

const testimonials = [
  {
    text: 'Switched to the Carbon Pro 16mm after years of fiberglass paddles and the difference is night and day. My spin game went to another level immediately.',
    name: 'Marco T.',
    role: 'Intermediate Player, Manila',
    initials: 'MT',
  },
  {
    text: 'The customer service was exceptional. They helped me pick the right paddle for my skill level and playing style. Arrived in 2 days — fast!',
    name: 'Sofia R.',
    role: 'Beginner Player, Cebu',
    initials: 'SR',
  },
  {
    text: 'I have ordered twice now. First the paddle, then the backpack. Both are excellent quality. PicklePrime is my go-to for all pickleball gear.',
    name: 'Daniel K.',
    role: 'Club Player, Davao',
    initials: 'DK',
  },
]
</script>
