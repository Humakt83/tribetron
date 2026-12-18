import type { Area, AreaMap } from './area.svelte';
import type { Robot } from './types';

const imagePrefix = 'img/';
const imagePostfix = '.png';

export interface Ability {
  name: string;
  description: string;
  levelRequirement: number;
  image: string;
  cooldown?: number;
  cooldownLeft?: number;
  /** Arguments vary per ability; see each class. */
  activate(source: string, bot: Robot, ...args: unknown[]): boolean;
}

const calculateDamage = (bot: Robot): number => Math.max(1, Math.floor(bot.type.maxHealth * 0.15));

class Repair implements Ability {
  name = 'Repair';
  description = 'An ability to repair a bot in the battlefield. Repairs at maximum 10% of bots maximum health.';
  levelRequirement = 1;
  image = imagePrefix + 'repair' + imagePostfix;
  activate(source: string, bot: Robot): boolean {
    if (!bot.destroyed) {
      bot.receiveHealing(source, Math.max(1, Math.floor(bot.type.maxHealth * 0.1)));
      return true;
    }
    return false;
  }
}

class Attack implements Ability {
  name = 'Attack';
  description = 'Attack a bot to deal damage equal to 15 percent of bot`s maximum health';
  levelRequirement = 1;
  image = imagePrefix + 'hit' + imagePostfix;
  activate(source: string, bot: Robot, map?: unknown): boolean {
    if (!bot.destroyed) {
      bot.receiveDamage(source, calculateDamage(bot), map);
      return true;
    }
    return false;
  }
}

class Shield implements Ability {
  name = 'Shield';
  description = 'Shields the bot against the next attack it receives.';
  levelRequirement = 2;
  image = imagePrefix + 'shield' + imagePostfix;
  activate(_source: string, bot: Robot): boolean {
    if (!bot.destroyed) {
      bot.shield++;
      return true;
    }
    return false;
  }
}

class Teleport implements Ability {
  name = 'Teleport';
  description = 'Teleports a bot from one place to another in the battlefield.';
  levelRequirement = 5;
  image = imagePrefix + 'teleport' + imagePostfix;
  cooldown = 3;
  cooldownLeft = 0;
  selectedBot: Robot | undefined = undefined;
  activate(_source: string, bot: Robot, map?: unknown, targetArea?: unknown): boolean {
    const areaMap = map as AreaMap;
    const target = targetArea as Area;
    if (!this.selectedBot) {
      this.selectedBot = bot;
      return false;
    }
    if (target.isEmpty()) {
      const from = areaMap.findAreaWhereBotIs(this.selectedBot);
      if (from) areaMap.moveBot(from, target);
      this.selectedBot = undefined;
      this.cooldownLeft = this.cooldown;
      return true;
    }
    this.selectedBot = undefined;
    return false;
  }
}

class Stun implements Ability {
  name = 'Stun';
  description = 'Disables a bot for a turn.';
  levelRequirement = 3;
  image = imagePrefix + 'stun' + imagePostfix;
  cooldown = 2;
  cooldownLeft = 0;
  activate(_source: string, bot: Robot, doNotSetCooldown?: unknown): boolean {
    if (!bot.destroyed) {
      bot.stun(1);
      if (doNotSetCooldown !== true) this.cooldownLeft = this.cooldown;
      return true;
    }
    return false;
  }
}

const abilities: Ability[] = [new Attack(), new Repair(), new Stun(), new Teleport(), new Shield()];

export function getAbilities(): Ability[] {
  return abilities;
}

export function getAbilityByName(name: string): Ability | undefined {
  return abilities.find((ability) => ability.name === name);
}

export function wouldAttackDestroyBot(bot: Robot): boolean {
  return bot.currentHealth <= calculateDamage(bot);
}

export function reduceCooldowns(): void {
  for (const ability of abilities) {
    if (ability.cooldown) ability.cooldownLeft = Math.max(0, (ability.cooldownLeft ?? 0) - 1);
  }
}

export function actionPossible(actionName: string, area: Area, selectedBot?: Robot): boolean {
  let possible: boolean;
  const robot = area.robot;
  switch (actionName) {
    case 'Repair':
      possible = !!robot && !robot.destroyed && robot.currentHealth < robot.type.maxHealth;
      break;
    case 'Attack':
    case 'Shield':
    case 'Stun':
      possible = !!robot && !robot.destroyed;
      break;
    case 'Teleport':
      possible = (!!robot && !selectedBot && !robot.type.cannotBeTeleported) || (!!selectedBot && area.isEmpty());
      break;
    default:
      possible = false;
  }
  const ability = getAbilityByName(actionName);
  return ability && (ability.cooldownLeft ?? 0) > 0 ? false : possible;
}

export function reset(): void {
  for (const ability of abilities) {
    if (ability.cooldown) ability.cooldownLeft = 0;
  }
}

export function getAbilitiesByLevel(level: number): Ability[] {
  return abilities.filter((ability) => ability.levelRequirement === level);
}
