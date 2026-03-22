import prettierPlugin from 'eslint-plugin-prettier';
import configPrettier from 'eslint-config-prettier';
import globals from 'globals';
import js from '@eslint/js';
import * as tslint from 'typescript-eslint';

export default [
    {
        ignores: [
            'node_modules/**',
            'logs/**',
            '.env.production',
            'package-lock.json',
            'dist/**',
        ],
    },
    js.configs.recommended,
    ...tslint.configs.recommended,
    {
        files: ['**/*.ts'],
        languageOptions: {
            parser: tslint.parser,
            parserOptions: {
                project: './tsconfig.json',
                sourceType: 'module',
                ecmaVersion: 'latest',
            },
            globals: {
                ...globals.node,
            },
        },
        plugins: {
            prettier: prettierPlugin,
        },
        rules: {
            'prettier/prettier': 'error',
            indent: ['error', 4],
            'linebreak-style': ['error', 'unix'],
            quotes: ['error', 'single'],
            semi: ['error', 'always'],
            '@typescript-eslint/no-unused-vars': [
                'warn',
                {
                    argsIgnorePattern: '^_',
                    varsIgnorePattern: '^_',
                },
            ],

            '@typescript-eslint/no-explicit-any': 'off',
            'no-console': 'off',
        },
    },
    configPrettier,
];
