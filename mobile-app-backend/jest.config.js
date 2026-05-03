module.exports = {
  testEnvironment: "node",
  setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],
  testTimeout: 30000,
  testMatch: ["<rootDir>/tests/**/*.test.js"],
};
