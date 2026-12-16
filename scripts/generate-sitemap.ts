import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { runWithDbScope } from '../src/db/request-scope'
import { allCollections } from '../src/lib/collections'
import {
  beachToSlug,
  getAllBeaches,
  getAllMunicipalities,
  municipalityToSlug,
} from '../src/lib/db-data/beach-queries'

const BASE_URL = 'https://www.playasmurcia.com'

async function generateSitemap() {
  const [beaches, municipalities] = await Promise.all([
    getAllBeaches(),
    getAllMunicipalities(),
  ])
  const today = new Date().toISOString().split('T')[0]

  const urls = [
    `  <url>
    <loc>${BASE_URL}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>`,
    `  <url>
    <loc>${BASE_URL}/municipios</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`,
    ...municipalities.map(
      (municipality) => `  <url>
    <loc>${BASE_URL}/municipios/${municipalityToSlug(municipality)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`,
    ),
    `  <url>
    <loc>${BASE_URL}/explorar</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`,
    `  <url>
    <loc>${BASE_URL}/colecciones</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`,
    ...allCollections.map(
      (collection) => `  <url>
    <loc>${BASE_URL}/colecciones/${collection.slug}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`,
    ),
    `  <url>
    <loc>${BASE_URL}/gr-92</loc>
    <lastmod>${today}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.5</priority>
  </url>`,
    ...['/cuando-ir', '/donde-alojarse'].map(
      (path) => `  <url>
    <loc>${BASE_URL}${path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.6</priority>
  </url>`,
    ),
    ...beaches.map(
      (beach) => `  <url>
    <loc>${BASE_URL}/playas/${beachToSlug(beach)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>`,
    ),
  ]

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`

  const outputPath = resolve(import.meta.dirname, '../public/sitemap.xml')
  writeFileSync(outputPath, xml, 'utf-8')

  console.log(`Sitemap generated with ${urls.length} URLs → public/sitemap.xml`)
}

runWithDbScope(generateSitemap)
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Failed to generate sitemap:', err)
    process.exit(1)
  })
