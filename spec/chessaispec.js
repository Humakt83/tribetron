'use strict'

describe('Testing ChessAI', function() {

	var chessAI, chessService

	beforeEach(module('Tribetron'))

	beforeEach(inject(function(ChessAI, ChessService) {
		chessAI = ChessAI
		chessService = ChessService
	}))

	var boardSnapshot = function(chess) {
		return JSON.stringify(chess.board)
	}

	it('creates an AI for white or black', function() {
		expect(chessAI.createAI(true).black).toBe(true)
		expect(chessAI.createAI(false).black).toBe(false)
	})

	it('creates an AI with default depth 3 and 20 evaluated moves', function() {
		var ai = chessAI.createAI(true)
		expect(ai.depth).toEqual(3)
		expect(ai.evalueNBestMoves).toEqual(20)
	})

	describe('topMoves', function() {

		it('returns at most 20 moves, each with a calculated score', function() {
			var chess = chessService.getNewChess()
			var moves = chessAI.createAI(false).topMoves(chess)
			expect(moves.length).toBeGreaterThan(0)
			expect(moves.length).toBeLessThan(21)
			angular.forEach(moves, function(move) {
				expect(typeof move.calculatedScore).toEqual('number')
			})
		})

		it('returns moves sorted ascending by score for white (best move last)', function() {
			var chess = chessService.getNewChess()
			var moves = chessAI.createAI(false).topMoves(chess)
			for (var i = 1; i < moves.length; i++) {
				expect(moves[i].calculatedScore >= moves[i - 1].calculatedScore).toBe(true)
			}
		})

		it('returns moves sorted ascending by score for black (best move first)', function() {
			var chess = chessService.getNewChess()
			var moves = chessAI.createAI(true).topMoves(chess)
			for (var i = 1; i < moves.length; i++) {
				expect(moves[i].calculatedScore >= moves[i - 1].calculatedScore).toBe(true)
			}
		})

		it('picks different ends of the score range for white and black', function() {
			var chess = chessService.getNewChess()
			var whiteMoves = chessAI.createAI(false).topMoves(chess)
			var blackMoves = chessAI.createAI(true).topMoves(chess)
			expect(whiteMoves[whiteMoves.length - 1].calculatedScore >= blackMoves[0].calculatedScore).toBe(true)
		})
	})

	describe('pickBestMove', function() {

		it('returns a move with a calculated score at depth 1', function() {
			var chess = chessService.getNewChess()
			var ai = chessAI.createAI(false)
			ai.depth = 1
			var move = ai.pickBestMove(chess)
			expect(move).toBeDefined()
			expect(typeof move.calculatedScore).toEqual('number')
		})

		it('picks the highest scored top move for white', function() {
			var chess = chessService.getNewChess()
			var ai = chessAI.createAI(false)
			ai.depth = 1
			var move = ai.pickBestMove(chess)
			var topScores = ai.topMoves(chess).map(function(m) { return m.calculatedScore })
			expect(move.calculatedScore).toEqual(Math.max.apply(null, topScores))
		})

		it('picks the lowest scored top move for black', function() {
			var chess = chessService.getNewChess()
			var ai = chessAI.createAI(true)
			ai.depth = 1
			var move = ai.pickBestMove(chess)
			var topScores = ai.topMoves(chess).map(function(m) { return m.calculatedScore })
			expect(move.calculatedScore).toEqual(Math.min.apply(null, topScores))
		})

		it('does not change the board when searching deeper', function() {
			var chess = chessService.getNewChess()
			var before = boardSnapshot(chess)
			var ai = chessAI.createAI(false)
			ai.depth = 2
			ai.evalueNBestMoves = 3
			expect(ai.pickBestMove(chess)).toBeDefined()
			expect(boardSnapshot(chess)).toEqual(before)
		})
	})

	describe('playTurn', function() {

		it('makes a move for white on a new board', function() {
			var chess = chessService.getNewChess()
			var before = boardSnapshot(chess)
			var ai = chessAI.createAI(false)
			ai.depth = 1
			ai.playTurn(chess)
			expect(boardSnapshot(chess)).not.toEqual(before)
			expect(chess.aiTurn).toBe(false)
		})

		it('makes a move for black after white has moved', function() {
			var chess = chessService.getNewChess()
			var white = chessAI.createAI(false)
			var black = chessAI.createAI(true)
			white.depth = 1
			black.depth = 1
			white.playTurn(chess)
			var afterWhite = boardSnapshot(chess)
			black.playTurn(chess)
			expect(boardSnapshot(chess)).not.toEqual(afterWhite)
		})
	})
})
