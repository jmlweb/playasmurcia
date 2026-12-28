import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { runWithDbScope } from '../src/db/request-scope'
import { LOCALES } from '../src/i18n/locale'
import { alternateLinks, canonicalUrl } from '../src/lib/canonical'
import { allCollections } from '../src/lib/collections'
import {
  beachToSlug,
  getAllBeaches,
  getAllMunicipalities,
  municipalityToSlug,
} from '../src/lib/db-data/beach-queries'

type SitemapPage = {
  /** Internal route path; each language version gets its own `<url>` */
  path: string
  changefreq: 'weekly' | 'monthly' | 'yearly'
  priority: string
}

// Every language version lists all versions, itself included, as Google
// requires for hreflang annotations in sitemaps
const urlEntries = (page: SitemapPage, today: string): string[] => {
  const alternates = alternateLinks(page.path)
    .map(
      ({ hrefLang, href }) =>
        `    <xhtml:link rel="alternate" hreflang="${hrefLang}" href="${href}"/>`,
    )
    .join('\n')
  return LOCALES.map(
    (locale) => `  <url>
    <loc>${canonicalUrl(page.path, locale)}</loc>
${alternates}
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`,
  )
}

async function generateSitemap() {
  const [beaches, municipalities] = await Promise.all([
    getAllBeaches(),
    getAllMunicipalities(),
  ])
  const today = new Date().toISOString().split('T')[0]

  const pages: SitemapPage[] = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/municipios', changefreq: 'monthly', priority: '0.8' },
    ...municipalities.map((municipality) => ({
      path: `/municipios/${municipalityToSlug(municipality)}`,
      changefreq: 'monthly' as const,
      priority: '0.7',
    })),
    { path: '/explorar', changefreq: 'weekly', priority: '0.8' },
    { path: '/colecciones', changefreq: 'monthly', priority: '0.8' },
    ...allCollections.map((collection) => ({
      path: `/colecciones/${collection.slug}`,
      changefreq: 'monthly' as const,
      priority: '0.7',
    })),
    { path: '/gr-92', changefreq: 'yearly', priority: '0.5' },
    ...['/cuando-ir', '/donde-alojarse'].map((path) => ({
      path,
      changefreq: 'yearly' as const,
      priority: '0.6',
    })),
    ...beaches.map((beach) => ({
      path: `/playas/${beachToSlug(beach)}`,
      changefreq: 'monthly' as const,
      priority: '0.8',
    })),
  ]
  const urls = pages.flatMap((page) => urlEntries(page, today!))

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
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
