// Headless smoke run of the built app: loads dist/index.html in an iframe and drives the DOM.
// Usage: node tools/build-bundle.js && node tools/prepare-smoke-dist.js && npx karma start tools/smoke.conf.js
// See docs/smoke-checklist.md for what this does and does not cover.
var path = require('path')
var base = require('../karma.chrome.conf.js')

module.exports = function(config) {
	base(config)
	config.set({
		basePath: path.join(__dirname, '..'),
		files: [
			{ pattern: 'dist/**/*', included: false, watched: false },
			{ pattern: 'spec/fixtures/save-v1.json', included: false },
			'tools/smoke-spec.js'
		],
		reporters: ['dots'],
		client: { captureConsole: true, jasmine: { timeoutInterval: 20000 } }
	})
}
