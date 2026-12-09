import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier'

import { declarationOverrides, importSettings, sharedRules } from './base.js'

export { layerRules, restrictImports } from './base.js'

const config = [
  ...nextVitals,
  ...nextTs,
  { settings: importSettings, rules: sharedRules },
  declarationOverrides,
  prettier,
  { ignores: ['.next/', '.turbo/', 'node_modules/', 'next-env.d.ts'] },
]

export default config
