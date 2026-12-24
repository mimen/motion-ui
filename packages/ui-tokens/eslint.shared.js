import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier';

const hex = '#[0-9a-fA-F]{3,8}(?![0-9a-zA-Z_-])';

/** Lint for every ui workspace. Colors come from @motion-ui/tokens, so a hex literal anywhere else fails. */
export const uiLint = tseslint.config(
  { ignores: ['**/node_modules/**', '**/dist/**', '**/.expo/**', 'expo-env.d.ts'] },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ['**/*.{ts,tsx,js,mjs,cjs}'],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: { ...globals.browser, ...globals.node },
    },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      // By name: the plugin's preset now also turns on the React Compiler's rules.
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-expect-error': 'allow-with-description', minimumDescriptionLength: 10 },
      ],
      '@typescript-eslint/no-require-imports': 'off',
      'no-console': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: `Literal[value=/${hex}/]`,
          message: 'Hex colors live in @motion-ui/tokens. Read the theme instead.',
        },
        {
          selector: `TemplateElement[value.raw=/${hex}/]`,
          message: 'Hex colors live in @motion-ui/tokens. Read the theme instead.',
        },
      ],
    },
  },
  eslintConfigPrettier,
);
