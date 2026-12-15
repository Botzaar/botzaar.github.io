// ESLint flat config. The served bundles (ext.js and staging/ext.js) are generated and
// are ignored. This check catches syntax errors and obvious mistakes in every
// hand-written script; the site scripts predate the lint setup, so the stricter
// style rules are warnings for now.
export default [
  {
    ignores: ['ext.js', 'staging/ext.js', 'node_modules/**'],
  },
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
    },
    rules: {
      'no-redeclare': 'warn',
      'no-unused-vars': 'warn',
      'no-undef': 'warn',
      eqeqeq: 'warn',
      'no-dupe-keys': 'error',
      'no-unreachable': 'error',
    },
  },
];
