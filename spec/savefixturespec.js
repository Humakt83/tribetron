'use strict'

// Loads spec/fixtures/save-v1.json (captured from the real SaveGame, see docs/save-fixture.md)
// into localStorage and checks that LoadGame restores it.
describe('Testing LoadGame with save fixture v1', function() {

	const PLAYER_KEY = 'tribetronSave.player'
	const CAMPAIGN_KEY = 'tribetronSave.campaign'

	var xhr = new XMLHttpRequest()
	xhr.open('GET', '/base/spec/fixtures/save-v1.json', false)
	xhr.send()
	const FIXTURE = JSON.parse(xhr.responseText)

	var loadGame, playerService, campaignService, $location
	var backup = {}

	beforeEach(function() {
		backup[PLAYER_KEY] = localStorage.getItem(PLAYER_KEY)
		backup[CAMPAIGN_KEY] = localStorage.getItem(CAMPAIGN_KEY)
		localStorage.setItem(PLAYER_KEY, FIXTURE[PLAYER_KEY])
		localStorage.setItem(CAMPAIGN_KEY, FIXTURE[CAMPAIGN_KEY])
	})

	afterEach(function() {
		localStorage.removeItem(PLAYER_KEY)
		localStorage.removeItem(CAMPAIGN_KEY)
		angular.forEach(backup, function(value, key) {
			if (value !== null) localStorage.setItem(key, value)
		})
	})

	beforeEach(module('Tribetron'))

	beforeEach(inject(function(LoadGame, Player, Campaign, _$location_) {
		loadGame = LoadGame
		playerService = Player
		campaignService = Campaign
		$location = _$location_
		playerService.reset()
		campaignService.reset()
	}))

	it('fixture strings are valid json', function() {
		expect(function() { JSON.parse(FIXTURE[PLAYER_KEY]) }).not.toThrow()
		expect(function() { JSON.parse(FIXTURE[CAMPAIGN_KEY]) }).not.toThrow()
	})

	it('detects the fixture as a save', function() {
		expect(loadGame.isThereNoSave()).toBe(false)
	})

	it('restores the player from the fixture', function() {
		loadGame.load()
		var player = playerService.getPlayer()
		expect(player.name).toEqual('Fixture')
		expect(player.money).toEqual(57)
		expect(player.level).toEqual(4)
		expect(player.team.name).toEqual('Fixtures')
		expect(player.avatar).toBeDefined()
	})

	it('restores the roster with current health from the fixture', function() {
		loadGame.load()
		var player = playerService.getPlayer()
		var robots = player.team.robots
		expect(robots.map(function(bot) { return bot.type.typeName })).toEqual(['hunter', 'medic', 'totter'])
		expect(robots.map(function(bot) { return bot.currentHealth })).toEqual([10, 3, 5])
		angular.forEach(robots, function(bot) {
			expect(bot.team).toBe(player.team)
			expect(bot.destroyed).toBe(false)
		})
	})

	it('restores the campaign from the fixture', function() {
		loadGame.load()
		var campaign = campaignService.getCampaign()
		expect(campaign.scenarios[0]).toEqual('HereItBegins')
		expect(campaign.scenarios.indexOf(campaign.currentScenario)).toEqual(6)
		expect(campaign.currentScenario).toEqual(JSON.parse(FIXTURE[CAMPAIGN_KEY]).currentScenario)
		expect(campaign.loaded).toBe(true)
		expect(campaign.isCompleted()).toBe(false)
	})

	it('navigates to /game with loaded=1', function() {
		loadGame.load()
		expect($location.path()).toEqual('/game')
		expect($location.search().loaded).toEqual('1')
	})
})
