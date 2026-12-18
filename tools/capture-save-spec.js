'use strict'

// Not part of the normal suite (karma.conf.js only loads spec**/*spec.js).
// Run through tools/capture-save-fixture.js. Builds a realistic Player and Campaign,
// runs the real SaveGame.save, and posts the resulting localStorage strings to the
// capture middleware.
describe('capture save fixture', function() {

	beforeEach(module('Tribetron'))

	it('saves with the real SaveGame and posts localStorage', inject(function(SaveGame, Player, Campaign, Robot) {
		var xhr = new XMLHttpRequest()
		xhr.open('GET', '/base/app/res/campaign.json', false)
		xhr.send()
		var campaignJson = JSON.parse(xhr.responseText)

		var player = Player.createPlayer('Fixture', 'Fixtures')
		player.money = 57
		player.levelUp()
		player.levelUp()
		player.levelUp()
		;['hunter', 'medic', 'totter'].forEach(function(name) {
			player.team.addBot(Robot.createRobotUsingTypeName(name))
		})
		player.team.robots[1].currentHealth = 3
		player.team.robots[2].currentHealth = 5

		var campaign = Campaign.createCampaign(campaignJson)
		for (var i = 0; i < 6; i++) campaign.advanceCampaign()

		SaveGame.save(player, campaign)

		var post = new XMLHttpRequest()
		post.open('POST', '/__capture', false)
		post.send(JSON.stringify({
			'tribetronSave.player': localStorage['tribetronSave.player'],
			'tribetronSave.campaign': localStorage['tribetronSave.campaign']
		}))
		expect(post.status).toBe(200)
		localStorage.clear()
	}))
})
