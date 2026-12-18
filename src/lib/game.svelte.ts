import { add } from './battlelog.svelte';
import type { Robot, Team } from './types';

function buildRobotQueue(teams: Team[]): Robot[] {
  const queue: Robot[] = [];
  const longest = Math.max(0, ...teams.map((team) => team.robots.length));
  for (let i = 0; i < longest; i++) {
    for (const team of teams) {
      const robot = team.robots[i];
      if (robot) queue.push(robot);
    }
  }
  return queue;
}

export class GameState {
  robotQueue = $state.raw<Robot[]>([]);
  robotTurn = $state(0);
  round = $state(1);

  constructor(
    public teams: Team[],
    public maxRounds: number,
  ) {
    this.robotQueue = buildRobotQueue(teams);
  }

  nextRobotTurn(): void {
    if (this.robotQueue.length > this.robotTurn + 1) {
      this.robotTurn += 1;
    } else {
      this.round += 1;
      add('Round: ' + this.round + ' starts.');
      this.robotTurn = 0;
    }
  }

  nextRobot(): Robot {
    let bot: Robot | undefined;
    let attempts = 0;
    while (!bot || bot.destroyed) {
      if (attempts > this.robotQueue.length) throw new Error('All robots have been destroyed');
      bot = this.robotQueue[this.robotTurn];
      this.nextRobotTurn();
      attempts += 1;
    }
    add('Turn of ' + bot.type.typeName + ' from team ' + bot.team.name);
    return bot;
  }

  isOver(): boolean {
    const teamsWithBotsLeft = this.teams.filter((team) => team.botsRemaining() > 0).length;
    return this.round >= this.maxRounds || teamsWithBotsLeft < 2;
  }

  addBotToQueue(bot: Robot): void {
    this.robotQueue = [bot, ...this.robotQueue];
    this.robotTurn += 1;
  }

  removeBotFromQueue(bot: Robot): void {
    const index = this.robotQueue.indexOf(bot);
    if (index <= this.robotTurn && index > -1) {
      this.robotTurn -= 1;
    }
    this.robotQueue = this.robotQueue.filter((_, i) => i !== index);
  }

  getWinner(): Team | undefined {
    let winner: Team | undefined;
    for (const team of this.teams) {
      if (!winner || team.botsRemaining() > winner.botsRemaining()) {
        winner = team;
      } else {
        winner = winner.botsRemaining() === team.botsRemaining() ? undefined : winner;
      }
    }
    return winner;
  }
}

let gameState: GameState | undefined;

export function createGameState(teams: Team[], maxRounds: number): GameState {
  gameState = new GameState(teams, maxRounds);
  return gameState;
}

export function getGameState(): GameState | undefined {
  return gameState;
}
