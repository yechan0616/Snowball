import { RequestMethod } from '@nestjs/common'
import { METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants'
import { ModulesContainer } from '@nestjs/core'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { IS_PUBLIC } from 'global/security/public.decorator'

import { ProbeController } from './support/probe.controller'
import { createTestApp, type TestApp } from './test-app'

const PUBLIC_ROUTES = [
  'GET auth/csrf',
  'GET fx/usd-krw',
  'GET health',
  'GET instruments',
  'GET instruments/:market/:symbol',
  'GET quotes/:market/:symbol',
  'POST auth/dev',
  'POST auth/google',
  'POST auth/google/nonce',
  'POST fx/usd-krw/refresh',
]

let t: TestApp

beforeAll(async () => {
  t = await createTestApp()
})

afterAll(async () => {
  await t.app.close()
})

const join = (...parts: string[]) =>
  parts.filter(Boolean).join('/').replace(/\/+/g, '/').replace(/^\//, '')

function publicRoutes() {
  const routes: string[] = []
  for (const module of t.app.get(ModulesContainer).values()) {
    for (const { metatype } of module.controllers.values()) {
      if (!metatype || metatype === ProbeController) continue
      const basePath = String(Reflect.getMetadata(PATH_METADATA, metatype) ?? '')
      const isClassPublic = Reflect.getMetadata(IS_PUBLIC, metatype) === true
      const prototype: object = metatype.prototype
      for (const name of Object.getOwnPropertyNames(prototype)) {
        const handler: unknown = Object.getOwnPropertyDescriptor(prototype, name)?.value
        if (typeof handler !== 'function' || name === 'constructor') continue
        const method = Reflect.getMetadata(METHOD_METADATA, handler) as RequestMethod | undefined
        if (method === undefined) continue
        const isPublic = isClassPublic || Reflect.getMetadata(IS_PUBLIC, handler) === true
        if (!isPublic) continue
        const path = String(Reflect.getMetadata(PATH_METADATA, handler) ?? '')
        routes.push(`${RequestMethod[method]} ${join(basePath, path === '/' ? '' : path)}`)
      }
    }
  }
  return routes.sort()
}

describe('공개 경로', () => {
  it('@Public() 경로는 허용 목록과 정확히 같다 (추가하려면 소유자 확인 후 이 목록도 고친다)', () => {
    expect(publicRoutes()).toEqual(PUBLIC_ROUTES)
  })
})
