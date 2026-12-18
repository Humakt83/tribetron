import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate, moveToClosestReachableOpponent } from './robottype';

export class Doctor implements RobotType {
  levelRequirement = 4;
  price = 32;
  heal = 12;
  maxHealth = 24;
  intelligence = 'medium';
  typeName = 'doctor';
  description =
    'Upgraded version of Medic, Doctor rushes to heal closest injured or fallen ally.';

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const injuredAreas = map.findInjuredAllies(team, bot);
    if (injuredAreas.length > 0) {
      const closestInjured = area.findClosest(injuredAreas);
      if (!closestInjured) return;
      if (area.calculateDistance(closestInjured) < 2) closestInjured.robot?.receiveHealing('Doctor', this.heal);
      else {
        moveToClosestReachableOpponent(map, area, closestInjured, injuredAreas);
        add('Doctor moves towards injured ally');
      }
    } else add('Doctor does nothing.');
  }
}
