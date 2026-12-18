import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate, moveToClosestReachableOpponent } from './robottype';

export class Medic implements RobotType {
  levelRequirement = 2;
  price = 12;
  heal = 4;
  maxHealth = 8;
  intelligence = 'medium';
  typeName = 'medic';
  description =
    'Medic tries to help the closest injured ally.';

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const injuredAreas = map.findInjuredAllies(team, bot);
    if (injuredAreas.length > 0) {
      const closestInjured = area.findClosest(injuredAreas);
      if (!closestInjured) return;
      if (area.calculateDistance(closestInjured) < 2) closestInjured.robot?.receiveHealing('Medic', this.heal);
      else {
        moveToClosestReachableOpponent(map, area, closestInjured, injuredAreas);
        add('Medic moves towards injured ally');
      }
    } else add('Medic does nothing.');
  }
}
