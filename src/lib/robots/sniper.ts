import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate, moveToClosestReachableOpponent } from './robottype';

export class Sniper implements RobotType {
  levelRequirement = 3;
  price = 30;
  maxHealth = 7;
  rangedDamage = 4;
  range = 7;
  intelligence = 'medium';
  typeName = 'sniper';
  description =
    'Sniper can pick opponent from afar but is unable to attack opponent in melee and thus attempts to retreat.';

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const opponentAreas = map.findOpponents(team);
    const closestOpponent = area.findClosest(opponentAreas);
    if (!closestOpponent) return;
    const distance = area.calculateDistance(closestOpponent);
    if (distance < 2) {
      if (map.moveBotAway(area, closestOpponent)) add('Sniper moves away from the enemy');
    } else if (distance <= this.range) {
      closestOpponent.robot?.receiveDamage('Sniper', this.rangedDamage, map, bot);
    } else {
      add('Sniper moves towards enemy.');
      moveToClosestReachableOpponent(map, area, closestOpponent, opponentAreas);
    }
  }
}
