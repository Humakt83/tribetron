// Regenerates spec/fixtures/save-v1.json by running the real SaveGame from dist/bundle.js
// in headless Chrome. Usage: node tools/build-bundle.js && npx karma start tools/capture-save-fixture.js
// See docs/save-fixture.md.
var fs = require('fs')
var path = require('path')
var base = require('../karma.chrome.conf.js')

var OUT = path.join(__dirname, '..', 'spec', 'fixtures', 'save-v1.json')

function capturePlugin() {
	return {
		'middleware:capture': ['factory', function() {
			return function(req, res, next) {
				if (req.url !== '/__capture' || req.method !== 'POST') return next()
				var body = ''
				req.on('data', function(chunk) { body += chunk })
				req.on('end', function() {
					var saved = JSON.parse(body)
					var out = {
						_comment: 'Captured by tools/capture-save-fixture.js from the real SaveGame.save in dist/bundle.js. Values are the exact localStorage strings.',
						'tribetronSave.player': saved['tribetronSave.player'],
						'tribetronSave.campaign': saved['tribetronSave.campaign']
					}
					fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n')
					res.statusCode = 200
					res.end('ok')
				})
			}
		}]
	}
}

module.exports = function(config) {
	base(config)
	config.set({
		basePath: path.join(__dirname, '..'),
		files: [
			'dist/bundle.js',
			'node_modules/angular-mocks/angular-mocks.js',
			{ pattern: 'app/res/campaign.json', included: false },
			'tools/capture-save-spec.js'
		],
		plugins: config.plugins.concat([{ 'middleware:capture': capturePlugin()['middleware:capture'] }]),
		beforeMiddleware: ['capture']
	})
}
