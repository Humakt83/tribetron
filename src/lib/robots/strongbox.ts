import { add } from '../battlelog.svelte';
import type { RobotType } from '../types';

export class StrongBox implements RobotType {
  levelRequirement = 4;
  typeName = 'strongbox';
  price = 25;
  maxHealth = 100;
  intelligence = 'none';
  description = 'A very tough box.';

  takeTurn(): void {
    add('StrongBox does nothing.');
  }
}
