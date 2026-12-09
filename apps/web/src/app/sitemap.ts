import type { MetadataRoute } from 'next'

import { env } from 'shared/lib/env'

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${env.siteUrl}/` }]
}
