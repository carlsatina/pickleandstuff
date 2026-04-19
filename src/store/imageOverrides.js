import { reactive, watch } from 'vue'

const STORAGE_KEY = 'pp_img_overrides'

const load = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') } catch { return {} }
}

export const imageOverrides = reactive(load())

watch(imageOverrides, (v) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...v }))
}, { deep: true })

export const getProductImages = (product) => {
  const ov = imageOverrides[product.id]
  if (!ov) return product.images
  return product.images.map((img, i) => (ov[i] && ov[i].trim() ? ov[i].trim() : img))
}

export const setImageOverride = (productId, index, url) => {
  if (!imageOverrides[productId]) imageOverrides[productId] = {}
  if (url && url.trim()) {
    imageOverrides[productId][index] = url.trim()
  } else {
    delete imageOverrides[productId][index]
    if (Object.keys(imageOverrides[productId]).length === 0) {
      delete imageOverrides[productId]
    }
  }
}

export const resetProductOverrides = (productId) => {
  delete imageOverrides[productId]
}

export const hasOverrides = (productId) =>
  !!imageOverrides[productId] && Object.keys(imageOverrides[productId]).length > 0
