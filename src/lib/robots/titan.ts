import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate, moveToClosestReachableOpponent } from './robottype';

export class Titan implements RobotType {
  levelRequirement = 7;
  price = 120;
  maxHealth = 50;
  rangedDamage = 15;
  meleeDamage = 22;
  range = 5;
  intelligence = 'medium';
  typeName = 'titan';
  cannotBeTeleported = true;
  description = 'Titan delivers massive damage from range and even more at melee combat.';

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const opponentAreas = map.findOpponents(team);
    const closestOpponent = area.findClosest(opponentAreas);
    if (!closestOpponent) return;
    const distance = area.calculateDistance(closestOpponent);
    if (distance <= this.range) {
      closestOpponent.robot?.receiveDamage(
        'Titan',
        distance < 2 ? this.meleeDamage : this.rangedDamage,
        map,
        bot,
        distance < 2,
      );
    } else {
      add('Titan moves towards enemy.');
      moveToClosestReachableOpponent(map, area, closestOpponent, opponentAreas);
    }
  }
}
