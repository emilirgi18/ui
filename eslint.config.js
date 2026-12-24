import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import reactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'

// The layer rule (ADR-009, enforced since ADR-012, Tooltip edge ADR-013): a component folder imports foundations and
// lib only, plus the allowed edges into overlays. site may import every app folder; nothing
// imports site. Stories and tests compose freely. ADR-018: the React Hook Form adapter imports
// foundations and forms; nothing imports it, and only it imports react-hook-form. ADR-022: account,
// like site, composes every app folder; nothing imports account, site included. ADR-023: charts imports
// foundations only (its own entry); nothing imports charts.
const FOLDERS = [
  'foundations',
  'forms',
  'overlays',
  'navigation',
  'feedback',
  'data',
  'dates',
  'site',
  'account',
  'charts',
  'react-hook-form',
]
const EDGES = {
  // ADR-018: the data views' search, checkbox look, press menus and loading and empty states
  data: [
    '../forms/SearchField.js',
    '../forms/Checkbox.js',
    '../overlays/HandleMenu.js',
    '../feedback/Spinner.js',
    '../feedback/Skeleton.js',
    '../feedback/EmptyState.js',
  ],
  // ADR-019: the date fields share the fields' label, help and error parts and the picker's popover
  dates: ['../forms/Field.js', '../overlays/Popover.js'],
  // ADR-018: TagInput's tags are TagGroup's
  forms: ['../overlays/Popover.js', '../overlays/styles.js', '../data/TagGroup.js'],
  // ADR-018: the inspector's sheet and its handle's menu
  navigation: [
    '../overlays/Popover.js',
    '../overlays/styles.js',
    '../overlays/Dialog.js',
    '../overlays/Tooltip.js',
    '../overlays/Sheet.js',
    '../overlays/HandleMenu.js',
  ],
}
const layerRule = (folder, below) => ({
  files: [`src/${folder}/**/*.{ts,tsx}`],
  ignores: ['**/*.test.{ts,tsx}', '**/*.stories.tsx'],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        paths:
          folder === 'react-hook-form'
            ? []
            : [
                {
                  name: 'react-hook-form',
                  message: 'Only src/react-hook-form imports react-hook-form (ADR-018).',
                },
              ],
        patterns: [
          {
            group: [
              ...FOLDERS.filter((f) => f !== folder && !below.includes(f)).map((f) => `../${f}/*`),
              ...(EDGES[folder] ?? []).map((edge) => `!${edge}`),
            ],
            message:
              'Layer rule (ADR-009, ADR-012, ADR-013): import foundations and lib only, plus the allowed edges into overlays.',
          },
        ],
      },
    ],
  },
})
const APP = ['forms', 'overlays', 'navigation', 'feedback', 'data', 'dates']

export default tseslint.config(
  { ignores: ['dist', 'storybook-static', 'coverage', 'node_modules', '!.storybook'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    languageOptions: { globals: { ...globals.browser } },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  layerRule('lib', []),
  layerRule('foundations', []),
  ...APP.map((folder) => layerRule(folder, ['foundations'])),
  layerRule('react-hook-form', ['foundations', 'forms']),
  layerRule('account', ['foundations', ...APP]),
  layerRule('site', ['foundations', ...APP]),
  layerRule('charts', ['foundations']),
  {
    files: ['**/*.test.{ts,tsx}', '**/*.stories.tsx'],
    rules: { '@typescript-eslint/no-non-null-assertion': 'off' },
  },
  {
    files: ['scripts/**', 'bin/**', 'test/**', '*.config.{js,ts}'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
)
