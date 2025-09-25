import { defineConfig } from 'eslint/config';
import globals from 'globals';
import js from '@eslint/js';

const basicRules = {
  'no-undef': 'error',
  'no-unused-vars': 'warn',
  'no-console': 'warn',
  'no-debugger': 'error',
  'eqeqeq': 'error',
  'curly': 'error',
  'no-eval': 'error',
  'no-implied-eval': 'error',
  'no-shadow': 'error',
  'no-redeclare': 'error',
  'semi': ['error', 'always'],
  'quotes': ['warn', 'single'],
  'indent': ['error', 4],
  'comma-dangle': ['error', 'always-multiline'],
  'no-var': 'error',
  'prefer-const': 'error',
  'arrow-spacing': ['error', { 'before': true, 'after': true }],
};

export default defineConfig([
  { files: ['**/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['**/*.js'], plugins: { js }, extends: ['js/recommended'], rules: basicRules },
]);
