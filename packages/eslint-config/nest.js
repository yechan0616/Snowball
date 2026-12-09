import base from './base.js'

export { layerRules, restrictImports } from './base.js'

const config = [
  ...base,
  {
    rules: {
      // Nest DI needs value imports for emitDecoratorMetadata
      '@typescript-eslint/consistent-type-imports': 'off',
    },
  },
  { ignores: ['drizzle/'] },
]

export default config
