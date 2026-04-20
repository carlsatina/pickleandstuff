import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { readFile, writeFile } from 'node:fs/promises'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const dataFile = resolve(__dirname, 'example-products.json')

const parseRequestBody = async (req) => {
  const chunks = []

  for await (const chunk of req) {
    chunks.push(chunk)
  }

  const body = Buffer.concat(chunks).toString('utf8')
  return body ? JSON.parse(body) : {}
}

const sendJson = (res, statusCode, payload) => {
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(payload))
}

const adminJsonPlugin = () => {
  const handler = async (req, res, next) => {
    if (!req.url?.startsWith('/__admin/products-json')) {
      return next()
    }

    try {
      if (req.method === 'GET') {
        const raw = await readFile(dataFile, 'utf8')
        return sendJson(res, 200, { raw })
      }

      if (req.method === 'PUT') {
        const body = await parseRequestBody(req)
        const raw = typeof body.raw === 'string' ? body.raw : ''
        const parsed = JSON.parse(raw)

        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.products)) {
          return sendJson(res, 400, { error: 'JSON must contain a top-level "products" array.' })
        }

        const formatted = `${JSON.stringify(parsed, null, 2)}\n`
        await writeFile(dataFile, formatted, 'utf8')
        return sendJson(res, 200, { raw: formatted })
      }

      return sendJson(res, 405, { error: 'Method not allowed.' })
    } catch (error) {
      return sendJson(res, 400, {
        error: error instanceof Error ? error.message : 'Unable to process JSON file.',
      })
    }
  }

  return {
    name: 'admin-json-api',
    configureServer(server) {
      server.middlewares.use(handler)
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler)
    },
  }
}

export default defineConfig({
  plugins: [vue(), adminJsonPlugin()],
})
