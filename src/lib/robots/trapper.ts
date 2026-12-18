import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import { createTrap, getTrapTypes } from '../trap';
import type { Robot, RobotType, Team } from '../types';
import { locate, moveToClosestReachableOpponent } from './robottype';

export class Trapper implements RobotType {
  levelRequirement = 2;
  price = 22;
  maxHealth = 23;
  intelligence = 'high';
  typeName = 'trapper';
  description = 'Trapper lays trap for its enemies.';

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const opponentAreas = map.findOpponents(team, true);
    const closestOpponent = area.findClosest(opponentAreas);
    if (!closestOpponent) return;
    if (area.calculateDistance(closestOpponent) < 3) {
      if (map.moveBotAway(area, closestOpponent)) {
        area.setTrap(createTrap(getTrapTypes()[0]));
        add('Trapper lays a mine');
      }
    } else {
      add('Trapper moves towards enemy.');
      moveToClosestReachableOpponent(map, area, closestOpponent, opponentAreas, true);
    }
  }
}
