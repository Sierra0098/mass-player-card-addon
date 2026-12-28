import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['mass-player-card-addon.js'] },
  js.configs.recommended,
  {
    files: ['src/**/*.js'],
    languageOptions: { globals: { ...globals.browser, __VERSION__: 'readonly' } },
  },
  { files: ['*.js'], languageOptions: { globals: globals.node } },
];
