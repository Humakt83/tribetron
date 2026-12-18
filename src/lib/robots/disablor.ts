import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate, moveToClosestReachableOpponent } from './robottype';

export class Disablor implements RobotType {
  levelRequirement = 3;
  price = 20;
  maxHealth = 7;
  range = 2;
  intelligence = 'high';
  typeName = 'disablor';
  description = 'Disablor disables any enemy at range for a turn.';

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const opponentAreas = map.findOpponents(team);
    const closestOpponent = area.findClosest(opponentAreas);
    if (!closestOpponent) return;
    if (area.calculateDistance(closestOpponent) <= this.range) {
      add('Disablor disables enemy');
      closestOpponent.robot?.stun(1);
    } else {
      add('Disablor moves towards enemy.');
      moveToClosestReachableOpponent(map, area, closestOpponent, opponentAreas, true);
    }
  }
}
