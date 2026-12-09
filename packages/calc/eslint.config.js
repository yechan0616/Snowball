import base, { restrictImports } from '@snowball/eslint-config/base'

const config = [...base, { files: ['src/**'], rules: restrictImports(['@snowball/*']) }]

export default config
