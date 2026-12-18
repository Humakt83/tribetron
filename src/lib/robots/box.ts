import { add } from '../battlelog.svelte';
import type { RobotType } from '../types';

export class Box implements RobotType {
  levelRequirement = 1;
  typeName = 'box';
  price = 0;
  maxHealth = 5;
  intelligence = 'none';
  description = 'It`s a box. A box bot.';

  takeTurn(): void {
    add('Box does nothing.');
  }
}
