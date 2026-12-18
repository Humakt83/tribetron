// Headless Chrome runner used because the legacy toolchain (gulp 3 + karma 0.12 +
// phantomjs/Firefox) cannot be installed or launched on current Node.
// Loads the same files as karma.conf.js. See docs/phase0-baseline.md.
var fs = require('fs')
var base = require('./karma.conf.js')

var HEADLESS_SHELL = '/opt/playwright/chromium_headless_shell-1232/chrome-headless-shell-linux64/chrome-headless-shell'
if (!process.env.CHROME_BIN && fs.existsSync(HEADLESS_SHELL)) {
	process.env.CHROME_BIN = HEADLESS_SHELL
}

module.exports = function(config) {
	base(config)
	config.set({
		plugins: ['karma-jasmine', 'karma-chrome-launcher'],
		reporters: ['progress'],
		browsers: ['ChromeHeadlessNoSandbox'],
		customLaunchers: {
			ChromeHeadlessNoSandbox: { base: 'ChromeHeadless', flags: ['--no-sandbox', '--disable-gpu'] }
		},
		singleRun: true,
		autoWatch: false
	})
}
