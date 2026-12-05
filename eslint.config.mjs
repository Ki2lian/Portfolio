import { fixupConfigRules } from "@eslint/compat";
import js from "@eslint/js";
import stylistic from "@stylistic/eslint-plugin";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import github from "eslint-plugin-github";
import html from "eslint-plugin-html";
import perfectionist from "eslint-plugin-perfectionist";
import preferArrowFunctions from "eslint-plugin-prefer-arrow-functions";
import prettier from "eslint-plugin-prettier";
import prettierRecommended from "eslint-plugin-prettier/recommended";
import unusedImports from "eslint-plugin-unused-imports";
import { defineConfig, globalIgnores } from "eslint/config";
import tslint from "typescript-eslint";

// Paths must come from src/routes.ts: flag "/..." literals and template literals where URLs are consumed.
// esquery regexes cannot contain a raw slash, hence its unicode escape.
const routeConsumers = "(redirect|permanentRedirect|revalidatePath|push|replace|prefetch)";
const startsWithSlash = "/^\\u002F/";
const hardCodedRouteSelectors = [
    `JSXAttribute[name.name=/^(href|action|src)$/] > Literal[value=${ startsWithSlash }]`,
    "JSXAttribute[name.name=/^(href|action)$/] > JSXExpressionContainer > TemplateLiteral",
    `CallExpression[callee.name=/^${ routeConsumers }$/] > Literal[value=${ startsWithSlash }]`,
    `CallExpression[callee.property.name=/^${ routeConsumers }$/] > Literal[value=${ startsWithSlash }]`,
    `CallExpression[callee.name=/^${ routeConsumers }$/] > TemplateLiteral`,
    `CallExpression[callee.property.name=/^${ routeConsumers }$/] > TemplateLiteral`,
];

const eslintConfig = defineConfig([
    js.configs.recommended,
    ...fixupConfigRules([ ...nextVitals, ...nextTs ]),
    prettierRecommended,
    perfectionist.configs["recommended-natural"],
    preferArrowFunctions.configs.all,
    globalIgnores([ ".next/**", "out/**", "build/**", "public/**", "certificates/**", "next-env.d.ts", "src/generated/**" ]),
    {
        languageOptions: {
            parser: tslint.parser,
            parserOptions: {
                projectService: {
                    allowDefaultProject: [ "eslint.config.mjs", "postcss.config.mjs" ],
                    defaultProject: "tsconfig.json",
                },
                sourceType: "module",
                tsconfigRootDir: import.meta.dirname,
            },
        },
        plugins: {
            "@stylistic": stylistic,
            github,
            html,
            prettier,
            "unused-imports": unusedImports,
        },
        rules: {
            "@stylistic/array-bracket-spacing": [ "error", "always" ],
            "@stylistic/arrow-spacing": [ "warn", { after: true, before: true } ],
            "@stylistic/comma-dangle": [ "error", "always-multiline" ],
            "@stylistic/comma-spacing": "error",
            "@stylistic/comma-style": "error",
            "@stylistic/dot-location": [ "error", "property" ],
            "@stylistic/indent": [ "error", 4, { SwitchCase: 1 } ],
            "@stylistic/jsx-quotes": [ "error", "prefer-double" ],
            "@stylistic/key-spacing": [ "error" ],
            "@stylistic/keyword-spacing": [ "error", { after: true, before: true } ],
            "@stylistic/max-statements-per-line": [ "error", { max: 2 } ],
            "@stylistic/no-floating-decimal": "error",
            "@stylistic/no-multi-spaces": [ "error" ],
            "@stylistic/no-trailing-spaces": [ "error" ],
            "@stylistic/object-curly-spacing": [ "error", "always", { arraysInObjects: true, objectsInObjects: false } ],
            "@stylistic/quotes": [
                "error",
                "double",
                {
                    allowTemplateLiterals: "always",
                    avoidEscape: true,
                },
            ],
            "@stylistic/space-before-blocks": "error",
            "@stylistic/space-in-parens": "error",
            "@stylistic/space-infix-ops": "error",
            "@stylistic/space-unary-ops": "error",
            "@stylistic/spaced-comment": "error",
            "@stylistic/template-curly-spacing": [ "error", "always" ],
            "@stylistic/type-annotation-spacing": [ "error", { after: true, before: false, overrides: { arrow: "ignore" }} ],
            "@stylistic/wrap-regex": "error",
            "@typescript-eslint/consistent-type-definitions": "error",
            "@typescript-eslint/no-require-imports": [
                "error",
                {
                    allow: [ "tailwindcss-animate" ],
                },
            ],
            "@typescript-eslint/no-restricted-types": [
                "error",
                {
                    types: {
                        Boolean: {
                            message: "Use `boolean` instead.",
                        },
                        Function: {
                            message: "Avoid using Function; consider typing more explicitly.",
                        },
                        Number: {
                            message: "Use `number` instead.",
                        },
                        Object: {
                            message: "Use `object` instead.",
                        },
                        String: {
                            message: "Use `string` instead.",
                        },
                        Symbol: {
                            message: "Use `symbol` instead.",
                        },
                        "{}": {
                            message: "{} is ambiguous; consider using a more specific type.",
                        },
                    },
                },
            ],
            "@typescript-eslint/no-unused-vars": "off",
            curly: [ "error", "multi-line", "consistent" ],
            "github/array-foreach": 2,
            "github/no-implicit-buggy-globals": 2,
            "max-nested-callbacks": [ "error", { max: 4 } ],
            "no-console": 1,
            "no-empty-function": "error",
            "no-inline-comments": "error",
            "no-lonely-if": "error",
            "no-multiple-empty-lines": [ "error", { max: 2, maxBOF: 0, maxEOF: 1 } ],
            "no-restricted-syntax": [
                "error",
                ...hardCodedRouteSelectors.map(selector => ({ message: "Use src/routes.ts instead of a hard-coded route.", selector })),
            ],
            "no-shadow": [ "error", { allow: [ "err", "resolve", "reject" ] } ],
            "no-unused-vars": "off",
            "no-var": "error",
            "prefer-const": "error",
            "prettier/prettier": "off",
            "react/jsx-curly-spacing": [
                "error",
                {
                    spacing: {
                        objectLiterals: "never",
                    },
                    when: "always",
                },
            ],
            "react/jsx-key": "off",
            "react/no-unknown-property": "off",
            "react/prop-types": [ "off" ],
            semi: [ "error", "always" ],
            "space-before-function-paren": [
                "error",
                {
                    anonymous: "never",
                    asyncArrow: "always",
                    named: "never",
                },
            ],
            "tailwindcss/no-custom-classname": "off",
            "unused-imports/no-unused-imports": "error",
            "unused-imports/no-unused-vars": [
                "warn",
                {
                    args: "after-used",
                    argsIgnorePattern: "^_",
                    vars: "all",
                    varsIgnorePattern: "^_",
                },
            ],
            yoda: "error",
        },
    },
    {
        // Visitor-facing text lives in the message catalogues (src/messages), never in the markup. The admin is for one
        // person and stays in French in the markup. noStrings stays off: only raw JSX text is flagged, not attribute or code strings.
        files: [ "app/**/*.tsx", "src/components/**/*.tsx" ],
        ignores: [ "app/admin/**", "src/components/ui/**" ],
        rules: {
            "react/jsx-no-literals": [ "error", { noStrings: false } ],
        },
    },
]);

export default eslintConfig;
