const {defineConfig} = require('cypress')

module.exports = defineConfig({
  fixturesFolder: 'tests/e2e/fixtures',
  screenshotsFolder: 'tests/e2e/screenshots',
  videosFolder: 'tests/e2e/videos',
  e2e: {
    specPattern: 'tests/e2e/specs/**/*.spec.js',
    supportFile: 'tests/e2e/support/index.js'
  }
})
