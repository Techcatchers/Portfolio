import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier/flat';
import jsxA11y from 'eslint-plugin-jsx-a11y';

export default defineConfig([
  ...nextVitals,
  ...nextTs,

  // Accessibility: the strict preset, on top of the rules Next already enables.
  {
    files: ['**/*.{jsx,tsx}'],
    rules: { ...jsxA11y.flatConfigs.strict.rules },
  },

  // Type-aware rules for TypeScript.
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/no-unnecessary-condition': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
    },
  },

  // General hygiene.
  {
    rules: {
      eqeqeq: ['error', 'always'],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
    },
  },

  // Node scripts print their results.
  {
    files: ['scripts/**', 'e2e/**'],
    rules: { 'no-console': 'off' },
  },

  // Formatting belongs to Prettier; keep this last.
  prettier,

  globalIgnores([
    '.next/**',
    'out/**',
    'legacy/**',
    'myenv/**',
    'coverage/**',
    'reports/**',
    'playwright-report/**',
    'test-results/**',
    'next-env.d.ts',
  ]),
]);
