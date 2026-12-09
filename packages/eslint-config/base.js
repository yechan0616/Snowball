import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import importPlugin from 'eslint-plugin-import'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export const importOrder = {
  'import/order': [
    'error',
    {
      groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index']],
      pathGroups: [
        { pattern: '@snowball/**', group: 'external', position: 'after' },
        { pattern: '{app,features,shared,domain,global}{,/**}', group: 'internal' },
        { pattern: './*.styled', group: 'index', position: 'after' },
      ],
      pathGroupsExcludedImportTypes: ['builtin'],
      distinctGroup: true,
      'newlines-between': 'always',
    },
  ],
}

export const importSettings = {
  // `domain` is also a Node core module name; match app folders before builtins
  'import/internal-regex': '^(app|features|shared|domain|global)/',
}

export const sharedRules = {
  eqeqeq: ['error', 'always', { null: 'ignore' }],
  'no-console': ['warn', { allow: ['warn', 'error'] }],
  '@typescript-eslint/no-explicit-any': 'error',
  '@typescript-eslint/no-non-null-assertion': 'error',
  '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
  '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
  '@typescript-eslint/no-unused-vars': [
    'error',
    { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
  ],
  ...importOrder,
}

export const declarationOverrides = {
  files: ['**/*.d.ts'],
  rules: {
    '@typescript-eslint/consistent-type-definitions': 'off',
    '@typescript-eslint/no-empty-object-type': 'off',
  },
}

export const layerRules = (zones) => ({
  'import/no-restricted-paths': ['error', { zones }],
})

export const restrictImports = (patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
})

const config = tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    plugins: { import: importPlugin },
    languageOptions: { globals: { ...globals.node } },
    settings: importSettings,
    rules: sharedRules,
  },
  declarationOverrides,
  prettier,
  { ignores: ['dist/', '.turbo/', 'node_modules/', 'coverage/'] },
)

export default config
