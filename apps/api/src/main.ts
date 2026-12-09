import 'reflect-metadata'

import { ConsoleLogger } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import type { NestExpressApplication } from '@nestjs/platform-express'

import { APP_CONFIG, type AppConfig } from 'global/config/app-config'
import { loadLocalEnvFile } from 'global/config/load-env-file'
import { configureApp } from 'global/http/configure-app'

import { AppModule } from './app.module'

async function bootstrap() {
  loadLocalEnvFile()
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: new ConsoleLogger({ json: process.env.NODE_ENV === 'production' }),
  })
  const config = app.get<AppConfig>(APP_CONFIG)
  configureApp(app, config)
  await app.listen(config.port)
}

void bootstrap()
