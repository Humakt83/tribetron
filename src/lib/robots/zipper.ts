import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate } from './robottype';

export class Zipper implements RobotType {
  levelRequirement = 1;
  price = 10;
  maxHealth = 5;
  rangedDamage = 3;
  range = 3;
  intelligence = 'low';
  typeName = 'zipper';
  description = 'Zipper prefers to attack opponent from range but will not retreat from close combat either.';

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const closestOpponent = area.findClosest(map.findOpponents(team));
    if (!closestOpponent) return;
    if (area.calculateDistance(closestOpponent) <= this.range)
      closestOpponent.robot?.receiveDamage('Zipper', this.rangedDamage, map, bot);
    else {
      add('Zipper moves towards enemy.');
      map.moveBotTowards(area, closestOpponent);
    }
  }
}
