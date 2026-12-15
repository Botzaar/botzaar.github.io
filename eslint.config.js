// ESLint flat config. The served bundles (ext.js and staging/ext.js) are generated
// and are ignored; everything hand-written is checked.
export default [
  {
    ignores: ['ext.js', 'staging/ext.js', 'node_modules/**'],
  },
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        window: 'readonly',
        document: 'readonly',
        localStorage: 'readonly',
        sessionStorage: 'readonly',
        console: 'readonly',
        fetch: 'readonly',
        setTimeout: 'readonly',
        setInterval: 'readonly',
        clearInterval: 'readonly',
        clearTimeout: 'readonly',
        navigator: 'readonly',
        location: 'readonly',
        alert: 'readonly',
      },
    },
    rules: {
      'no-undef': 'error',
      'no-redeclare': 'error',
      'no-unused-vars': 'warn',
      eqeqeq: 'warn',
    },
  },
];
