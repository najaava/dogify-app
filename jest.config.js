/** Unit tests for the pure data layer only; UI is exercised via expo web. */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src/data'],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { tsconfig: { jsx: 'react-jsx', resolveJsonModule: true, types: ['jest', 'node'] } }],
  },
};
