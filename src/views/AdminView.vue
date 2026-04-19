<template>
  <!-- ── LOGIN SCREEN ────────────────────────────────── -->
  <div v-if="!authed" class="al-wrap">
    <div class="al-card">
      <p class="al-logo">Pickle<em>Prime</em><span>·</span></p>
      <h1 class="al-heading">Admin Panel</h1>
      <p class="al-sub">Enter your admin password to manage product images.</p>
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

  <!-- ── ADMIN DASHBOARD ────────────────────────────── -->
  <div v-else class="adm-wrap">
    <!-- Header bar -->
    <header class="adm-header">
      <div class="adm-header-inner">
        <div>
          <p class="adm-logo">Pickle<em>Prime</em> <span class="adm-badge">Admin</span></p>
          <p class="adm-header-sub">Product Image Manager</p>
        </div>
        <button class="adm-logout" @click="logout">Sign Out</button>
      </div>
    </header>

    <main class="adm-body">
      <!-- Notice banner -->
      <div class="adm-notice">
        <span class="adm-notice-icon">ℹ</span>
        <span>
          Changes save automatically and are reflected immediately on the public store.
          Images must be valid, publicly accessible URLs (HTTPS recommended).
          <strong>Original images are never deleted</strong> — you can always reset.
        </span>
      </div>

      <!-- Product rows -->
      <div class="adm-products">
        <section
          v-for="product in products"
          :key="product.id"
          class="adm-product-card"
        >
          <!-- Product header -->
          <div class="adm-product-header">
            <img
              class="adm-product-thumb"
              :src="getProductImages(product)[0]"
              :alt="product.name"
              @error="onThumbError"
            />
            <div class="adm-product-meta">
              <h2 class="adm-product-name">{{ product.name }}</h2>
              <p class="adm-product-info">{{ product.category }} · {{ product.brand }} · {{ product.priceFormatted }}</p>
              <span v-if="hasOverrides(product.id)" class="adm-modified-badge">● Custom images active</span>
            </div>
            <button
              v-if="hasOverrides(product.id)"
              class="adm-reset-all"
              @click="resetAll(product.id)"
              title="Revert all images to originals"
            >
              ↺ Reset All
            </button>
          </div>

          <!-- Image slots -->
          <div class="adm-slots">
            <div
              v-for="(_, i) in slotsFor(product)"
              :key="i"
              class="adm-slot"
            >
              <!-- Preview -->
              <div class="adm-preview-wrap">
                <img
                  class="adm-preview-img"
                  :src="previewFor(product, i)"
                  :alt="`Image ${i + 1}`"
                  @error="onImgError($event, product, i)"
                />
                <div class="adm-preview-labels">
                  <span class="adm-slot-label">Image {{ i + 1 }}{{ i === 0 ? ' — Primary' : '' }}</span>
                  <span v-if="isOverridden(product.id, i)" class="adm-overridden-dot">Custom</span>
                  <span v-else class="adm-original-dot">Original</span>
                </div>
              </div>

              <!-- URL input -->
              <div class="adm-input-row">
                <input
                  type="url"
                  class="adm-url-input"
                  :placeholder="product.images[i] ?? 'Paste image URL…'"
                  :value="imageOverrides[product.id]?.[i] ?? ''"
                  @change="handleChange(product.id, i, $event.target.value)"
                  @paste="handlePaste(product.id, i, $event)"
                  spellcheck="false"
                />
                <button
                  v-if="isOverridden(product.id, i)"
                  class="adm-reset-btn"
                  title="Revert to original"
                  @click="resetOne(product.id, i)"
                >↺</button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { products } from '../data'
import {
  imageOverrides,
  getProductImages,
  setImageOverride,
  resetProductOverrides,
  hasOverrides,
} from '../store/imageOverrides'

/* ── Auth ─────────────────────────────────────────── */
const ADMIN_PASS = 'admin1234'
const SESSION_KEY = 'pp_admin_authed'

const authed = ref(sessionStorage.getItem(SESSION_KEY) === '1')
const pw = ref('')
const err = ref('')

const login = () => {
  if (pw.value === ADMIN_PASS) {
    sessionStorage.setItem(SESSION_KEY, '1')
    authed.value = true
    pw.value = ''
    err.value = ''
  } else {
    err.value = 'Incorrect password. Please try again.'
    pw.value = ''
  }
}

const logout = () => {
  sessionStorage.removeItem(SESSION_KEY)
  authed.value = false
}

/* ── Image helpers ────────────────────────────────── */
const MAX_IMAGES = 4

const slotsFor = (product) => {
  const len = Math.max(product.images.length, 1)
  return Array.from({ length: Math.min(len, MAX_IMAGES) })
}

const previewFor = (product, i) => {
  const ov = imageOverrides[product.id]?.[i]
  return ov && ov.trim() ? ov.trim() : (product.images[i] ?? '')
}

const isOverridden = (productId, i) =>
  !!(imageOverrides[productId]?.[i] && imageOverrides[productId][i].trim())

const handleChange = (productId, i, val) => {
  setImageOverride(productId, i, val)
}

const handlePaste = (productId, i, evt) => {
  setTimeout(() => {
    const val = evt.target.value
    setImageOverride(productId, i, val)
  }, 0)
}

const resetOne = (productId, i) => setImageOverride(productId, i, '')
const resetAll = (productId) => resetProductOverrides(productId)

/* ── Error fallbacks ──────────────────────────────── */
const FALLBACK = 'https://images.unsplash.com/photo-1626224583764-f87db24ac0f2?auto=format&fit=crop&w=400&q=60'
const onThumbError = (e) => { e.target.src = FALLBACK }
const onImgError = (e, product, i) => {
  e.target.src = product.images[i] ?? FALLBACK
}
</script>

<style scoped>
/* ── Login ───────────────────────────────────────── */
.al-wrap {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #07180f 0%, #0f2e1d 100%);
  padding: 2rem;
}
.al-card {
  background: #fff;
  border-radius: 20px;
  padding: 2.5rem 2.75rem;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 32px 64px rgba(0,0,0,0.35);
}
.al-logo {
  font-family: 'Sora', sans-serif;
  font-weight: 800;
  font-size: 1.4rem;
  letter-spacing: -0.03em;
  margin-bottom: 1.5rem;
  color: #0d1c14;
}
.al-logo em { color: #184d3b; font-style: normal; }
.al-logo span { color: #f4c857; }
.al-heading { font-size: 1.5rem; margin-bottom: 0.4rem; }
.al-sub { color: #6a7d73; font-size: 0.88rem; margin-bottom: 1.75rem; }
.al-form { display: flex; flex-direction: column; gap: 0.75rem; }
.al-input {
  border: 1.5px solid #dde7e1;
  border-radius: 10px;
  padding: 0.78rem 1rem;
  font-size: 0.92rem;
  font-family: inherit;
  color: #0d1c14;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.al-input:focus {
  outline: none;
  border-color: #184d3b;
  box-shadow: 0 0 0 4px rgba(24,77,59,0.1);
}
.al-error {
  color: #e53935;
  font-size: 0.82rem;
  font-weight: 600;
}
.al-btn {
  background: #184d3b;
  color: #fff;
  border: none;
  border-radius: 999px;
  font-family: inherit;
  font-weight: 700;
  font-size: 0.92rem;
  padding: 0.85rem;
  cursor: pointer;
  transition: background 0.2s, transform 0.15s;
}
.al-btn:hover { background: #1a5a45; transform: translateY(-1px); }

/* ── Admin shell ─────────────────────────────────── */
.adm-wrap { min-height: 100vh; background: #f5f7f5; }

.adm-header {
  background: #0d1f16;
  color: #fff;
  padding: 0 2rem;
  position: sticky;
  top: 0;
  z-index: 100;
  box-shadow: 0 2px 12px rgba(0,0,0,0.3);
}
.adm-header-inner {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1rem 0;
}
.adm-logo {
  font-family: 'Sora', sans-serif;
  font-weight: 800;
  font-size: 1.2rem;
  letter-spacing: -0.03em;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.adm-logo em { color: #f4c857; font-style: normal; }
.adm-badge {
  font-size: 0.65rem;
  font-weight: 800;
  background: rgba(244,200,87,0.18);
  color: #f4c857;
  border: 1px solid rgba(244,200,87,0.3);
  border-radius: 999px;
  padding: 0.15rem 0.6rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-family: 'Manrope', sans-serif;
}
.adm-header-sub { font-size: 0.75rem; color: rgba(255,255,255,0.45); margin-top: 0.15rem; }
.adm-logout {
  background: rgba(255,255,255,0.08);
  border: 1px solid rgba(255,255,255,0.15);
  color: rgba(255,255,255,0.75);
  border-radius: 999px;
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  padding: 0.5rem 1.1rem;
  cursor: pointer;
  transition: background 0.2s;
}
.adm-logout:hover { background: rgba(255,255,255,0.14); color: #fff; }

.adm-body { max-width: 1200px; margin: 0 auto; padding: 2rem; }

.adm-notice {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  background: rgba(24,77,59,0.08);
  border: 1px solid rgba(24,77,59,0.18);
  border-radius: 12px;
  padding: 1rem 1.25rem;
  font-size: 0.85rem;
  color: #2d5043;
  margin-bottom: 2rem;
  line-height: 1.6;
}
.adm-notice-icon {
  width: 1.4rem;
  height: 1.4rem;
  background: #184d3b;
  color: #fff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 800;
  flex-shrink: 0;
  margin-top: 0.05rem;
}

.adm-products { display: flex; flex-direction: column; gap: 1.5rem; }

.adm-product-card {
  background: #fff;
  border: 1px solid #dde7e1;
  border-radius: 18px;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(13,40,24,0.06);
}

.adm-product-header {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid #f0f5f1;
  background: #fafcfa;
}
.adm-product-thumb {
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: 12px;
  border: 1px solid #dde7e1;
  flex-shrink: 0;
}
.adm-product-meta { flex: 1; }
.adm-product-name { font-size: 1.05rem; font-weight: 700; margin-bottom: 0.2rem; }
.adm-product-info { font-size: 0.8rem; color: #6a7d73; }
.adm-modified-badge {
  display: inline-block;
  margin-top: 0.3rem;
  font-size: 0.72rem;
  font-weight: 700;
  color: #184d3b;
  background: rgba(24,77,59,0.09);
  border-radius: 999px;
  padding: 0.15rem 0.6rem;
}
.adm-reset-all {
  background: none;
  border: 1.5px solid #e53935;
  color: #e53935;
  border-radius: 999px;
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 700;
  padding: 0.45rem 1rem;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
  white-space: nowrap;
  flex-shrink: 0;
}
.adm-reset-all:hover { background: #e53935; color: #fff; }

.adm-slots {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.25rem;
  padding: 1.5rem;
}

.adm-slot { display: flex; flex-direction: column; gap: 0.6rem; }

.adm-preview-wrap {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  border: 1.5px solid #dde7e1;
  background: #f5f7f5;
  aspect-ratio: 4/3;
}
.adm-preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.adm-preview-labels {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.6), transparent);
  padding: 0.5rem 0.7rem 0.45rem;
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}
.adm-slot-label { font-size: 0.7rem; color: rgba(255,255,255,0.85); font-weight: 600; }
.adm-overridden-dot {
  font-size: 0.65rem;
  font-weight: 800;
  color: #f4c857;
  background: rgba(244,200,87,0.2);
  border: 1px solid rgba(244,200,87,0.35);
  border-radius: 999px;
  padding: 0.1rem 0.5rem;
}
.adm-original-dot {
  font-size: 0.65rem;
  font-weight: 700;
  color: rgba(255,255,255,0.55);
  border: 1px solid rgba(255,255,255,0.2);
  border-radius: 999px;
  padding: 0.1rem 0.5rem;
}

.adm-input-row {
  display: flex;
  gap: 0.4rem;
  align-items: center;
}
.adm-url-input {
  flex: 1;
  border: 1.5px solid #dde7e1;
  border-radius: 10px;
  padding: 0.6rem 0.85rem;
  font-size: 0.8rem;
  font-family: 'Courier New', monospace;
  color: #0d1c14;
  background: #fafcfa;
  transition: border-color 0.2s, box-shadow 0.2s;
  min-width: 0;
}
.adm-url-input:focus {
  outline: none;
  border-color: #184d3b;
  box-shadow: 0 0 0 3px rgba(24,77,59,0.1);
  background: #fff;
}
.adm-url-input::placeholder { color: #aab8b2; font-style: italic; }

.adm-reset-btn {
  width: 2rem;
  height: 2rem;
  border: 1.5px solid #dde7e1;
  background: #fff;
  border-radius: 8px;
  font-size: 0.9rem;
  color: #6a7d73;
  cursor: pointer;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: border-color 0.2s, color 0.2s;
}
.adm-reset-btn:hover { border-color: #e53935; color: #e53935; }

@media (max-width: 600px) {
  .adm-body { padding: 1rem; }
  .adm-slots { grid-template-columns: 1fr; }
}
</style>
