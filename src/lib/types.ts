import type { Scenario, CampaignData } from './schemas';

export type { Scenario, CampaignData };

/** Minimal robot type data that Team and Player rely on. */
export interface RobotType {
  typeName: string;
  maxHealth: number;
  meleeDamage: number;
  [key: string]: unknown;
}

/** Minimal robot surface that the leaf services rely on. The full Robot is ported later. */
export interface Robot {
  type: RobotType;
  destroyed: boolean;
  currentHealth: number;
  team: Team;
  shield: number;
  stunned: number;
  isInjured(): boolean;
  setTeam(team: Team): void;
  receiveHealing(source: string, amount: number): void;
  receiveDamage(source: string, damage: number, map?: unknown): void;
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
