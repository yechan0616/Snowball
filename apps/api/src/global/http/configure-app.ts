import { VersioningType } from '@nestjs/common'
import type { NestExpressApplication } from '@nestjs/platform-express'
import cookieParser from 'cookie-parser'

import type { AppConfig } from 'global/config/app-config'

export function configureApp(app: NestExpressApplication, config: AppConfig) {
  app.setGlobalPrefix('api')
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' })
  app.use(cookieParser())
  app.set('trust proxy', config.trustProxy)
  app.disable('x-powered-by')
  app.enableShutdownHooks()
}
