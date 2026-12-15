const browser = {
  window: 'readonly',
  document: 'readonly',
  localStorage: 'readonly',
  sessionStorage: 'readonly',
  navigator: 'readonly',
  setTimeout: 'readonly',
  clearTimeout: 'readonly',
  setInterval: 'readonly',
  clearInterval: 'readonly',
  requestAnimationFrame: 'readonly',
  fetch: 'readonly',
  location: 'readonly',
  console: 'readonly',
  Event: 'readonly',
  CustomEvent: 'readonly',
  MutationObserver: 'readonly',
  getComputedStyle: 'readonly',
  Storage: 'readonly',
  URL: 'readonly',
  Image: 'readonly',
  FileReader: 'readonly',
  Blob: 'readonly',
};

export default [
  {
    files: ['screens/**/*.js', 'state/**/*.js', 'core/**/*.js'],
    languageOptions: { ecmaVersion: 2020, sourceType: 'script', globals: browser },
    rules: {
      'no-unused-vars': 'warn',
      'no-undef': 'error',
      'no-redeclare': 'error',
      eqeqeq: 'warn',
    },
  },
  { ignores: ['ext.js', 'staging/**', 'bz-*.js', 'i18n.js', 'pi.js', 'sw.js', 'femogo/**', 'tests/**', 'node_modules/**'] },
];
