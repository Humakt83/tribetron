'use strict'

describe('Testing GameHandler', function() {

	var gameHandler, robotService, teamA, teamB
	
	beforeEach(module('Tribetron'))
	
	beforeEach(inject(function(GameHandler, Robot, Team) {
		gameHandler = GameHandler
		robotService = Robot
		teamA = Team.createTeam('TeamA', [], false)
		teamB = Team.createTeam('TeamB', [], true)
	}))
	
	it('is defined', function() {
		expect(gameHandler).toBeDefined()
	})
	
	it('creates a game state', function() {
		var gameState = gameHandler.createGameState([teamA, teamB], 15)
		expect(gameState).toBeDefined()
		expect(gameState.maxRounds).toEqual(15)
		expect(gameState.round).toEqual(1)
		expect(gameState.robotTurn).toEqual(0)
	})
	
	describe('Testing queue', function() {
		
		it('creates a robot queue by placing a robot from teamB after robot from teamB and vice versa', function() {
			addBotsToTeam(teamA, [createBot(), createBot(), createBot()])
			addBotsToTeam(teamB, [createBot(), createBot(), createBot()])
			var botQueue = gameHandler.createGameState([teamA, teamB], 15).robotQueue
			expect(botQueue.length).toEqual(6)
			angular.forEach(botQueue, function(bot) {
				var indexOfBot = botQueue.indexOf(bot)
				if (indexOfBot % 2 == 0) {
					expect(bot.team.isEnemy).toBeFalsy()
				} else {
					expect(bot.team.isEnemy).toBeTruthy()
				}
			})
		})
		
		it('removes a bot from queue', function() {
			addBotsToTeam(teamA, [createBot(), createBot(), createBot()])
			addBotsToTeam(teamB, [createBot(), createBot(), createBot()])
			var gameState = gameHandler.createGameState([teamA, teamB], 15)
			var botQueue = gameState.robotQueue
			gameState.removeBotFromQueue(teamA.robots[0])
			expect(botQueue.length).toEqual(5)
			expect(gameState.robotTurn).toEqual(-1)
		})
		
		it('removes a bot from queue and decreases turn counter', function() {
			addBotsToTeam(teamA, [createBot(), createBot(), createBot()])
			addBotsToTeam(teamB, [createBot(), createBot(), createBot()])
			var gameState = gameHandler.createGameState([teamA, teamB], 15)
			gameState.nextRobot()
			gameState.nextRobot()
			expect(gameState.robotTurn).toEqual(2)
			gameState.removeBotFromQueue(teamA.robots[0])
			expect(gameState.robotTurn).toEqual(1)
			gameState.removeBotFromQueue(teamB.robots[0])
			expect(gameState.robotTurn).toEqual(0)
		})
		
		it('adds a bot to the beginning of a queue and increases turn counter', function() {
			addBotsToTeam(teamA, [createBot(), createBot(), createBot()])
			addBotsToTeam(teamB, [createBot(), createBot(), createBot()])
			var gameState = gameHandler.createGameState([teamA, teamB], 15)
			var bot = createBot()
			gameState.addBotToQueue(bot)
			expect(gameState.robotTurn).toEqual(1)
			expect(gameState.robotQueue.indexOf(bot)).toEqual(0)
		})
	})
	
	describe('Testing turns', function() {
		
		var gameState
		
		beforeEach(function() {
			addBotsToTeam(teamA, [createBot(), createBot(), createBot()])
			addBotsToTeam(teamB, [createBot(), createBot(), createBot()])
			gameState = gameHandler.createGameState([teamA, teamB], 3)
		})
		
		it('returns robots in queue order', function() {
			var expected = gameState.robotQueue.slice()
			angular.forEach(expected, function(bot) {
				expect(gameState.nextRobot()).toBe(bot)
			})
		})
		
		it('alternates between teams', function() {
			expect(gameState.nextRobot()).toBe(teamA.robots[0])
			expect(gameState.nextRobot()).toBe(teamB.robots[0])
			expect(gameState.nextRobot()).toBe(teamA.robots[1])
		})
		
		it('advances robotTurn after each robot', function() {
			gameState.nextRobot()
			expect(gameState.robotTurn).toEqual(1)
			gameState.nextRobot()
			expect(gameState.robotTurn).toEqual(2)
			expect(gameState.round).toEqual(1)
		})
		
		it('starts a new round and resets robotTurn when the end of the queue is reached', function() {
			for (var i = 0; i < 5; i++) gameState.nextRobot()
			expect(gameState.round).toEqual(1)
			expect(gameState.robotTurn).toEqual(5)
			gameState.nextRobot()
			expect(gameState.round).toEqual(2)
			expect(gameState.robotTurn).toEqual(0)
			expect(gameState.nextRobot()).toBe(teamA.robots[0])
		})
		
		it('skips destroyed robots', function() {
			teamA.robots[1].destroyed = true
			expect(gameState.nextRobot()).toBe(teamA.robots[0])
			expect(gameState.nextRobot()).toBe(teamB.robots[0])
			expect(gameState.nextRobot()).toBe(teamB.robots[1])
		})
		
		it('throws when all robots have been destroyed', function() {
			angular.forEach(gameState.robotQueue, function(bot) {
				bot.destroyed = true
			})
			expect(function() { gameState.nextRobot() }).toThrow('All robots have been destroyed')
		})
	})
	
	describe('Testing game end', function() {
		
		var gameState
		
		beforeEach(function() {
			addBotsToTeam(teamA, [createBot(), createBot()])
			addBotsToTeam(teamB, [createBot(), createBot()])
			gameState = gameHandler.createGameState([teamA, teamB], 3)
		})
		
		it('is not over while both teams have robots and rounds remain', function() {
			expect(gameState.isOver()).toBe(false)
		})
		
		it('is over when max rounds is reached', function() {
			gameState.round = 3
			expect(gameState.isOver()).toBe(true)
		})
		
		it('is not over one round before max rounds', function() {
			gameState.round = 2
			expect(gameState.isOver()).toBe(false)
		})
		
		it('is over when only one team has robots left', function() {
			teamB.robots[0].destroyed = true
			expect(gameState.isOver()).toBe(false)
			teamB.robots[1].destroyed = true
			expect(gameState.isOver()).toBe(true)
		})
		
		it('winner is the team with most robots remaining', function() {
			teamB.robots[0].destroyed = true
			expect(gameState.getWinner()).toBe(teamA)
			teamA.robots[0].destroyed = true
			teamA.robots[1].destroyed = true
			expect(gameState.getWinner()).toBe(teamB)
		})
		
		it('has no winner when teams have equal robots remaining', function() {
			expect(gameState.getWinner()).toBeUndefined()
			teamA.robots[0].destroyed = true
			teamB.robots[0].destroyed = true
			expect(gameState.getWinner()).toBeUndefined()
		})
	})
	
	var createBot = function() {
		return robotService.createRobot(new (robotService.getTypes()[0])())
	}
	
	var addBotsToTeam = function(team, bots) {
		angular.forEach(bots, function(bot) {
			team.addBot(bot)
		})
	}
	
})