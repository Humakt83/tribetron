import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate, moveToClosestReachableOpponent } from './robottype';

export class Hacker implements RobotType {
  levelRequirement = 4;
  price = 25;
  maxHealth = 6;
  intelligence = 'high';
  typeName = 'hacker';
  description = 'Hacker turns enemies to allies until end of combat.';

  // The legacy "Hacker waits for enemy to close in" branch tested range and meleeDamage on the Robot
  // instance, where neither exists, so it could never run. It is therefore not ported.
  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const opponentAreas = map.findOpponents(team);
    const closestOpponent = area.findClosest(opponentAreas);
    if (!closestOpponent) return;
    if (area.calculateDistance(closestOpponent) < 2) {
      add('Hacker hacks enemy');
      const target = closestOpponent.robot;
      if (!target) return;
      target.team.removeBot(target);
      target.hacked = !target.hacked;
      team.addBot(target);
    } else {
      add('Hacker moves towards enemy.');
      moveToClosestReachableOpponent(map, area, closestOpponent, opponentAreas, true);
    }
  }
}
