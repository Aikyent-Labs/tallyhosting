import path from 'node:path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import type { Connect } from 'vite'
import { createBitrixLeadHandler } from './server/bitrix-lead.mjs'
import { writeSeoFiles } from './server/seo-files.mjs'
import { downloadImage, fetchInstagramPosts } from './server/instagram-feed.mjs'

function bitrixLeadApi(env: Record<string, string>): Plugin {
  const handler = createBitrixLeadHandler(env)

  const attach = (middlewares: Connect.Server) => {
    middlewares.use('/api/bitrix/lead', (req, res) => {
      void handler(req, res)
    })
  }

  return {
    name: 'bitrix-lead-api',
    configureServer(server) {
      attach(server.middlewares)
    },
    configurePreviewServer(server) {
      attach(server.middlewares)
    },
  }
}

function seoFiles(env: Record<string, string>, mode: string): Plugin {
  let outDir = 'dist'

  return {
    name: 'seo-files',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    async closeBundle() {
      await writeSeoFiles({
        outDir,
        siteUrl: env.VITE_WEBSITE_URL,
        apiBase: env.VITE_CEVIOUS_API_BASE,
        mode,
      })
    },
  }
}

/**
 * Exposes `virtual:instagram-feed` — the latest Instagram posts, fetched server-side
 * with INSTAGRAM_ACCESS_TOKEN / INSTAGRAM_USER_ID (never VITE_-prefixed, so the token
 * stays out of the client bundle). On build, images are downloaded into dist/instagram/
 * because Instagram CDN URLs expire. If the fetch fails, the module exports [] and the
 * section shows only the heading + follow button.
 */
function instagramFeed(env: Record<string, string>): Plugin {
  const VIRTUAL_ID = 'virtual:instagram-feed'
  const RESOLVED_ID = '\0' + VIRTUAL_ID
  let isBuild = false

  return {
    name: 'instagram-feed',
    configResolved(config) {
      isBuild = config.command === 'build'
    },
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined
    },
    async load(id) {
      if (id !== RESOLVED_ID) return undefined

      const accessToken = env.INSTAGRAM_ACCESS_TOKEN
      const userId = env.INSTAGRAM_USER_ID
      if (!accessToken || (!userId && !accessToken.startsWith('IG'))) {
        console.warn('[instagram-feed] INSTAGRAM_ACCESS_TOKEN / INSTAGRAM_USER_ID missing; Instagram section shows only the follow button')
        return 'export default []'
      }

      let posts: Awaited<ReturnType<typeof fetchInstagramPosts>> = []
      try {
        posts = await fetchInstagramPosts({ accessToken, userId, limit: 12 })
      } catch (err) {
        console.warn(`[instagram-feed] fetch failed (${(err as Error).message}); Instagram section shows only the follow button`)
        return 'export default []'
      }

      if (isBuild) {
        const selfHosted = []
        for (const post of posts) {
          try {
            const fileName = `instagram/${post.id}.jpg`
            this.emitFile({ type: 'asset', fileName, source: await downloadImage(post.imageUrl) })
            selfHosted.push({ ...post, imageUrl: `/${fileName}` })
          } catch (err) {
            console.warn(`[instagram-feed] image ${post.id} skipped (${(err as Error).message})`)
          }
        }
        posts = selfHosted
      }

      console.log(`[instagram-feed] ${posts.length} post(s) loaded`)
      return `export default ${JSON.stringify(posts)}`
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss(), bitrixLeadApi(env), instagramFeed(env), seoFiles(env, mode)],
  }
})
