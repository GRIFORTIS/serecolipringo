// ESLint for the page's inline scripts and for the tests.
// The page has no build step, so a small processor hands ESLint its four scripts as one program with every
// other character blanked: each message points at the right line and column of serecolipringo.html, and a
// name one script defines is known to the next, as in the browser, where classic scripts share one scope.
import js from '@eslint/js';
import globals from 'globals';
import { inlineScripts } from './tests/helpers/scripts.mjs';

const blank = s => s.replace(/[^\n]/g, ' ');

const pageScripts = {
  meta: { name: 'serecolipringo-page-scripts', version: '1.0.0' },
  preprocess(text) {
    let program = '', pos = 0;
    for (const b of inlineScripts(text)) {
      program += blank(text.slice(pos, b.start)) + b.body;
      pos = b.end;
    }
    return [{ text: program + blank(text.slice(pos)), filename: 'scripts.js' }];
  },
  postprocess: messages => messages.flat(),
  supportsAutofix: false,
};

export default [
  { ignores: ['node_modules/', 'test-results/', 'playwright-report/'] },
  {
    files: ['serecolipringo.html'],
    processor: pageScripts,
  },
  {
    files: ['serecolipringo.html/*.js'],
    ...js.configs.recommended,
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'script',
      // the first three scripts publish these on window (root.SPEC = api, and so on) for the board's script
      globals: { ...globals.browser, SPEC: 'readonly', ENGINE: 'readonly', VECTORS: 'readonly' },
    },
  },
  {
    files: ['**/*.js', '**/*.mjs'],
    ignores: ['serecolipringo.html/*.js'],
    ...js.configs.recommended,
    languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: { ...globals.node } },
    rules: {
      ...js.configs.recommended.rules,
      // const { dropped, ...kept } = x is how the tests leave a field out
      'no-unused-vars': ['error', { ignoreRestSiblings: true }],
    },
  },
  {
    // functions in the browser tests that Playwright runs inside the page
    files: ['tests/browser/**/*.mjs'],
    languageOptions: { globals: { ...globals.browser } },
  },
];
