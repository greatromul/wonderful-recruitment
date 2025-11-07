module.exports = {
  arrowParens: "always",
  bracketSameLine: false,
  bracketSpacing: true,
  endOfLine: "lf",
  printWidth: 140,
  quoteProps: "preserve",
  semi: true,
  singleQuote: true,
  tabWidth: 2,
  trailingComma: "all",
  useTabs: false,
  overrides: [
    {
      files: ["*.json"],
      options: {
        tabWidth: 2,
      },
    },
    {
      files: ["*.html"],
      options: {
        parser: "angular",
      },
    },
  ],
};
