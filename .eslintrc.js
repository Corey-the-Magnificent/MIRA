module.exports = {
    env: {
        browser: true,
        es6: true,
        node: true,
        jasmine: true
    },
    extends: [
        'eslint:recommended'
    ],
    globals: {
        angular: 'readonly',
        videojs: 'readonly',
        moment: 'readonly'
    },
    parserOptions: {
        ecmaVersion: 2018,
        sourceType: 'module'
    },
    rules: {
        'indent': ['error', 4],
        'linebreak-style': ['error', 'unix'],
        'quotes': ['error', 'single'],
        'semi': ['error', 'always'],
        'no-unused-vars': ['warn'],
        'no-console': ['warn'],
        'no-debugger': ['warn']
    }
};