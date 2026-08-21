import antfu from '@antfu/eslint-config';

export default antfu({
  ignores: ['docs/**', 'coverage/**', 'dist/**'],
  markdown: false,
  typescript: true,
  stylistic: {
    indent: 2,
    quotes: 'single',
    semi: true,
  },
});
