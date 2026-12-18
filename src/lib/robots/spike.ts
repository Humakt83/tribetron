import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType } from '../types';

export class Spike implements RobotType {
  levelRequirement = 2;
  typeName = 'spike';
  price = 10;
  maxHealth = 23;
  intelligence = 'none';
  description =
    'A bot that will deal damage to its melee attacker equal to half the damage received. Does not move.';

  takeTurn(): void {
    add('Spike does nothing.');
  }

  receiveDamageEffect(sourceBot: Robot, damage: number, map: AreaMap | undefined, melee?: boolean): void {
    if (melee) sourceBot.receiveDamage('Spike', Math.floor(damage / 2), map);
  }
}
