import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**', 'coverage/**', 'backend/**', '**/.venv/**', '*.tsbuildinfo'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  {
    files: ['src/server/httpGuard.ts'],
    rules: {
      'no-console': ['warn', { allow: ['info', 'warn', 'error'] }],
    },
  },
  // Enforce feature isolation: no cross-feature imports (compose via @/components, @/lib, @/engine, @/pages)
  ...(['landing', 'demo', 'assessment', 'chat']).map((feature) => {
    const others = (['landing', 'demo', 'assessment', 'chat']).filter(
      (f) => f !== feature
    );
    return {
      files: [`src/features/${feature}/**/*.{ts,tsx}`],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: others.flatMap((other) => [
              {
                group: [`@/features/${other}`, `@/features/${other}/*`, `../${other}/*`],
                message: `Cross-feature import from "${other}" is forbidden inside "${feature}". Move shared code into src/components/ui, src/lib, or src/engine.`,
              },
            ]),
          },
        ],
      },
    };
  })
);
