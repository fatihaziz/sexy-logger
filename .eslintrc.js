module.exports = {
	env: {
		browser: true,
		node: true,
		es6: true,
	},
	// parser: '@typescript-eslint/parser',
	plugins: ['@typescript-eslint'],
	extends: [
		'eslint:recommended',
		'plugin:@typescript-eslint/eslint-recommended',
		'plugin:@typescript-eslint/recommended',
	],
	parserOptions: {
		sourceType: 'module',
		ecmaVersion: 2020,
	},
	rules: {

		// ESSENTIAL
		
		'linebreak-style': [2, 'unix'],
		semi: [2, 'never'],
		quotes: [2, 'single'],
		'operator-linebreak': [2, 'after'],
		'comma-dangle': [2, 'always-multiline'], // disallow or enforce trailing commas
		'indent': 'off',	// disable eslint indent,
		'@typescript-eslint/indent': [2, 'tab'], // use typescript indent instead, this option sets a specific tab width for your code (off by default)

		// LEGACY
		'max-depth': [2, 3], // specify the maximum depth that blocks can be nested (off by default)
		'max-len': [1, 200, 2], // specify the maximum length of a line in your program (off by default)
		'max-params': [2, 5], // limits the number of parameters that can be used in the function declaration. (off by default)
		'max-statements': 0, // specify the maximum number of statement allowed in a function (off by default)
		'no-bitwise': 0, // disallow use of bitwise operators (off by default)
		'no-plusplus': 2, // disallow use of unary operators, ++ and -- (off by default)
	
		// CUSTOM
		'object-curly-spacing': [2, 'always',{ 'objectsInObjects': true }], // enforce consistent spacing inside braces (object-curly-spacing)
		'prefer-const': [1, {
			'destructuring': 'any',
			'ignoreReadBeforeAssign': false,
		}],
		'@typescript-eslint/no-explicit-any': 0,
		'@typescript-eslint/no-non-null-assertion': 0,
		'no-var': 1,
		'@typescript-eslint/no-unused-vars': 1,
		'@typescript-eslint/no-var-requires': 1,
		'no-useless-catch': 1,
		'no-spaced-func': 2,
		'@typescript-eslint/no-this-alias': 1,
	},
}
