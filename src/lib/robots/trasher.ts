import { add } from '../battlelog.svelte';
import type { AreaMap } from '../area.svelte';
import type { Robot, RobotType, Team } from '../types';
import { locate } from './robottype';

export class Trasher implements RobotType {
  levelRequirement = 3;
  price = 20;
  maxHealth = 20;
  meleeDamage = 8;
  intelligence = 'low';
  typeName = 'trasher';
  description = 'Trasher is a tough bot which cleans up enemy wrecks or makes more of them.';

  takeTurn(bot: Robot, map: AreaMap, team: Team): void {
    const area = locate(bot, map);
    const closestOpponent = area.findClosest(map.findOpponents(team, true));
    if (!closestOpponent) return;
    const target = closestOpponent.robot;
    if (area.calculateDistance(closestOpponent) < 2) {
      if (target?.destroyed) {
        add('Trasher cleans up enemy wreckage');
        target.team.removeBot(target);
        closestOpponent.setRobot(null);
      } else target?.receiveDamage('Trasher', this.meleeDamage, map, bot, true);
    } else {
      add('Trasher moves towards enemy.');
      map.moveBotTowards(area, closestOpponent);
    }
  }
}
