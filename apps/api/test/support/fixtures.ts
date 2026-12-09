import { readFileSync } from 'node:fs'
import path from 'node:path'

const FIXTURES = path.resolve(__dirname, '../fixtures')

export const fixtureText = (name: string) => readFileSync(path.join(FIXTURES, name), 'utf8')

export const fixtureJson = (name: string): unknown => JSON.parse(fixtureText(name))
