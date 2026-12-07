import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['.next/**', 'node_modules/**', '.agents/**', '.codex/**', '.claude/**', 'coverage/**'] },
  {
    files: ['**/*.{js,jsx,mjs,cjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      'no-constant-condition': js.configs.recommended.rules['no-constant-condition'],
      'no-dupe-args': 'error',
      'no-dupe-else-if': 'error',
      'no-duplicate-case': 'error',
      'no-unreachable': 'error',
      'no-unsafe-finally': 'error',
    },
  },
];
