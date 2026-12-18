import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate } from './robottype';

export class Destructor implements RobotType {
  levelRequirement = 5;
  price = 40;
  maxHealth = 36;
  meleeDamage = 18;
  intelligence = 'low';
  typeName = 'destructor';
  description = 'Desctructor crushes its opponents with devastating blows.';

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const closestOpponent = area.findClosest(map.findOpponents(team));
    if (!closestOpponent) return;
    if (area.calculateDistance(closestOpponent) < 2)
      closestOpponent.robot?.receiveDamage('Destructor', this.meleeDamage, map, bot, true);
    else {
      add('Destructor moves towards enemy.');
      map.moveBotTowards(area, closestOpponent);
    }
  }
}
