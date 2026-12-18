import { add } from '../battlelog.svelte';
import type { RobotType } from '../types';

export class Crate implements RobotType {
  levelRequirement = 2;
  typeName = 'crate';
  price = 5;
  maxHealth = 30;
  intelligence = 'none';
  description = 'A tough box.';

  takeTurn(): void {
    add('Crate does nothing.');
  }
}
