const js = require("@eslint/js");
const globals = require("globals");

module.exports = [
    js.configs.recommended,
    {
        files: ["js/**/*.js"],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: "script",
            globals: globals.browser,
        },
        rules: {
            // toggleMenu() is called from onclick attributes in the HTML components.
            "no-unused-vars": ["error", { varsIgnorePattern: "^toggleMenu$" }],
        },
    },
    {
        files: ["build.js", "eslint.config.js", "tailwind.config.js", "tests/**/*.js"],
        languageOptions: {
            ecmaVersion: 2022,
            sourceType: "commonjs",
            globals: globals.node,
        },
    },
];
