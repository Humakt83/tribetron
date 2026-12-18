'use strict'
// Builds dist/bundle.js with the same browserify options as gulpfile.js, without gulp/node-sass.
var browserify = require('browserify')
var babelify = require('babelify')
var fs = require('fs')

fs.mkdirSync('dist', {recursive: true})
browserify({
	entries: ['./app/js/tribetron.js'],
	extensions: ['.js'],
	transform: [babelify],
	paths: ['./node_modules', './app/js'],
	debug: false
}).bundle().on('error', function(e) { console.error(e.message); process.exit(1) })
	.pipe(fs.createWriteStream('dist/bundle.js'))
	.on('finish', function() { console.log('dist/bundle.js written') })
