import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const pages = [
  ['/', '1.0', 'weekly'],
  ['/tariffs', '0.9', 'weekly'],
  ['/directions', '0.9', 'weekly'],
  ['/order', '0.8', 'monthly'],
  ['/services', '0.7', 'monthly'],
  ['/about', '0.6', 'monthly'],
  ['/contacts', '0.7', 'monthly'],
]

function seoFiles(siteUrl) {
  const origin = (siteUrl || 'https://example.by').replace(/\/$/, '')
  return {
    name: 'seo-files',
    transformIndexHtml(html) {
      return html.replaceAll('https://example.by', origin)
    },
    closeBundle() {
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(([path, priority, freq]) => `  <url><loc>${origin}${path === '/' ? '/' : path}</loc><changefreq>${freq}</changefreq><priority>${priority}</priority></url>`).join('\n')}
</urlset>
`
      const robots = `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`
      writeFileSync(resolve('dist/sitemap.xml'), sitemap)
      writeFileSync(resolve('dist/robots.txt'), robots)
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    base: '/',
    plugins: [vue(), vuetify({ autoImport: true }), seoFiles(env.VITE_SITE_URL)],
    server: {
      host: true,
      proxy: {
        '/api': 'http://127.0.0.1:3000',
      },
    },
  }
})
