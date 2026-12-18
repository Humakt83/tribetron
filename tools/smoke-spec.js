'use strict'

// Headless smoke run, see tools/smoke.conf.js. Drives the real built app in an iframe.
describe('smoke', function() {

	jasmine.DEFAULT_TIMEOUT_INTERVAL = 30000

	const PLAYER_KEY = 'tribetronSave.player'
	const CAMPAIGN_KEY = 'tribetronSave.campaign'
	var frame, win, doc, errors

	var fixture = (function() {
		var xhr = new XMLHttpRequest()
		xhr.open('GET', '/base/spec/fixtures/save-v1.json', false)
		xhr.send()
		return JSON.parse(xhr.responseText)
	})()

	function wait(cond, what) {
		return new Promise(function(resolve, reject) {
			var start = Date.now()
			;(function poll() {
				var result
				try { result = cond() } catch (e) { result = false }
				if (result) return resolve(result)
				if (Date.now() - start > 6000) return reject(new Error('timeout waiting for ' + what + ' (hash ' + win.location.hash + ', body ' + doc.body.innerText.slice(0,300) + ', errors ' + JSON.stringify(errors) + ')'))
				setTimeout(poll, 50)
			})()
		})
	}

	// route is a path such as '/battle'. It is applied through $location so it works with
	// both the 1.3 ('#/') and 1.6+ ('#!/') hash prefix.
	function openApp(route) {
		errors = []
		if (frame) frame.remove()
		frame = document.createElement('iframe')
		frame.style.width = '1200px'
		frame.style.height = '800px'
		document.body.appendChild(frame)
		return new Promise(function(resolve) {
			frame.onload = function() {
				win = frame.contentWindow
				doc = win.document
				// AngularJS reports controller and template errors through $log.error
				var capture = function() { errors.push(Array.prototype.map.call(arguments, function(a) { return (a && a.stack) || String(a) }).join(' ').slice(0, 400)) }
				win.console.error = capture
				try { win.angular.element(doc.body).injector().get('$log').error = capture } catch (e) { errors.push('no injector: ' + e) }
				win.addEventListener('error', function(e) { errors.push(String(e.message)) })
				if (route) {
					var injector = win.angular.element(doc.body).injector()
					injector.get('$location').url(route)
					injector.get('$rootScope').$apply()
				}
				resolve()
			}
			frame.src = '/base/dist/index.html'
		})
	}

	function button(text) {
		var buttons = doc.querySelectorAll('button')
		for (var i = 0; i < buttons.length; i++) {
			if (buttons[i].textContent.trim() === text) return buttons[i]
		}
		return null
	}

	function click(text) {
		return wait(function() { return button(text) }, 'button ' + text).then(function(b) { b.click() })
	}

	function hash() { return win.location.hash.replace(/^#!?/, '#') }

	function installSave(scenario, mutatePlayer) {
		var player = JSON.parse(fixture[PLAYER_KEY])
		if (mutatePlayer) mutatePlayer(player)
		var campaign = JSON.parse(fixture[CAMPAIGN_KEY])
		campaign.currentScenario = scenario
		localStorage.clear()
		localStorage[PLAYER_KEY] = JSON.stringify(player)
		localStorage[CAMPAIGN_KEY] = JSON.stringify(campaign)
	}

	// Load the saved game through the real Load Game button, so every scenario is reached via LoadGame.
	function loadSaved(scenario, mutatePlayer) {
		installSave(scenario, mutatePlayer)
		return openApp('').then(function() { return click('Load Game') })
			.then(function() { return wait(function() { return /#\/game/.test(hash()) && doc.querySelector('.scenario-info') && doc.querySelector('.scenario-info').textContent.trim() }, 'game screen') })
	}

	function noErrors() { expect(errors).toEqual([]) }

	afterEach(function() { localStorage.clear() })

	it('1 main menu: buttons, load disabled, help, unknown route', function(done) {
		localStorage.clear()
		openApp('').then(function() {
			return wait(function() { return button('Help') }, 'main menu')
		}).then(function() {
			expect(['New Campaign', 'New Rumble', 'Load Game', 'Help'].map(function(t) { return !!button(t) })).toEqual([true, true, true, true])
			expect(button('Load Game').disabled).toBe(true)
			return click('Help')
		}).then(function() {
			return wait(function() { return doc.querySelector('.modal-dialog') }, 'help modal')
		}).then(function() {
			return openApp('/nonsense')
		}).then(function() {
			return wait(function() { return button('Help') && hash() === '#/' }, 'redirect to /')
		}).then(noErrors).then(done, done.fail)
	})

	it('1/2 new campaign dialog defaults and reaching /game', function(done) {
		localStorage.clear()
		openApp('').then(function() { return click('New Campaign') }).then(function() {
			return wait(function() { return doc.querySelector('#nameOfPlayer') }, 'player dialog')
		}).then(function() {
			expect(doc.querySelector('#nameOfPlayer').value).toEqual('Thunder')
			expect(doc.querySelector('#teamOfPlayer').value).toEqual('Superions')
			return click('Continue')
		}).then(function() {
			return wait(function() { return hash() === '#/game' && button('Travel') }, 'first scenario (venture) with Travel button')
		}).then(function() {
			expect(doc.body.textContent).toContain('Thunder')
			expect(doc.body.textContent).toContain('Superions')
		}).then(noErrors).then(done, done.fail)
	})

	it('2 guarded routes redirect to / without a player', function(done) {
		localStorage.clear()
		openApp('/battle').then(function() {
			return wait(function() { return hash() === '#/' && button('Help') }, 'redirect from /battle')
		}).then(function() {
			return openApp('/game')
		}).then(function() {
			return wait(function() { return hash() === '#/' && button('Help') }, 'redirect from /game')
		}).then(noErrors).then(done, done.fail)
	})

	it('3 rumble: map options, new game, next turn', function(done) {
		localStorage.clear()
		openApp('/rumble').then(function() { return click('New Game') }).then(function() {
			return wait(function() { return doc.querySelectorAll('table.game td').length > 0 }, 'rumble map')
		}).then(function() {
			var before = doc.body.textContent.match(/(\d+)\/\d+/)[1]
			return click('Full turn').then(function() { return before })
		}).then(function(before) {
			return wait(function() { return doc.body.textContent.match(/(\d+)\/\d+/)[1] !== before }, 'round counter to change')
		}).then(function() {
			return click('Show Map Options')
		}).then(function() {
			return wait(function() { return doc.querySelector('.rumble-input-number-group').offsetParent !== null && doc.querySelectorAll('number-picker').length === 5 }, 'map options')
		}).then(noErrors).then(done, done.fail)
	})

	it('2/9 shop: roster limit gates To Battle, buying fills it, battle route opens', function(done) {
		loadSaved('level0', function(p) { p.team.robots.pop() }).then(function() {
			return click('Shop')
		}).then(function() {
			return wait(function() { return hash() === '#/shop' && doc.querySelectorAll('.shop-bot').length > 0 }, 'shop')
		}).then(function() {
			expect(button('To Battle').disabled).toBe(true)
			var buy = doc.querySelector('.shop-bot .robot-large.hunter') || doc.querySelector('.shop-bot .robot-large')
			buy.click()
			return wait(function() { return !button('To Battle').disabled }, 'To Battle to enable after buying')
		}).then(function() {
			return click('To Battle')
		}).then(function() {
			return wait(function() { return hash() === '#/battle' && doc.querySelector('table') }, 'battle map')
		}).then(noErrors).then(done, done.fail)
	})

	it('4 custom battle: a battle scenario routes through the shop to /custombattle', function(done) {
		loadSaved('Watchout', function(p) { p.team.robots = p.team.robots.slice(0, 3) }).then(function() {
			return click('Shop')
		}).then(function() {
			return wait(function() { return hash() === '#/shop' && button('To Battle') }, 'shop')
		}).then(function() {
			// Watchout allows 6 bots, the fixture roster has 3
			for (var i = 0; i < 3; i++) doc.querySelector('.shop-bot .robot-large').click()
			return wait(function() { return !button('To Battle').disabled }, 'To Battle enabled')
		}).then(function() {
			return click('To Battle')
		}).then(function() {
			return wait(function() { return hash() === '#/custombattle' && doc.querySelector('table') }, 'custom battle map')
		}).then(noErrors).then(done, done.fail)
	})

	it('5 pairs: scenario opens a card grid', function(done) {
		loadSaved('pairs').then(function() { return click('Memory Challenge') }).then(function() {
			return wait(function() { return hash() === '#/pairs' && doc.querySelectorAll('.card').length > 0 }, 'pairs cards')
		}).then(function() {
			doc.querySelector('.card').click()
			return click('Skip')
		}).then(function() {
			return wait(function() { return hash().indexOf('#/game') === 0 }, 'return to /game after Skip')
		}).then(noErrors).then(done, done.fail)
	})

	it('6 venture: Travel opens the venture map', function(done) {
		loadSaved('HereItBegins').then(function() { return click('Travel') }).then(function() {
			return wait(function() { return hash() === '#/venture' && doc.querySelectorAll('table td').length > 0 }, 'venture map')
		}).then(noErrors).then(done, done.fail)
	})

	it('7 conquest: board renders, Skip returns to /game', function(done) {
		loadSaved('conquest0').then(function() { return click('Conquest') }).then(function() {
			return wait(function() { return hash() === '#/conquest' && doc.querySelectorAll('table td').length > 0 }, 'conquest board')
		}).then(function() {
			return click('Skip')
		}).then(function() {
			return wait(function() { return hash().indexOf('#/game') === 0 }, 'return to /game after Skip')
		}).then(noErrors).then(done, done.fail)
	})

	it('8 chess: board renders with 8x8 slots, Skip returns to /game', function(done) {
		loadSaved('chess0').then(function() { return click('Chess') }).then(function() {
			return wait(function() { return hash() === '#/chess' && doc.querySelectorAll('table tr').length === 8 }, 'chess board')
		}).then(function() {
			expect(doc.querySelectorAll('table td').length).toBe(64)
			return click('Skip')
		}).then(function() {
			return wait(function() { return hash().indexOf('#/game') === 0 }, 'return to /game after Skip')
		}).then(noErrors).then(done, done.fail)
	})

	it('10 save and load: Save Game writes localStorage, reload offers Load Game, load restores state', function(done) {
		loadSaved('level0').then(function() {
			localStorage.clear()
			return click('Save Game')
		}).then(function() {
			var saved = JSON.parse(localStorage[PLAYER_KEY])
			expect(saved.name).toEqual('Fixture')
			expect(saved.money).toEqual(57)
			expect(saved.team.robots.map(function(b) { return b.currentHealth })).toEqual([10, 3, 5])
			expect(JSON.parse(localStorage[CAMPAIGN_KEY]).currentScenario).toEqual('level0')
			return openApp('')
		}).then(function() {
			return wait(function() { return button('Load Game') && !button('Load Game').disabled }, 'Load Game enabled')
		}).then(function() {
			return click('Load Game')
		}).then(function() {
			return wait(function() { return /loaded=1/.test(hash()) && doc.body.textContent.indexOf('Money: 57 tribs') >= 0 }, 'loaded game')
		}).then(function() {
			expect(doc.body.textContent).toContain('Money: 57 tribs')
			expect(doc.body.textContent).toContain('Level: 4')
		}).then(noErrors).then(done, done.fail)
	})
})
