// @ts-check
const { defineConfig } = require('eslint/config');
const eslint = require('@eslint/js');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');

module.exports = defineConfig(
  {
    files: ['**/*.ts'],
    extends: [eslint.configs.recommended, ...tseslint.configs.recommended, ...angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }]
    }
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility]
  },
  {
    files: ['projects/angular-google-charts/**/*.ts'],
    rules: {
      // `error` and `select` don't reach the components as native events: neither bubbles from charts
      '@angular-eslint/no-output-native': 'off',
      '@angular-eslint/component-selector': 'off',
      '@angular-eslint/directive-selector': 'off',
      '@angular-eslint/component-class-suffix': 'off',
      '@typescript-eslint/triple-slash-reference': 'off',
      '@typescript-eslint/no-explicit-any': 'off'
    }
  },
  {
    files: ['projects/angular-google-charts/**/*.spec.ts'],
    rules: {
      '@typescript-eslint/no-empty-function': 'off'
    }
  },
  {
    files: ['projects/playground/**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix: 'app', style: 'camelCase' }],
      '@angular-eslint/component-selector': ['error', { type: 'element', prefix: 'app', style: 'kebab-case' }],
      // The legacy entry deliberately uses NgModules to cover that setup
      '@angular-eslint/prefer-standalone': 'off'
    }
  },
  {
    files: ['projects/playground/**/*.html'],
    rules: {
      '@angular-eslint/template/mouse-events-have-key-events': 'off'
    }
  }
);
