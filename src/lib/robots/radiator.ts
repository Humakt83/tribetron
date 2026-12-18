import { add } from '../battlelog.svelte';
import type { Area, AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate } from './robottype';

export class Radiator implements RobotType {
  levelRequirement = 1;
  price = 5;
  maxHealth = 9;
  radiationDamage = 4;
  intelligence = 'low';
  typeName = 'radiator';
  description = 'Radiator seeks out enemies and inflicts damage to all the robots surrounding itself.';

  radiateDamage(map: AreaMap, area: Area, bot: Robot): void {
    for (const areaNear of map.findAreasCloseToArea(area)) {
      if (areaNear.robot) areaNear.robot.receiveDamage('Radiator', this.radiationDamage, map, bot);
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
      add('Radiator moves towards enemy.');
      map.moveBotTowards(area, closestOpponent);
    }
  }
}
