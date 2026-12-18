import type { AreaMap } from './area.svelte';
import type { Scenario, CampaignData } from './schemas';

export type { Scenario, CampaignData };

/** Data and behaviour of one kind of robot. Concrete types live in src/lib/robots. */
export interface RobotType {
  typeName: string;
  maxHealth: number;
  takeTurn(bot: Robot, map: AreaMap, team: Team): void;
  description?: string;
  intelligence?: string;
  levelRequirement?: number;
  price?: number;
  meleeDamage?: number;
  rangedDamage?: number;
  range?: number;
  heal?: number;
  radiationDamage?: number;
  explosiveDamage?: number;
  turnsToExplode?: number;
  lifeSpan?: number;
  cannotBeTeleported?: boolean;
  unplaceable?: boolean;
  destroyEffect?(bot: Robot, map: AreaMap, team: Team): void;
  receiveDamageEffect?(sourceBot: Robot, damage: number, map: AreaMap | undefined, melee?: boolean): void;
  /** Called when a stunned robot skips its turn (Multiplicator ages while stunned). Returns true while alive. */
  reduceLifeSpan?(bot: Robot, map: AreaMap, team: Team): boolean;
}

/** Robot surface that robot types, Team, Player and abilities rely on. */
export interface Robot {
  type: RobotType;
  destroyed: boolean;
  currentHealth: number;
  team: Team;
  shield: number;
  stunned: number;
  hacked?: boolean;
  isInjured(): boolean;
  setTeam(team: Team): void;
  takeTurn(map: AreaMap): void;
  receiveHealing(source: string, amount: number): void;
  receiveDamage(source: string, damage: number, map?: unknown, sourceBot?: Robot, melee?: boolean): void;
  stun(turns: number): void;
  resetHealth(): void;
}

/** Creates robots for Player and Team loading. Injected instead of Angular DI. */
export interface RobotFactory {
  createAvatar(type: RobotType): Robot;
  createRobotUsingTypeName(typeName: string): Robot;
}

export interface BotsByType {
  typeName: string;
  bots: Robot[];
}

export interface Team {
  name: string;
  robots: Robot[];
  isEnemy?: boolean;
  botsByTypeAlive: BotsByType[];
  containsBot(robot: Robot): boolean;
  updateBotCount(): void;
  botsRemaining(): number;
  botsPerTypeRemaining(): BotsByType[];
  addBot(robot: Robot): void;
  destroyedBots(): Robot[];
  removeBot(robot: Robot): void;
  removeBotsByTypeName(typeName: string): void;
}

export interface Player {
  name: string;
  money: number;
  team: Team;
  level: number;
  tactics: boolean;
  avatar: Robot;
  levelUp(): void;
}

/** A single map cell that can hold a trap. */
export interface Area {
  setTrap(trap?: unknown): void;
}

export interface Campaign {
  scenarios: string[];
  currentScenario: string;
  loaded?: boolean;
  loadedScenario?: Scenario;
  advanceCampaign(): void;
  isCompleted(): boolean;
}
