// Copies the static app files into dist/ next to dist/bundle.js (the gulp copy tasks do this
// in the legacy toolchain, but gulp 3 does not run on current Node). CSS is not produced:
// it needs node-sass, which does not build here.
var fs = require('fs')
var path = require('path')
var app = path.join(__dirname, '..', 'app')
var dist = path.join(__dirname, '..', 'dist')

function copyDir(from, to) {
	fs.mkdirSync(to, { recursive: true })
	fs.readdirSync(from).forEach(function(name) {
		var src = path.join(from, name)
		if (fs.statSync(src).isDirectory()) copyDir(src, path.join(to, name))
		else fs.copyFileSync(src, path.join(to, name))
	})
}

;['partials', 'res', 'img'].forEach(function(dir) { copyDir(path.join(app, dir), path.join(dist, dir)) })
fs.copyFileSync(path.join(app, 'index.html'), path.join(dist, 'index.html'))
console.log('dist/ prepared')
