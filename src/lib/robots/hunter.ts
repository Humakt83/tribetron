import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate } from './robottype';

export class Hunter implements RobotType {
  levelRequirement = 1;
  price = 10;
  maxHealth = 10;
  meleeDamage = 5;
  intelligence = 'low';
  typeName = 'hunter';
  description = 'Hunter seeks closest opponent to rumble with.';

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const closestOpponent = area.findClosest(map.findOpponents(team));
    if (!closestOpponent) return;
    if (area.calculateDistance(closestOpponent) < 2)
      closestOpponent.robot?.receiveDamage('Hunter', this.meleeDamage, map, bot, true);
    else {
      add('Hunter moves towards enemy.');
      map.moveBotTowards(area, closestOpponent);
    }
  }
}
