export default [
  {
    files: ['screens/**/*.js', 'state/**/*.js', 'core/**/*.js'],
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: 'script',
      globals: { window: 'readonly', document: 'readonly', localStorage: 'readonly', navigator: 'readonly', setTimeout: 'readonly', setInterval: 'readonly', clearInterval: 'readonly', fetch: 'readonly', location: 'readonly', console: 'readonly' },
    },
    rules: {
      'no-unused-vars': 'warn',
      'no-undef': 'error',
      'no-redeclare': 'error',
      eqeqeq: 'warn',
    },
  },
  { ignores: ['ext.js', 'staging/**', 'bz-*.js', 'i18n.js', 'pi.js', 'sw.js', 'femogo/**', 'tests/**', 'node_modules/**'] },
];
