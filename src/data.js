import productData from '../example-products.json'

export const products = productData.products

const categoryCards = [
  {
    title: 'Paddles',
    text: 'Power, spin, and control',
    image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac0f2?auto=format&fit=crop&w=600&q=80',
    productCategories: ['Paddles'],
  },
  {
    title: 'Eye Protectors',
    text: 'ANSI-rated impact safety',
    image: 'https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&w=600&q=80',
    productCategories: ['Eye Protectors'],
  },
  {
    title: 'Balls',
    text: 'Indoor and outdoor certified',
    image: 'https://images.unsplash.com/photo-1584467735871-8f49be9d1783?auto=format&fit=crop&w=600&q=80',
    productCategories: ['Balls'],
  },
  {
    title: 'Accessories',
    text: 'Grips, bags, and more',
    image: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=600&q=80',
    productCategories: ['Accessories', 'Bags'],
  },
]

export const categories = categoryCards.map((card) => ({
  title: card.title,
  text: card.text,
  image: card.image,
  count: products.filter((product) => card.productCategories.includes(product.category)).length,
}))

export const featuredProducts = products.slice(0, 4)
