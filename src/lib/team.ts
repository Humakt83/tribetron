import type { BotsByType, Robot, Team as TeamInterface } from './types';

let playerTeam: Team | undefined;

export class Team implements TeamInterface {
  robots: Robot[];
  botsByTypeAlive: BotsByType[];

  /**
   * @param robotTypeNames names of all robot types, used for per-type counts
   *   (replaces the legacy Robot.getTypes() injection)
   */
  constructor(
    public name: string,
    robots: Robot[],
    public isEnemy?: boolean,
    private robotTypeNames: readonly string[] = [],
  ) {
    this.robots = robots;
    this.botsByTypeAlive = this.botsPerTypeRemaining();
    this.robots.forEach((robot) => robot.setTeam(this));
  }

  containsBot(robot: Robot): boolean {
    return this.robots.includes(robot);
  }

  updateBotCount(): void {
    this.botsByTypeAlive = this.botsPerTypeRemaining();
  }

  botsRemaining(): number {
    this.robots = this.robots.filter(Boolean);
    return this.robots.filter((robot) => !robot.destroyed).length;
  }

  botsPerTypeRemaining(): BotsByType[] {
    return this.robotTypeNames.map((typeName) => ({
      typeName,
      bots: this.robots.filter((bot) => bot.type.typeName === typeName && !bot.destroyed),
    }));
  }

  addBot(robot: Robot): void {
    this.robots.push(robot);
    robot.setTeam(this);
  }

  destroyedBots(): Robot[] {
    return this.robots.filter((robot) => robot.destroyed);
  }

  removeBot(robot: Robot): void {
    const index = this.robots.indexOf(robot);
    if (index > -1) this.robots.splice(index, 1);
    this.robots = this.robots.filter(Boolean);
  }

  removeBotsByTypeName(typeName: string): void {
    this.robots
      .filter((robot) => robot.type.typeName === typeName)
      .forEach((bot) => this.removeBot(bot));
  }
}

export function createTeam(
  name: string,
  robots: Robot[],
  isEnemy?: boolean,
  robotTypeNames: readonly string[] = [],
): Team {
  return new Team(name, robots, isEnemy, robotTypeNames);
}

export function createPlayerTeam(
  name: string,
  robots: Robot[],
  robotTypeNames: readonly string[] = [],
): Team {
  playerTeam = new Team(name, robots, undefined, robotTypeNames);
  return playerTeam;
}

export function getPlayerTeam(): Team | undefined {
  return playerTeam;
}
