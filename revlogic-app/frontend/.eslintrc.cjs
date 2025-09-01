module.exports = {
  root: true,
  env: {
    browser: true,
    node: true,
    es2021: true,
  },
  extends: [
    "eslint:recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended",
    "plugin:import/errors",
    "plugin:import/warnings",
    "plugin:import/typescript",
    "eslint-config-prettier",
  ],
  plugins: ["unused-imports"],
  rules: {
    "react/react-in-jsx-scope": "off",
    "no-unused-vars": "warn",
    "unused-imports/no-unused-imports": "error",
    "import/no-extraneous-dependencies": ["error", { devDependencies: true }],
    "import/no-unresolved": "error",
    // Custom rule to block backend import in frontend
    "no-restricted-imports": [
      "error",
      {
        paths: [
          {
            name: "../../backend",
            message: "Do not import backend code into frontend.",
          },
        ],
        patterns: ["@backend/*"],
      },
    ],
  },
  settings: {
    react: {
      version: "detect",
    },
  },
};
