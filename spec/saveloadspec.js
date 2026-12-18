'use strict'

describe('Testing SaveGame and LoadGame', function() {

	const PLAYER_KEY = 'tribetronSave.player'
	const CAMPAIGN_KEY = 'tribetronSave.campaign'

	var saveGame, loadGame, playerService, campaignService, robotService, $location
	var backup = {}

	beforeEach(function() {
		backup[PLAYER_KEY] = localStorage.getItem(PLAYER_KEY)
		backup[CAMPAIGN_KEY] = localStorage.getItem(CAMPAIGN_KEY)
		localStorage.removeItem(PLAYER_KEY)
		localStorage.removeItem(CAMPAIGN_KEY)
	})

	afterEach(function() {
		localStorage.removeItem(PLAYER_KEY)
		localStorage.removeItem(CAMPAIGN_KEY)
		angular.forEach(backup, function(value, key) {
			if (value !== null) localStorage.setItem(key, value)
		})
	})

	beforeEach(module('Tribetron'))

	beforeEach(inject(function(SaveGame, LoadGame, Player, Campaign, Robot, _$location_) {
		saveGame = SaveGame
		loadGame = LoadGame
		playerService = Player
		campaignService = Campaign
		robotService = Robot
		$location = _$location_
	}))

	var createPlayerWithBots = function() {
		var player = playerService.createPlayer('Saver', 'SaverTeam')
		player.money = 42
		player.levelUp()
		player.levelUp()
		var hunter = robotService.createRobotUsingTypeName('hunter')
		var medic = robotService.createRobotUsingTypeName('medic')
		medic.currentHealth = 3
		player.team.addBot(hunter)
		player.team.addBot(medic)
		return player
	}

	var createCampaign = function() {
		var campaign = campaignService.createCampaign({scenarios: ['one', 'two', 'three']})
		campaign.advanceCampaign()
		return campaign
	}

	describe('SaveGame', function() {

		it('writes player and campaign to localStorage', function() {
			saveGame.save(createPlayerWithBots(), createCampaign())
			expect(localStorage.getItem(PLAYER_KEY)).not.toBeNull()
			expect(localStorage.getItem(CAMPAIGN_KEY)).not.toBeNull()
		})

		it('stores player data as json without circular references', function() {
			saveGame.save(createPlayerWithBots(), createCampaign())
			var saved = JSON.parse(localStorage.getItem(PLAYER_KEY))
			expect(saved.name).toEqual('Saver')
			expect(saved.money).toEqual(42)
			expect(saved.level).toEqual(3)
			expect(saved.team.name).toEqual('SaverTeam')
			expect(saved.team.robots.length).toEqual(2)
			expect(saved.team.robots[0].typeName).toEqual('hunter')
			expect(saved.team.robots[1].typeName).toEqual('medic')
			expect(saved.team.robots[1].currentHealth).toEqual(3)
			expect(saved.team.robots[0].team).toBeUndefined()
		})

		it('stores campaign scenarios and current scenario', function() {
			saveGame.save(createPlayerWithBots(), createCampaign())
			var saved = JSON.parse(localStorage.getItem(CAMPAIGN_KEY))
			expect(saved.scenarios).toEqual(['one', 'two', 'three'])
			expect(saved.currentScenario).toEqual('two')
		})

		it('overwrites an earlier save', function() {
			saveGame.save(createPlayerWithBots(), createCampaign())
			var other = playerService.createPlayer('Other', 'OtherTeam')
			saveGame.save(other, createCampaign())
			expect(JSON.parse(localStorage.getItem(PLAYER_KEY)).name).toEqual('Other')
		})
	})

	describe('SaveGame storage reset', function() {

		it('clears other localStorage keys when saving', function() {
			localStorage.setItem('phase0.unrelated', 'x')
			saveGame.save(createPlayerWithBots(), createCampaign())
			expect(localStorage.getItem('phase0.unrelated')).toBeNull()
		})
	})

	describe('LoadGame', function() {

		it('reports no save when nothing has been saved', function() {
			expect(loadGame.isThereNoSave()).toBe(true)
		})

		it('reports a save after saving', function() {
			saveGame.save(createPlayerWithBots(), createCampaign())
			expect(loadGame.isThereNoSave()).toBe(false)
		})

		it('restores player and campaign in a round trip', function() {
			saveGame.save(createPlayerWithBots(), createCampaign())
			playerService.reset()
			campaignService.reset()
			expect(playerService.getPlayer()).toBeUndefined()
			expect(campaignService.getCampaign()).toBeUndefined()

			loadGame.load()

			var player = playerService.getPlayer()
			expect(player.name).toEqual('Saver')
			expect(player.money).toEqual(42)
			expect(player.level).toEqual(3)
			expect(player.tactics).toBe(true)
			expect(player.team.name).toEqual('SaverTeam')
			expect(player.team.robots.length).toEqual(2)
			expect(player.team.robots[0].type.typeName).toEqual('hunter')
			expect(player.team.robots[0].currentHealth).toEqual(player.team.robots[0].type.maxHealth)
			expect(player.team.robots[1].type.typeName).toEqual('medic')
			expect(player.team.robots[1].currentHealth).toEqual(3)
			expect(player.team.robots[1].team).toBe(player.team)

			var campaign = campaignService.getCampaign()
			expect(campaign.scenarios).toEqual(['one', 'two', 'three'])
			expect(campaign.currentScenario).toEqual('two')
			expect(campaign.loaded).toBe(true)
		})

		it('restores avatar stats according to the saved level', function() {
			saveGame.save(createPlayerWithBots(), createCampaign())
			playerService.reset()
			loadGame.load()
			var avatar = playerService.getPlayer().avatar
			expect(avatar.type.maxHealth).toEqual(30)
			expect(avatar.type.meleeDamage).toEqual(9)
		})

		it('navigates to /game with loaded=1', function() {
			saveGame.save(createPlayerWithBots(), createCampaign())
			loadGame.load()
			expect($location.path()).toEqual('/game')
			expect($location.search().loaded).toEqual('1')
		})
	})
})
