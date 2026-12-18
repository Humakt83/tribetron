'use strict'

describe('Testing Campaign', function() {

	var campaignService, $httpBackend

	beforeEach(module('Tribetron'))

	beforeEach(inject(function(Campaign, _$httpBackend_) {
		campaignService = Campaign
		$httpBackend = _$httpBackend_
		// the router requests the default partial on the first digest
		$httpBackend.whenGET(/^\.\/partials\//).respond('')
		campaignService.reset()
	}))

	afterEach(function() {
		$httpBackend.verifyNoOutstandingExpectation()
	})

	var createThreeScenarioCampaign = function() {
		return campaignService.createCampaign({scenarios: ['first', 'second', 'third']})
	}

	it('is defined', function() {
		expect(campaignService).toBeDefined()
	})

	it('creates a campaign with scenarios and first scenario as current', function() {
		var campaign = createThreeScenarioCampaign()
		expect(campaign.scenarios).toEqual(['first', 'second', 'third'])
		expect(campaign.currentScenario).toEqual('first')
		expect(campaignService.getCampaign()).toBe(campaign)
	})

	it('advances to the next scenario', function() {
		var campaign = createThreeScenarioCampaign()
		campaign.advanceCampaign()
		expect(campaign.currentScenario).toEqual('second')
		campaign.advanceCampaign()
		expect(campaign.currentScenario).toEqual('third')
	})

	it('throws when advancing past the last scenario', function() {
		var campaign = createThreeScenarioCampaign()
		campaign.advanceCampaign()
		campaign.advanceCampaign()
		expect(function() { campaign.advanceCampaign() }).toThrow('Campaign over')
		expect(campaign.currentScenario).toEqual('third')
	})

	it('is completed only when the current scenario is the last one', function() {
		var campaign = createThreeScenarioCampaign()
		expect(campaign.isCompleted()).toBe(false)
		campaign.advanceCampaign()
		expect(campaign.isCompleted()).toBe(false)
		campaign.advanceCampaign()
		expect(campaign.isCompleted()).toBe(true)
	})

	it('sets loaded scenario', function() {
		var campaign = createThreeScenarioCampaign()
		var scenario = {name: 'scenario data'}
		campaignService.setLoadedScenario(scenario)
		expect(campaign.loadedScenario).toBe(scenario)
	})

	it('resets the campaign', function() {
		createThreeScenarioCampaign()
		campaignService.reset()
		expect(campaignService.getCampaign()).toBeUndefined()
	})

	it('loads a saved campaign and marks it as loaded', function() {
		campaignService.loadCampaign({scenarios: ['a', 'b', 'c'], currentScenario: 'b'})
		var campaign = campaignService.getCampaign()
		expect(campaign.scenarios).toEqual(['a', 'b', 'c'])
		expect(campaign.currentScenario).toEqual('b')
		expect(campaign.loaded).toBe(true)
		campaign.advanceCampaign()
		expect(campaign.currentScenario).toEqual('c')
		expect(campaign.isCompleted()).toBe(true)
	})

	it('does not mark a new campaign as loaded', function() {
		expect(createThreeScenarioCampaign().loaded).toBeUndefined()
	})

	it('fetches the campaign json', function() {
		var result
		$httpBackend.expectGET('res/campaign.json').respond({scenarios: ['x', 'y']})
		campaignService.getCampaignJson().then(function(response) {
			result = response.data
		})
		$httpBackend.flush()
		expect(result.scenarios).toEqual(['x', 'y'])
	})

	it('fetches a scenario json by name', function() {
		var result
		$httpBackend.expectGET('res/level1.json').respond({name: 'level1'})
		campaignService.getScenario('level1').then(function(response) {
			result = response.data
		})
		$httpBackend.flush()
		expect(result.name).toEqual('level1')
	})
})
