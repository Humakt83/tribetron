import { add } from '../battlelog.svelte';
import type { Area, AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate, moveToClosestReachableOpponent } from './robottype';

export class Emanator implements RobotType {
  levelRequirement = 3;
  price = 25;
  maxHealth = 19;
  radiationDamage = 9;
  intelligence = 'medium';
  typeName = 'emanator';
  description = 'Emanator seeks out enemies and emits damage to all the robots surrounding itself.';

  radiateDamage(map: AreaMap, area: Area, bot: Robot): void {
    for (const areaNear of map.findAreasCloseToArea(area)) {
      if (areaNear.robot) areaNear.robot.receiveDamage('Emanator', this.radiationDamage, map, bot);
    }
  }

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const opponentAreas = map.findOpponents(team);
    const closestOpponent = area.findClosest(opponentAreas);
    if (!closestOpponent) return;
    if (area.calculateDistance(closestOpponent) < 2) {
      this.radiateDamage(map, area, bot);
    } else {
      add('Emanator moves towards enemy.');
      moveToClosestReachableOpponent(map, area, closestOpponent, opponentAreas);
    }
  }
}
