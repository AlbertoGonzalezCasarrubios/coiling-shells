// ESLint configuration (npm run lint). The app runs in the browser without a
// build step; the tests and this file run in Node.
import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules/', 'other/', 'tests/visual/screenshots/'] },
  js.configs.recommended,
  {
    files: ['js/**/*.js'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['js/workers/**/*.js'],
    languageOptions: { globals: globals.worker },
  },
  {
    files: ['tests/**/*.mjs', 'config/*.js', 'config/*.mjs', 'docs/*.mjs', 'docs/manual/*.mjs', 'tools/**/*.mjs', 'paper/**/*.mjs'],
    languageOptions: { globals: globals.node },
  },
  {
    // Drawn in a browser page by tools/validation/method-figures.mjs
    files: ['tools/validation/lib/figure-page.js'],
    languageOptions: { globals: globals.browser },
  },
  {
    // Playwright tests: Node, with functions that run in the page
    files: ['tests/visual/*.spec.mjs'],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    rules: {
      // Unused arguments are kept when they document a callback's signature
      'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
    },
  },
];
