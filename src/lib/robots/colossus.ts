import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate, moveToClosestReachableOpponent } from './robottype';

export class Colossus implements RobotType {
  levelRequirement = 7;
  price = 150;
  maxHealth = 75;
  meleeDamage = 30;
  intelligence = 'medium';
  typeName = 'colossus';
  cannotBeTeleported = true;
  description = 'Colossus crushes any enemy under its treadmills.';

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const opponentAreas = map.findOpponents(team, true);
    const closestOpponent = area.findClosest(opponentAreas);
    if (!closestOpponent) return;
    const target = closestOpponent.robot;
    if (area.calculateDistance(closestOpponent) < 2) {
      if (target?.destroyed) {
        add('Colossus crushes enemy under its treadmills');
        target.team.removeBot(target);
        closestOpponent.setRobot(null);
        map.moveBot(area, closestOpponent);
      } else target?.receiveDamage('Colossus', this.meleeDamage, map, bot, true);
    } else {
      add('Colossus moves towards enemy.');
      moveToClosestReachableOpponent(map, area, closestOpponent, opponentAreas);
    }
  }
}
