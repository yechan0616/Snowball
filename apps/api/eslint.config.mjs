import nest, { layerRules, restrictImports } from '@snowball/eslint-config/nest'

const config = [
  ...nest,
  {
    files: ['src/**'],
    rules: {
      ...layerRules([{ target: './src/global', from: './src/domain' }]),
      ...restrictImports(['big.js']),
    },
  },
]

export default config
