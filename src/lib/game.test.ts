import { beforeEach, describe, expect, it } from 'vitest';
import { createGameState, getGameState, type GameState } from './game.svelte';
import { Team } from './team';
import { fakeRobot } from './testdoubles';
import type { Robot } from './types';

describe('Testing GameState', () => {
  let teamA: Team;
  let teamB: Team;

  beforeEach(() => {
    teamA = new Team('TeamA', [], false);
    teamB = new Team('TeamB', [], true);
  });

  const addBots = (team: Team, count: number): void => {
    for (let i = 0; i < count; i++) team.addBot(fakeRobot());
  };

  it('creates a game state', () => {
    const gameState = createGameState([teamA, teamB], 15);
    expect(gameState).toBeDefined();
    expect(getGameState()).toBe(gameState);
    expect(gameState.maxRounds).toEqual(15);
    expect(gameState.round).toEqual(1);
    expect(gameState.robotTurn).toEqual(0);
  });

  describe('Testing queue', () => {
    it('alternates robots from the two teams', () => {
      addBots(teamA, 3);
      addBots(teamB, 3);
      const queue = createGameState([teamA, teamB], 15).robotQueue;
      expect(queue.length).toEqual(6);
      queue.forEach((bot, index) => {
        if (index % 2 === 0) expect(bot.team.isEnemy).toBeFalsy();
        else expect(bot.team.isEnemy).toBeTruthy();
      });
    });

    it('removes a bot from queue', () => {
      addBots(teamA, 3);
      addBots(teamB, 3);
      const gameState = createGameState([teamA, teamB], 15);
      gameState.removeBotFromQueue(teamA.robots[0]);
      expect(gameState.robotQueue.length).toEqual(5);
      expect(gameState.robotTurn).toEqual(-1);
    });

    it('removes a bot from queue and decreases turn counter', () => {
      addBots(teamA, 3);
      addBots(teamB, 3);
      const gameState = createGameState([teamA, teamB], 15);
      gameState.nextRobot();
      gameState.nextRobot();
      expect(gameState.robotTurn).toEqual(2);
      gameState.removeBotFromQueue(teamA.robots[0]);
      expect(gameState.robotTurn).toEqual(1);
      gameState.removeBotFromQueue(teamB.robots[0]);
      expect(gameState.robotTurn).toEqual(0);
    });

    it('adds a bot to the beginning of a queue and increases turn counter', () => {
      addBots(teamA, 3);
      addBots(teamB, 3);
      const gameState = createGameState([teamA, teamB], 15);
      const bot = fakeRobot();
      gameState.addBotToQueue(bot);
      expect(gameState.robotTurn).toEqual(1);
      expect(gameState.robotQueue.indexOf(bot)).toEqual(0);
    });
  });

  describe('Testing turns', () => {
    let gameState: GameState;

    beforeEach(() => {
      addBots(teamA, 3);
      addBots(teamB, 3);
      gameState = createGameState([teamA, teamB], 3);
    });

    it('returns robots in queue order', () => {
      gameState.robotQueue.slice().forEach((bot: Robot) => {
        expect(gameState.nextRobot()).toBe(bot);
      });
    });

    it('alternates between teams', () => {
      expect(gameState.nextRobot()).toBe(teamA.robots[0]);
      expect(gameState.nextRobot()).toBe(teamB.robots[0]);
      expect(gameState.nextRobot()).toBe(teamA.robots[1]);
    });

    it('advances robotTurn after each robot', () => {
      gameState.nextRobot();
      expect(gameState.robotTurn).toEqual(1);
      gameState.nextRobot();
      expect(gameState.robotTurn).toEqual(2);
      expect(gameState.round).toEqual(1);
    });

    it('starts a new round and resets robotTurn when the end of the queue is reached', () => {
      for (let i = 0; i < 5; i++) gameState.nextRobot();
      expect(gameState.round).toEqual(1);
      expect(gameState.robotTurn).toEqual(5);
      gameState.nextRobot();
      expect(gameState.round).toEqual(2);
      expect(gameState.robotTurn).toEqual(0);
      expect(gameState.nextRobot()).toBe(teamA.robots[0]);
    });

    it('skips destroyed robots', () => {
      teamA.robots[1].destroyed = true;
      expect(gameState.nextRobot()).toBe(teamA.robots[0]);
      expect(gameState.nextRobot()).toBe(teamB.robots[0]);
      expect(gameState.nextRobot()).toBe(teamB.robots[1]);
    });

    it('throws when all robots have been destroyed', () => {
      gameState.robotQueue.forEach((bot) => {
        bot.destroyed = true;
      });
      expect(() => gameState.nextRobot()).toThrow('All robots have been destroyed');
    });
  });

  describe('Testing game end', () => {
    let gameState: GameState;

    beforeEach(() => {
      addBots(teamA, 2);
      addBots(teamB, 2);
      gameState = createGameState([teamA, teamB], 3);
    });

    it('is not over while both teams have robots and rounds remain', () => {
      expect(gameState.isOver()).toBe(false);
    });

    it('is over when max rounds is reached', () => {
      gameState.round = 3;
      expect(gameState.isOver()).toBe(true);
    });

    it('is not over one round before max rounds', () => {
      gameState.round = 2;
      expect(gameState.isOver()).toBe(false);
    });

    it('is over when only one team has robots left', () => {
      teamB.robots[0].destroyed = true;
      expect(gameState.isOver()).toBe(false);
      teamB.robots[1].destroyed = true;
      expect(gameState.isOver()).toBe(true);
    });

    it('winner is the team with most robots remaining', () => {
      teamB.robots[0].destroyed = true;
      expect(gameState.getWinner()).toBe(teamA);
      teamA.robots[0].destroyed = true;
      teamA.robots[1].destroyed = true;
      expect(gameState.getWinner()).toBe(teamB);
    });

    it('has no winner when teams have equal robots remaining', () => {
      expect(gameState.getWinner()).toBeUndefined();
      teamA.robots[0].destroyed = true;
      teamB.robots[0].destroyed = true;
      expect(gameState.getWinner()).toBeUndefined();
    });
  });
});
