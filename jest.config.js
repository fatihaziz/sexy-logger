
module.exports = {
	preset: 'ts-jest',
	rootDir: 'src',
	moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
	testRegex: '(/__tests__/.*|(\\.|/)(test|spec))\\.(jsx?|tsx?)$',
	modulePathIgnorePatterns: [
		'<rootDir>/types',
	],
	transform: {
		'^.+\\.(t|j)sx?$': 'ts-jest',
	},
	testEnvironment: 'node',
	// collectCoverage: true,
	// coverageDirectory: 'coverage',
	verbose: true,
	testPathIgnorePatterns: ['/node_modules/'],
	globals: {
		'ts-jest': {
			// ts-jest configuration goes here
		},
	},
  
}
