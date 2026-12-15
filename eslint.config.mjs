// ESLint flat config. The generated bundles and the legacy site scripts are ignored
// for now: they predate the lint setup and will be moved into per-screen modules,
// at which point they join the check. New files are linted from the start.
export default [
  {
    ignores: [
      'ext.js',
      'staging/ext.js',
      'bz-*.js',
      'i18n.js',
      'pi.js',
      'sw.js',
      'femogo/**',
      'node_modules/**',
    ],
  },
  {
    files: ['**/*.js', '**/*.mjs'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
    },
    rules: {
      'no-undef': 'error',
      'no-redeclare': 'error',
      'no-dupe-keys': 'error',
      'no-unreachable': 'error',
      'no-unused-vars': 'warn',
      eqeqeq: 'warn',
    },
  },
];
