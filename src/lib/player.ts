import { createPlayerTeam } from './team';
import type { Player as PlayerInterface, Robot, RobotFactory, RobotType, Team } from './types';

export interface SavedPlayer {
  name: string;
  money: number;
  level: number;
  team: { name: string; robots: { typeName: string; currentHealth: number }[] };
}

function createAvatarType(): RobotType {
  return {
    maxHealth: 20,
    meleeDamage: 5,
    intelligence: 'smartypants',
    typeName: 'avatar',
    description: 'Avatar of the player',
    takeTurn: () => undefined,
  };
}

export class Player implements PlayerInterface {
  money = 5;
  level = 1;
  tactics = false;
  team: Team;
  avatar: Robot;

  constructor(
    public name: string,
    teamName: string,
    factory: RobotFactory,
    robotTypeNames: readonly string[] = [],
  ) {
    this.team = createPlayerTeam(teamName, [], robotTypeNames);
    this.avatar = factory.createAvatar(createAvatarType());
  }

  levelUp(): void {
    this.level += 1;
    this.avatar.type.maxHealth += 5;
    this.avatar.resetHealth();
    this.avatar.type.meleeDamage = (this.avatar.type.meleeDamage ?? 0) + 2;
    if (this.level > 2) this.tactics = true;
  }
}

let player: Player | undefined;

export function createPlayer(
  playerName: string,
  teamName: string,
  factory: RobotFactory,
  robotTypeNames: readonly string[] = [],
): Player {
  player = new Player(playerName, teamName, factory, robotTypeNames);
  return player;
}

export function getPlayer(): Player | undefined {
  return player;
}

export function reset(): void {
  player = undefined;
}

export function loadPlayer(
  saved: SavedPlayer,
  factory: RobotFactory,
  robotTypeNames: readonly string[] = [],
): Player {
  const loaded = new Player(saved.name, saved.team.name, factory, robotTypeNames);
  player = loaded;
  loaded.money = saved.money;
  for (let i = 1; i < saved.level; i++) loaded.levelUp();
  saved.team.robots.forEach((botToSet) => {
    const bot = factory.createRobotUsingTypeName(botToSet.typeName);
    bot.currentHealth = botToSet.currentHealth;
    loaded.team.addBot(bot);
  });
  return loaded;
}
